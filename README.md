# VoteReady

VoteReady helps a household answer: **“Is everyone in my family vote-ready, and what does each person need to do next?”** It turns synthetic Special Intensive Revision (SIR) facts into calm, plain-language household guidance.

The prototype coordinates four different voter situations, including multilingual historical-record matching and notice/hearing preparation. VoteReady is independent, is not affiliated with the Election Commission of India, and does not determine voter eligibility.

## What it demonstrates

- A prioritized household action centre with polling-part and mock-official grouping
- A guided SIR explanation, preparation checklist, synthetic household confirmation, and check result
- Navigable member status, provenance, timelines, and deterministic next actions
- Gemini 3.5 Flash extraction from a synthetic Telugu legacy-roll image
- Explainable deterministic matching with explicit citizen confirmation
- Synthetic notice extraction that preserves missing fields as unknown
- Mock-provider clarification and deterministic hearing-readiness checklists
- Supabase PostgreSQL persistence with resettable reviewer state

## Architecture

```text
Synthetic provider facts ─┐
                         ├─> validated facts ─> deterministic rules ─> citizen guidance
Synthetic images ─> Gemini┘                                      └─> citizen confirmation
                                  |
                                  └─> Supabase PostgreSQL via Prisma
```

The operating principles are:

- **AI interprets. Rules decide.**
- **AI proposes. Citizen confirms.**
- **Unknown information stays unknown.**

`MockSIRProvider` is the only government-system boundary. There are no live ECI/ERO/BLO requests, government authentication, OTP flows, official submissions, or real citizen records.

## Local setup

Requirements: Node.js 20.9 or newer, npm, and a configured Supabase PostgreSQL project.

```bash
npm install
copy .env.example .env
npm run db:deploy
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. Choosing **Start household SIR check** restores only synthetic workflow state, opens the guided `/start` journey, and then leads to the household action plan; it does not reseed or migrate the database.

## Environment variables

```dotenv
DATABASE_URL=
DIRECT_URL=
GEMINI_API_KEY=
```

- `DATABASE_URL`: Supabase transaction-pooler URL used by Prisma at runtime, including serverless deployments.
- `DIRECT_URL`: direct/session connection used for migrations and maintenance, not normal requests.
- `GEMINI_API_KEY`: server-only Gemini credential for the two image-interpretation boundaries.

Never prefix these variables with `NEXT_PUBLIC_`, expose them in browser code, or commit populated `.env` files.

## Verification

```bash
npm run db:generate
npm run db:deploy
npm run db:verify
npm run test
npm run test:e2e
npm run typecheck
npm run lint
npm run privacy:verify
npm run build
npm run start
```

All bundled identities, EPIC-like values, notices, hearings, polling stations, historical records, and official assignments are fictional. Do not use real voter screenshots or personal documents with this prototype.

See [architecture notes](docs/architecture.md) and the [submission guide](docs/submission.md).
