-- CreateEnum
CREATE TYPE "MemberSIRState" AS ENUM ('READY', 'CURRENT_ROLL_FOUND', 'CURRENT_ROLL_NOT_FOUND', 'LEGACY_MAPPING_REQUIRED', 'LEGACY_MAPPING_IN_PROGRESS', 'NOTICE_ISSUED', 'HEARING_SCHEDULED', 'WAITING_FOR_VERIFICATION', 'ACTION_REQUIRED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "NoticeSourceStatus" AS ENUM ('ISSUED', 'UNRESOLVED');

-- CreateEnum
CREATE TYPE "ActionItemType" AS ENUM ('ATTEND_HEARING', 'FIND_LEGACY_RECORD', 'VERIFY_RECORD', 'CONTACT_ELECTION_OFFICIAL', 'OTHER');

-- CreateEnum
CREATE TYPE "ActionUrgency" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "ActionStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'COMPLETE');

-- CreateTable
CREATE TABLE "Household" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Household_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HouseholdMember" (
    "id" TEXT NOT NULL,
    "householdId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "syntheticEpic" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "assemblyConstituency" TEXT NOT NULL,
    "partNumber" TEXT NOT NULL,
    "pollingStation" TEXT NOT NULL,
    "sirState" "MemberSIRState" NOT NULL DEFAULT 'UNKNOWN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HouseholdMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notice" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "syntheticNoticeReference" TEXT NOT NULL,
    "hearingDate" TIMESTAMP(3),
    "hearingTime" TEXT,
    "hearingVenue" TEXT,
    "reason" TEXT,
    "sourceStatus" "NoticeSourceStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActionItem" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "type" "ActionItemType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "urgency" "ActionUrgency" NOT NULL,
    "status" "ActionStatus" NOT NULL DEFAULT 'OPEN',
    "dueDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActionItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HouseholdMember_syntheticEpic_key" ON "HouseholdMember"("syntheticEpic");

-- CreateIndex
CREATE INDEX "HouseholdMember_householdId_idx" ON "HouseholdMember"("householdId");

-- CreateIndex
CREATE UNIQUE INDEX "Notice_syntheticNoticeReference_key" ON "Notice"("syntheticNoticeReference");

-- CreateIndex
CREATE INDEX "Notice_memberId_idx" ON "Notice"("memberId");

-- CreateIndex
CREATE INDEX "ActionItem_memberId_idx" ON "ActionItem"("memberId");

-- CreateIndex
CREATE INDEX "ActionItem_status_urgency_idx" ON "ActionItem"("status", "urgency");

-- AddForeignKey
ALTER TABLE "HouseholdMember" ADD CONSTRAINT "HouseholdMember_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notice" ADD CONSTRAINT "Notice_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "HouseholdMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActionItem" ADD CONSTRAINT "ActionItem_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "HouseholdMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;
