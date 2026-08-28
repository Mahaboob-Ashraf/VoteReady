import {
  DEMO_ACCOUNT,
  DEMO_MEMBER_DIRECTORY,
  DEMO_MEMBER_IDS,
  normalizeDemoMobile,
  validateDemoCredentials,
  validateDemoMemberSelection,
} from "@/lib/demo/demo-account";
import { describe, expect, it } from "vitest";

describe("synthetic demo account", () => {
  it("accepts only the displayed fixed mobile and OTP", () => {
    expect(normalizeDemoMobile(DEMO_ACCOUNT.mobileDisplay)).toBe(DEMO_ACCOUNT.mobileDigits);
    expect(validateDemoCredentials(DEMO_ACCOUNT.mobileDisplay, DEMO_ACCOUNT.otp)).toEqual({ ok: true });
    expect(validateDemoCredentials("not-the-demo-mobile", DEMO_ACCOUNT.otp)).toEqual({
      ok: false,
      field: "mobile",
      message: "Use the demo mobile number shown above.",
    });
    expect(validateDemoCredentials(DEMO_ACCOUNT.mobileDisplay, "654321")).toEqual({
      ok: false,
      field: "otp",
      message: "Demo OTP is 123456.",
    });
  });

  it("accepts a non-empty canonical member selection and restores canonical order", () => {
    expect(validateDemoMemberSelection([DEMO_MEMBER_IDS[3], DEMO_MEMBER_IDS[0]])).toEqual({
      ok: true,
      memberIds: [DEMO_MEMBER_IDS[0], DEMO_MEMBER_IDS[3]],
    });
  });

  it("rejects empty, duplicate, and unsupported household members", () => {
    expect(validateDemoMemberSelection([])).toMatchObject({ ok: false });
    expect(validateDemoMemberSelection([DEMO_MEMBER_IDS[0], DEMO_MEMBER_IDS[0]])).toEqual({
      ok: false,
      message: "Each household member can be added only once.",
    });
    expect(validateDemoMemberSelection(["member-created-by-reviewer"])).toEqual({
      ok: false,
      message: "Only the fictional demo household members can be added.",
    });
  });

  it("keeps every voter reference unmistakably synthetic and stable", () => {
    expect(DEMO_MEMBER_DIRECTORY).toHaveLength(4);
    expect(DEMO_MEMBER_DIRECTORY.map(({ syntheticEpic }) => syntheticEpic)).toEqual([
      "VR-DEMO-A-0001",
      "VR-DEMO-B-0002",
      "VR-DEMO-C-0003",
      "VR-DEMO-D-0004",
    ]);
  });
});
