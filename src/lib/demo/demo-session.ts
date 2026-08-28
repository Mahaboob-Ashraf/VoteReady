import "server-only";

import { DEMO_MEMBER_IDS, validateDemoMemberSelection } from "@/lib/demo/demo-account";
import { cookies } from "next/headers";

const sessionCookie = "voteready_demo_session";
const setupCookie = "voteready_demo_household";
const sessionMarker = "signed-in-v1";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 4,
};

export async function hasDemoSession() {
  return (await cookies()).get(sessionCookie)?.value === sessionMarker;
}

export async function establishDemoSession() {
  const store = await cookies();
  store.set(sessionCookie, sessionMarker, cookieOptions);
  store.delete(setupCookie);
}

export async function getDemoSetupMemberIds() {
  const value = (await cookies()).get(setupCookie)?.value;
  if (!value) return [];
  const selection = validateDemoMemberSelection(value.split(","));
  return selection.ok ? selection.memberIds : [];
}

export async function saveDemoSetupMemberIds(memberIds: string[]) {
  const selection = validateDemoMemberSelection(memberIds);
  if (!selection.ok) throw new Error(selection.message);
  (await cookies()).set(setupCookie, selection.memberIds.join(","), cookieOptions);
}

export async function clearDemoSession() {
  const store = await cookies();
  store.delete(sessionCookie);
  store.delete(setupCookie);
}

export function canonicalDemoMemberIds() {
  return [...DEMO_MEMBER_IDS];
}
