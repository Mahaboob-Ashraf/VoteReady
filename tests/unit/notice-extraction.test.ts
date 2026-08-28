import {
  extractNoticeEvidence,
  NoticeExtractionError,
  type NoticeVisionModel,
} from "@/lib/ai/notice-extractor";
import { parseNoticeExtraction } from "@/lib/validation/notice-extraction";
import { describe, expect, it } from "vitest";

const complete = {
  noticeReference: "VR-NOTICE-DEMO-COMPLETE-02",
  electorName: "Aveli Noruma",
  hearingDate: "22 February 2027",
  hearingTime: "2:20 PM",
  hearingVenue: "Fictional North Demo Hall — Desk 5",
  reasonText: "Relationship detail requires confirmation",
  requestedEvidenceText: ["Synthetic notice reference", "Fictional relationship summary"],
  constituencyText: "Fictional North AC",
  partText: "8",
  issuingAuthorityText: null,
  otherVisibleText: ["Synthetic demo notice"],
};
const image = { image: new Uint8Array([1, 2, 3]), mimeType: "image/png" };
const modelReturning = (value: unknown): NoticeVisionModel => ({ generate: async () => value });

describe("Gemini notice extraction boundary", () => {
  it("accepts a complete structured notice", async () => {
    await expect(extractNoticeEvidence(image, modelReturning(JSON.stringify(complete)))).resolves.toEqual(complete);
  });

  it("accepts an incomplete notice without filling fields", () => {
    const parsed = parseNoticeExtraction({
      noticeReference: "VR-NOTICE-DEMO-A-01",
      electorName: "Anaya Rao",
      hearingDate: "18 January 2027",
    });
    expect(parsed.reasonText).toBeNull();
    expect(parsed.hearingTime).toBeNull();
    expect(parsed.hearingVenue).toBeNull();
    expect(parsed.requestedEvidenceText).toEqual([]);
  });

  it("converts an explicit unavailable reason to null", () => {
    expect(parseNoticeExtraction({ ...complete, reasonText: "— NOT SUPPLIED —" }).reasonText).toBeNull();
  });

  it("converts an explicit unavailable time to null", () => {
    expect(parseNoticeExtraction({ ...complete, hearingTime: "NOT PROVIDED" }).hearingTime).toBeNull();
  });

  it("converts an explicit unavailable venue to null", () => {
    expect(parseNoticeExtraction({ ...complete, hearingVenue: "N/A" }).hearingVenue).toBeNull();
  });

  it("rejects malformed structured output", async () => {
    await expect(extractNoticeEvidence(image, modelReturning("{bad-json"))).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  it("rejects an unreadable image response with no useful facts", async () => {
    const empty = {
      noticeReference: null,
      electorName: null,
      hearingDate: null,
      hearingTime: null,
      hearingVenue: null,
      reasonText: null,
      requestedEvidenceText: [],
      constituencyText: null,
      partText: null,
      issuingAuthorityText: null,
      otherVisibleText: [],
    };
    await expect(extractNoticeEvidence(image, modelReturning(empty))).rejects.toMatchObject({ code: "UNREADABLE" });
  });

  it("maps Gemini unavailability to a safe error", async () => {
    const model: NoticeVisionModel = { generate: async () => { throw new Error("unavailable"); } };
    await expect(extractNoticeEvidence(image, model)).rejects.toBeInstanceOf(NoticeExtractionError);
  });

  it("times out a stalled Gemini boundary", async () => {
    const model: NoticeVisionModel = { generate: async () => new Promise(() => undefined) };
    await expect(extractNoticeEvidence(image, model, 5)).rejects.toMatchObject({ code: "UNAVAILABLE" });
  });
});
