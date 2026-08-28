import { z } from "zod";

const unavailablePattern = /^(?:[-—–\s]*)(?:not supplied|not provided|unavailable|n\/?a)?(?:[-—–\s]*)$/i;

const visibleText = z
  .string()
  .trim()
  .max(500)
  .nullish()
  .transform((value) => {
    if (!value || unavailablePattern.test(value)) return null;
    return value;
  });

const visibleList = z
  .array(z.string().trim().min(1).max(500))
  .max(12)
  .nullish()
  .transform((values) => (values ?? []).filter((value) => !unavailablePattern.test(value)));

export const noticeExtractionSchema = z
  .object({
    noticeReference: visibleText,
    electorName: visibleText,
    hearingDate: visibleText,
    hearingTime: visibleText,
    hearingVenue: visibleText,
    reasonText: visibleText,
    requestedEvidenceText: visibleList,
    constituencyText: visibleText,
    partText: visibleText,
    issuingAuthorityText: visibleText,
    otherVisibleText: visibleList,
  })
  .strict();

export type NoticeExtraction = z.infer<typeof noticeExtractionSchema>;

export function parseNoticeExtraction(input: unknown): NoticeExtraction {
  const candidate =
    typeof input === "string"
      ? JSON.parse(input.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""))
      : input;
  return noticeExtractionSchema.parse(candidate);
}

export function hasUsefulNoticeEvidence(extraction: NoticeExtraction): boolean {
  return Boolean(extraction.noticeReference || extraction.electorName || extraction.hearingDate);
}
