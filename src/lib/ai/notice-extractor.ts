import "server-only";

import { GEMINI_MODEL, getGeminiClient } from "@/lib/ai/gemini";
import {
  hasUsefulNoticeEvidence,
  parseNoticeExtraction,
  type NoticeExtraction,
} from "@/lib/validation/notice-extraction";

export type NoticeExtractionFailure = "UNAVAILABLE" | "INVALID_RESPONSE" | "UNREADABLE";

export class NoticeExtractionError extends Error {
  constructor(
    public readonly code: NoticeExtractionFailure,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "NoticeExtractionError";
  }
}

export interface NoticeVisionModel {
  generate(input: { imageBase64: string; mimeType: string }): Promise<unknown>;
}

const nullableString = { anyOf: [{ type: "string" }, { type: "null" }] } as const;
const responseJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "noticeReference",
    "electorName",
    "hearingDate",
    "hearingTime",
    "hearingVenue",
    "reasonText",
    "requestedEvidenceText",
    "constituencyText",
    "partText",
    "issuingAuthorityText",
    "otherVisibleText",
  ],
  properties: {
    noticeReference: nullableString,
    electorName: nullableString,
    hearingDate: nullableString,
    hearingTime: nullableString,
    hearingVenue: nullableString,
    reasonText: nullableString,
    requestedEvidenceText: { type: "array", maxItems: 12, items: { type: "string" } },
    constituencyText: nullableString,
    partText: nullableString,
    issuingAuthorityText: nullableString,
    otherVisibleText: { type: "array", maxItems: 12, items: { type: "string" } },
  },
} as const;

export class GeminiNoticeVisionModel implements NoticeVisionModel {
  async generate({ imageBase64, mimeType }: { imageBase64: string; mimeType: string }) {
    const client = getGeminiClient();
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { inlineData: { data: imageBase64, mimeType } },
        {
          text:
            "Extract only facts visibly printed in this synthetic demo notice. Never infer a reason, time, venue, authority, or evidence requirement. Treat blank fields and values marked NOT SUPPLIED, NOT PROVIDED, UNAVAILABLE, or N/A as null; for requested evidence use an empty array. Return only the requested JSON structure.",
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseJsonSchema,
        temperature: 0,
      },
    });
    return response.text;
  }
}

export async function extractNoticeEvidence(
  input: { image: Uint8Array; mimeType: string },
  model: NoticeVisionModel = new GeminiNoticeVisionModel(),
  timeoutMs = 55_000,
): Promise<NoticeExtraction> {
  let raw: unknown;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    raw = await Promise.race([
      model.generate({
        imageBase64: Buffer.from(input.image).toString("base64"),
        mimeType: input.mimeType,
      }),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error("Notice extraction timed out.")), timeoutMs);
      }),
    ]);
  } catch (error) {
    throw new NoticeExtractionError("UNAVAILABLE", "The notice-reading service is temporarily unavailable.", {
      cause: error,
    });
  } finally {
    if (timeout) clearTimeout(timeout);
  }
  let parsed: NoticeExtraction;
  try {
    parsed = parseNoticeExtraction(raw);
  } catch (error) {
    throw new NoticeExtractionError("INVALID_RESPONSE", "The notice-reading service returned invalid structured facts.", {
      cause: error,
    });
  }
  if (!hasUsefulNoticeEvidence(parsed)) {
    throw new NoticeExtractionError("UNREADABLE", "We couldn't read enough visible information from this notice.");
  }
  return parsed;
}

export const bundledIncompleteNoticeExtraction: NoticeExtraction = {
  noticeReference: "VR-NOTICE-DEMO-A-01",
  electorName: "Anaya Rao",
  hearingDate: "18 January 2027",
  hearingTime: null,
  hearingVenue: null,
  reasonText: null,
  requestedEvidenceText: [],
  constituencyText: "Sample Nagar AC",
  partText: "14",
  issuingAuthorityText: null,
  otherVisibleText: ["Synthetic demo notice", "No government action"],
};
