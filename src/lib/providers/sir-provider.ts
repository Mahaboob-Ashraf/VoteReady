import type {
  BloAssignment,
  CurrentRollStatus,
  HouseholdMember,
  LegacyMappingStatus,
  NoticeClarificationFacts,
  NoticeFacts,
} from "@/lib/domain/sir";

export interface SIRProvider {
  getCurrentRollStatus(member: HouseholdMember): Promise<CurrentRollStatus>;
  getLegacyMappingStatus(member: HouseholdMember): Promise<LegacyMappingStatus>;
  getNoticeStatus(member: HouseholdMember): Promise<NoticeFacts>;
  getBloAssignment(member: HouseholdMember): Promise<BloAssignment | null>;
  requestNoticeClarification(
    member: HouseholdMember,
    syntheticNoticeReference: string,
  ): Promise<NoticeClarificationFacts | null>;
}
