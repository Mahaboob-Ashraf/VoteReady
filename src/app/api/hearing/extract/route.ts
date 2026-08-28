import {
  bundledIncompleteNoticeExtraction,
  extractNoticeEvidence,
  NoticeExtractionError,
} from "@/lib/ai/notice-extractor";
import { createNoticeExtraction } from "@/server/services/hearing-rescue-service";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const inputSchema = z.object({
  memberId: z.string().min(1).max(100),
  source: z.enum(["demo", "upload"]),
});
const supportedTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
const maximumImageBytes = 5 * 1024 * 1024;

function hasImageSignature(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === "image/png") return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (mimeType === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9;
  if (mimeType === "image/webp") {
    const decoder = new TextDecoder();
    return decoder.decode(bytes.slice(0, 4)) === "RIFF" && decoder.decode(bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse("The submitted notice form could not be read.", 400);
  }
  const input = inputSchema.safeParse({
    memberId: formData.get("memberId"),
    source: formData.get("source"),
  });
  if (!input.success) return errorResponse("Choose a valid synthetic notice source.", 400);

  let bytes: Uint8Array;
  let mimeType: string;
  if (input.data.source === "demo") {
    bytes = await readFile(path.join(process.cwd(), "public", "demo", "sir-notice-incomplete.png"));
    mimeType = "image/png";
  } else {
    const file = formData.get("image");
    if (!(file instanceof File)) return errorResponse("Choose a synthetic notice image.", 400);
    if (!supportedTypes.has(file.type)) return errorResponse("Use a PNG, JPEG, or WebP image.", 415);
    if (file.size === 0 || file.size > maximumImageBytes) return errorResponse("The image must be between 1 byte and 5 MB.", 413);
    bytes = new Uint8Array(await file.arrayBuffer());
    mimeType = file.type;
    if (!hasImageSignature(bytes, mimeType)) return errorResponse("The uploaded image appears malformed.", 400);
  }

  let method: "GEMINI" | "DEMO_FALLBACK" = "GEMINI";
  let extraction = bundledIncompleteNoticeExtraction;
  const automatedFixture =
    process.env.NODE_ENV !== "production" &&
    request.headers.get("x-voteready-test-fixture") === "notice-demo";
  if (automatedFixture) {
    method = "DEMO_FALLBACK";
  } else {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      extraction = await Promise.race([
        extractNoticeEvidence({ image: bytes, mimeType }),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(
            () => reject(new NoticeExtractionError("UNAVAILABLE", "The notice-reading request timed out.")),
            60_000,
          );
        }),
      ]);
    } catch (error) {
      if (input.data.source === "demo" && error instanceof NoticeExtractionError && error.code === "UNAVAILABLE") {
        extraction = bundledIncompleteNoticeExtraction;
        method = "DEMO_FALLBACK";
      } else {
        const message = error instanceof NoticeExtractionError ? error.message : "We couldn't read this notice image.";
        return errorResponse(`${message} You can continue using the synthetic notice details already in VoteReady.`, 422);
      }
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }

  try {
    const session = await createNoticeExtraction({ memberId: input.data.memberId, extraction, method });
    if (!session) return errorResponse("The synthetic notice or member could not be found.", 404);
    return NextResponse.json({ extractionMethod: method, redirectUrl: `/household/${input.data.memberId}/action` });
  } catch {
    return errorResponse("The notice was read, but its synthetic facts could not be saved.", 500);
  }
}
