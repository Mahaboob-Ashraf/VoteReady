-- CreateEnum
CREATE TYPE "LegacyMatchSessionStatus" AS ENUM ('REVIEWING', 'CONFIRMED', 'FAILED');

-- CreateEnum
CREATE TYPE "LegacyExtractionMethod" AS ENUM ('GEMINI', 'DEMO_FALLBACK');

-- CreateTable
CREATE TABLE "LegacyElectoralRecord" (
    "id" TEXT NOT NULL,
    "syntheticLegacyId" TEXT NOT NULL,
    "displayNameEnglish" TEXT NOT NULL,
    "displayNameNative" TEXT,
    "relativeNameEnglish" TEXT,
    "relativeNameNative" TEXT,
    "relationType" TEXT,
    "ageAtRoll" INTEGER,
    "locality" TEXT NOT NULL,
    "assemblyConstituency" TEXT,
    "partNumber" TEXT,
    "houseNumber" TEXT,
    "rollYear" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LegacyElectoralRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LegacyMatchSession" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "extractedNameNative" TEXT,
    "extractedNameEnglish" TEXT,
    "extractedRelativeNative" TEXT,
    "extractedRelativeEnglish" TEXT,
    "extractedRelationType" TEXT,
    "extractedAge" INTEGER,
    "extractedHouseNumber" TEXT,
    "extractedLocality" TEXT,
    "otherUsefulText" JSONB NOT NULL,
    "transliterationVariants" JSONB NOT NULL,
    "extractionMethod" "LegacyExtractionMethod" NOT NULL,
    "status" "LegacyMatchSessionStatus" NOT NULL DEFAULT 'REVIEWING',
    "selectedLegacyRecordId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LegacyMatchSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LegacyElectoralRecord_syntheticLegacyId_key" ON "LegacyElectoralRecord"("syntheticLegacyId");

-- CreateIndex
CREATE INDEX "LegacyElectoralRecord_rollYear_locality_idx" ON "LegacyElectoralRecord"("rollYear", "locality");

-- CreateIndex
CREATE INDEX "LegacyMatchSession_memberId_createdAt_idx" ON "LegacyMatchSession"("memberId", "createdAt");

-- CreateIndex
CREATE INDEX "LegacyMatchSession_selectedLegacyRecordId_idx" ON "LegacyMatchSession"("selectedLegacyRecordId");

-- AddForeignKey
ALTER TABLE "LegacyMatchSession" ADD CONSTRAINT "LegacyMatchSession_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "HouseholdMember"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LegacyMatchSession" ADD CONSTRAINT "LegacyMatchSession_selectedLegacyRecordId_fkey" FOREIGN KEY ("selectedLegacyRecordId") REFERENCES "LegacyElectoralRecord"("id") ON DELETE SET NULL ON UPDATE CASCADE;
