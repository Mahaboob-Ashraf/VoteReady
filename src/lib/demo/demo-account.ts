export const DEMO_ACCOUNT = {
  mobileDisplay: "90000 00001",
  mobileDigits: "9000000001",
  otp: "123456",
} as const;

export const DEMO_MEMBER_DIRECTORY = [
  { id: "member-demo-anaya", name: "Anaya Rao", syntheticEpic: "VR-DEMO-A-0001" },
  { id: "member-demo-kiran", name: "Kiran Rao", syntheticEpic: "VR-DEMO-B-0002" },
  { id: "member-demo-meera", name: "Meera Rao", syntheticEpic: "VR-DEMO-C-0003" },
  { id: "member-demo-dev", name: "Dev Rao", syntheticEpic: "VR-DEMO-D-0004" },
] as const;

export const DEMO_MEMBER_IDS = DEMO_MEMBER_DIRECTORY.map(({ id }) => id);

export type DemoCredentialError = "mobile" | "otp";

export function normalizeDemoMobile(value: string) {
  return value.replace(/\D/g, "");
}

export function validateDemoCredentials(
  mobile: string,
  otp: string,
): { ok: true } | { ok: false; field: DemoCredentialError; message: string } {
  if (normalizeDemoMobile(mobile) !== DEMO_ACCOUNT.mobileDigits) {
    return { ok: false, field: "mobile", message: "Use the demo mobile number shown above." };
  }
  if (otp.trim() !== DEMO_ACCOUNT.otp) {
    return { ok: false, field: "otp", message: "Demo OTP is 123456." };
  }
  return { ok: true };
}

export function validateDemoMemberSelection(
  value: unknown,
): { ok: true; memberIds: string[] } | { ok: false; message: string } {
  if (!Array.isArray(value) || value.length === 0) {
    return { ok: false, message: "Add at least one demo household member before continuing." };
  }
  if (!value.every((item): item is string => typeof item === "string")) {
    return { ok: false, message: "Choose members from the supported demo household." };
  }
  const uniqueIds = new Set(value);
  if (uniqueIds.size !== value.length) {
    return { ok: false, message: "Each household member can be added only once." };
  }
  if ([...uniqueIds].some((id) => !DEMO_MEMBER_IDS.includes(id as (typeof DEMO_MEMBER_IDS)[number]))) {
    return { ok: false, message: "Only the fictional demo household members can be added." };
  }
  return {
    ok: true,
    memberIds: DEMO_MEMBER_IDS.filter((id) => uniqueIds.has(id)),
  };
}
