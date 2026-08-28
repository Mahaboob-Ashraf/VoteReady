# VoteReady submission guide

## One-line pitch

VoteReady helps families understand and coordinate each voter's next SIR action—from multilingual old-record matching to notice and hearing preparation.

## Problem

One household can face several unrelated SIR situations, polling parts, and assigned officials. Older records may use another script or spelling, while notices may omit the reason, time, venue, or evidence requirements. Citizens need a clear next action without unsafe assumptions.

## Product

VoteReady first explains SIR, shows what information begins a check, confirms a synthetic household, and checks every member before creating one prioritized action centre. It explains provenance and uncertainty, ranks possible historical records, requires citizen confirmation, and turns an incomplete hearing notice into a sourced preparation checklist.

## AI use

Gemini 3.5 Flash interprets visible facts in synthetic multilingual records and notice images. Zod validates the structured response; deterministic code controls status, ranking, readiness, and guidance. A citizen explicitly confirms any possible identity match, and absent notice facts remain unknown.

## What is mocked

- Government authentication and ECI/ERO/BLO data access
- OTP and official account access
- Official notices, clarification responses, and submissions
- Hearing scheduling decisions and outcomes

The household workflow, state engine, Supabase persistence, AI image understanding, deterministic ranking, notice extraction, and hearing-readiness flow work in the prototype.

## Architecture

```text
MockSIRProvider + synthetic images
        ↓
Gemini interpretation where needed
        ↓
Zod-validated structured facts
        ↓
deterministic state / ranking / readiness rules
        ↓
citizen guidance and explicit confirmation
        ↓
Supabase PostgreSQL persistence
```

## Two-minute demo journey

1. Open `/` and choose **Start household SIR check**; the reviewer state resets automatically.
2. Read the brief SIR explanation and preparation checklist, then confirm the four-person Riverstone household.
3. Choose **Check this demo household** and review the four distinct situations plus three official assignments.
4. Choose **See my family's action plan** to enter the existing household dashboard.
5. Open **Kiran Rao**, choose **Find old record**, then **Use demo Telugu record**.
6. Review the top candidate, inspect the side-by-side evidence, and confirm it.
7. Return to the household, open **Anaya Rao**, and choose **Prepare for hearing**.
8. Choose **Use synthetic demo notice**, request synthetic clarification, and mark the requested items ready.
9. Return to the household and observe **Ready for hearing**.
10. Use **Reset demo household** for the next reviewer.

## Public URL

Not deployed yet—add the public HTTPS URL after Vercel authentication and deployment.
