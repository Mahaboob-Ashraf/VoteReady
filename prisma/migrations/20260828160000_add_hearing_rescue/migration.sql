-- CreateEnum
CREATE TYPE "NoticeExtractionMethod" AS ENUM ('GEMINI', 'DEMO_FALLBACK');

-- CreateEnum
CREATE TYPE "NoticeReasonCategory" AS ENUM ('LEGACY_MAPPING_UNRESOLVED', 'DEMOGRAPHIC_DETAIL_MISMATCH', 'RELATIONSHIP_DETAIL_MISMATCH', 'OTHER_REQUIRES_CLARIFICATION');

-- CreateEnum
CREATE TYPE "NoticeClarificationSource" AS ENUM ('MOCK_SIR_PROVIDER');

-- CreateEnum
CREATE TYPE "HearingPreparationStatus" AS ENUM ('NOT_READY', 'READY');

-- CreateEnum
CREATE TYPE "HearingPreparationSource" AS ENUM ('MOCK_SIR_PROVIDER');

-- CreateTable
CREATE TABLE "NoticeExtractionSession" (
    "id" TEXT NOT NULL,
    "noticeId" TEXT NOT NULL,
    "noticeReference" TEXT,
    "electorName" TEXT,
    "hearingDate" TEXT,
    "hearingTime" TEXT,
    "hearingVenue" TEXT,
    "reasonText" TEXT,
    "requestedEvidenceText" JSONB NOT NULL,
    "constituencyText" TEXT,
    "partText" TEXT,
    "issuingAuthorityText" TEXT,
    "otherVisibleText" JSONB NOT NULL,
    "extractionMethod" "NoticeExtractionMethod" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NoticeExtractionSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NoticeClarification" (
    "id" TEXT NOT NULL,
    "noticeId" TEXT NOT NULL,
    "reasonCategory" "NoticeReasonCategory" NOT NULL,
    "reasonText" TEXT NOT NULL,
    "hearingTime" TEXT,
    "hearingVenue" TEXT,
    "source" "NoticeClarificationSource" NOT NULL DEFAULT 'MOCK_SIR_PROVIDER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "NoticeClarification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HearingPreparationItem" (
    "id" TEXT NOT NULL,
    "noticeId" TEXT NOT NULL,
    "itemKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "HearingPreparationStatus" NOT NULL DEFAULT 'NOT_READY',
    "source" "HearingPreparationSource" NOT NULL DEFAULT 'MOCK_SIR_PROVIDER',
    "sortOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "HearingPreparationItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NoticeExtractionSession_noticeId_createdAt_idx" ON "NoticeExtractionSession"("noticeId", "createdAt");
CREATE UNIQUE INDEX "NoticeClarification_noticeId_key" ON "NoticeClarification"("noticeId");
CREATE UNIQUE INDEX "HearingPreparationItem_noticeId_itemKey_key" ON "HearingPreparationItem"("noticeId", "itemKey");
CREATE INDEX "HearingPreparationItem_noticeId_sortOrder_idx" ON "HearingPreparationItem"("noticeId", "sortOrder");

-- AddForeignKey
ALTER TABLE "NoticeExtractionSession" ADD CONSTRAINT "NoticeExtractionSession_noticeId_fkey" FOREIGN KEY ("noticeId") REFERENCES "Notice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "NoticeClarification" ADD CONSTRAINT "NoticeClarification_noticeId_fkey" FOREIGN KEY ("noticeId") REFERENCES "Notice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "HearingPreparationItem" ADD CONSTRAINT "HearingPreparationItem_noticeId_fkey" FOREIGN KEY ("noticeId") REFERENCES "Notice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
