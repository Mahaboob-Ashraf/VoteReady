# VoteReady architecture

> **AI interprets. Rules decide.**

> **AI proposes. Citizen confirms.**

> **Unknown information stays unknown.**

VoteReady separates uncertain evidence interpretation from deterministic citizen status decisions. It never treats an unresolved lookup as deletion, rejection, or proof that no notice exists.

Demo data must never use names or identifiers taken from user screenshots, family members, or real citizen records. Real-world examples may inform product design only; all shipped demo identities must be independently fictional.

## Government-data boundary

```text
Citizen UI
    ↓
VoteReady domain/service layer
    ↓
SIRProvider
    ↓
MockSIRProvider
```

The UI requests a household view from the service layer. The service only accesses government-style facts through `SIRProvider`. Task 0 supplies `MockSIRProvider`; it makes no network requests and contains only fictional data. A future authorized provider can implement the same interface without coupling the UI to arbitrary JSON or undocumented endpoints.

The primary citizen journey uses that same boundary rather than pre-rendered result cards:

```text
Citizen starts SIR check
    -> persisted synthetic household is confirmed
    -> MockSIRProvider checks each member
    -> deterministic SIR engine evaluates the returned facts
    -> household assessment and action dashboard
```

The `/start` state is transient. Running a household check reads existing records and does not mutate provider facts or add an onboarding database model. A failed fact lookup is contained to that member and becomes `UNKNOWN`; other member checks still complete.

## Evidence and decision boundary

```text
Unstructured evidence
    ↓
Gemini (interpretation only)
    ↓
validated structured facts
    ↓
deterministic SIR rules
    ↓
citizen guidance
```

For the synthetic legacy-record journey, a bundled or uploaded demo image is sent to the configured `gemini-3.5-flash` vision model on the server. Gemini returns only structured identity clues and a bounded list of plausible English transliterations. Zod validates that response. VoteReady then normalizes comparison text and applies a deterministic weighted matcher to the fictional PostgreSQL historical-roll dataset. The matcher—not Gemini—ranks candidates and produces the visible reasons and differences. A citizen must inspect and confirm a candidate before the selected synthetic record is stored.

```text
Synthetic legacy-roll image
    ↓
Gemini vision interpretation
    ↓
Zod-validated facts + bounded transliterations
    ↓
deterministic normalization and record scoring
    ↓
ranked, explainable candidates
    ↓
citizen confirmation
```

Uploaded image bytes are discarded after extraction. A confirmed candidate means only that the citizen selected a possible record in VoteReady; it never means government mapping was completed.

## Notice and hearing rescue

```text
Synthetic notice image
    ↓
Gemini 3.5 Flash
    ↓
Zod-validated visible facts (missing fields remain null)
    ↓
MockSIRProvider synthetic clarification
    ↓
deterministic hearing-readiness rules
    ↓
citizen preparation checklist
    ↓
ready-for-hearing state
```

Gemini never invents a reason, time, venue, or evidence requirement. Requested evidence comes only from structured `MockSIRProvider` clarification. “Ready for hearing” describes VoteReady preparation and does not determine eligibility or official acceptance.

## Main modules

- `src/app`: App Router pages and the health route.
- `src/components`: presentation components grouped by concern.
- `src/lib/domain`: shared types for households, notices, actions, and SIR facts.
- `src/lib/sir`: deterministic state engine.
- `src/lib/sir/check-household.ts`: resilient provider orchestration and deterministic household summary.
- `src/lib/sir/household-check-result.ts`: citizen-safe onboarding result derived from checked facts.
- `src/lib/sir/member-journey.ts`: deterministic member timelines, next actions, household action ordering, and official grouping.
- `src/lib/providers`: government-fact provider contract and synthetic implementation.
- `src/lib/db`: server-only Prisma client and persisted demo-household repository.
- `src/lib/ai`: server-only Gemini client with separate structured legacy-image and notice-image extraction boundaries.
- `src/lib/legacy`: deterministic text normalization and explainable historical-record scoring.
- `src/server/services`: orchestration that combines persisted household profiles with provider facts and converts them into onboarding and dashboard views.

Member detail and action routes request a member by persisted ID through this same service. Missing IDs become a clean not-found state; persistence failures are handled by the household route error boundary without falling back to hard-coded citizen data.
- `prisma`: Supabase PostgreSQL schema and idempotent synthetic seed.

## Persistence

Supabase-hosted PostgreSQL is the only database architecture. Prisma uses `DATABASE_URL` for pooled runtime access and `DIRECT_URL` for migrations. Household and member profiles are loaded from the seeded PostgreSQL records. `MockSIRProvider` remains separate and supplies only synthetic government-system facts; Supabase is persistence, not a government provider.

## Unknown is a real state

`UNKNOWN` means VoteReady could not establish status from available evidence. It is not silently converted into “deleted,” “not registered,” “rejected,” or “no notice.” Citizen guidance explicitly asks for another official verification step.
