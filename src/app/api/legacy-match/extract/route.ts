import {
  bundledDemoExtraction,
  extractLegacyEvidence,
  LegacyExtractionError,
} from "@/lib/ai/legacy-extractor";
import { createLegacyMatchSession } from "@/server/services/legacy-match-service";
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
    return new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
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
    return errorResponse("The submitted form could not be read.", 400);
  }

  const input = inputSchema.safeParse({
    memberId: formData.get("memberId"),
    source: formData.get("source"),
  });
  if (!input.success) return errorResponse("Choose a valid synthetic image source.", 400);

  let bytes: Uint8Array;
  let mimeType: string;
  if (input.data.source === "demo") {
    bytes = await readFile(path.join(process.cwd(), "public", "demo", "legacy-roll-telugu.png"));
    mimeType = "image/png";
  } else {
    const file = formData.get("image");
    if (!(file instanceof File)) return errorResponse("Choose a synthetic image to upload.", 400);
    if (!supportedTypes.has(file.type)) return errorResponse("Use a PNG, JPEG, or WebP image.", 415);
    if (file.size === 0 || file.size > maximumImageBytes) {
      return errorResponse("The image must be between 1 byte and 5 MB.", 413);
    }
    bytes = new Uint8Array(await file.arrayBuffer());
    mimeType = file.type;
    if (!hasImageSignature(bytes, mimeType)) return errorResponse("The uploaded image appears malformed.", 400);
  }

  let extractionMethod: "GEMINI" | "DEMO_FALLBACK" = "GEMINI";
  let extraction = bundledDemoExtraction;
  const automatedFixture =
    process.env.NODE_ENV !== "production" && request.headers.get("x-voteready-test-fixture") === "legacy-demo";

  if (automatedFixture) {
    extractionMethod = "DEMO_FALLBACK";
  } else {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      extraction = await Promise.race([
        extractLegacyEvidence({ image: bytes, mimeType }),
        new Promise<never>((_, reject) =>
          {
            timeout = setTimeout(
              () => reject(new LegacyExtractionError("UNAVAILABLE", "The image-reading request timed out.")),
              60_000,
            );
          },
        ),
      ]);
    } catch (error) {
      if (
        input.data.source === "demo" &&
        error instanceof LegacyExtractionError &&
        error.code === "UNAVAILABLE"
      ) {
        extraction = bundledDemoExtraction;
        extractionMethod = "DEMO_FALLBACK";
      } else {
        const message =
          error instanceof LegacyExtractionError
            ? error.message
            : "We couldn't read enough information from this image.";
        return errorResponse(message, 422);
      }
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }

  const session = await createLegacyMatchSession({
    memberId: input.data.memberId,
    extraction,
    method: extractionMethod,
  });
  if (!session) return errorResponse("The demo member could not be found.", 404);

  return NextResponse.json({
    sessionId: session.id,
    extractionMethod,
    redirectUrl: `/household/${input.data.memberId}/legacy/${session.id}`,
  });
}
