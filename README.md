<div align="center">

# VoteReady

### One household. Different voter situations. One clear action plan.

VoteReady is a citizen-first SIR household navigator that helps a family understand where every voter stands, what is still unknown, and what each person should do next.

[**Open the live demo**](https://voteready-alpha.vercel.app/)

**Demo mobile:** `90000 00001` · **Demo OTP:** `123456`

</div>

![VoteReady landing page](docs/screenshots/01-landing.png)

> [!IMPORTANT]
> VoteReady is an independent synthetic prototype. It is not affiliated with the Election Commission of India, does not determine voter eligibility, and does not contact a government system. Every person, record, notice, credential, and official response in the demo is fictional or simulated.

## Why VoteReady?

Electoral-roll revision is rarely a single-person problem. Members of the same household can have different voter records, polling parts, assigned officials, historical-record gaps, notices, and hearing requirements.

Existing workflows make citizens coordinate those cases separately. VoteReady creates one household-level journey that answers two practical questions:

1. **Is everyone in my family vote-ready?**
2. **What does each person need to do next?**

## What it does

- Checks each household member independently instead of assuming one shared status.
- Prioritizes urgent hearings, unresolved records, and historical mapping work.
- Reads multilingual historical-roll images while preserving the original evidence.
- Generates bounded English spelling variants for Telugu names.
- Ranks possible historical records using explainable deterministic signals.
- Keeps missing notice fields explicitly unknown instead of asking AI to invent them.
- Converts a simulated clarification into a practical hearing-preparation checklist.
- Requires the citizen to confirm identity matches; the model never confirms them automatically.

## One household, four different situations

The bundled Riverstone household demonstrates the coordination problem directly:

- **Anaya:** incomplete hearing notice requiring clarification.
- **Kiran:** historical family record requiring multilingual matching.
- **Meera:** unresolved current-record status that must be checked elsewhere.
- **Dev:** scheduled hearing with known preparation details.

![VoteReady household dashboard](docs/screenshots/03-household-dashboard.png)

The dashboard combines four individual journeys while still showing that the household is split across **three different election-official assignments**.

## Multilingual legacy-record matching

Gemini 3.5 Flash reads the bundled Telugu record image and extracts only visible clues: name, relative, age, locality, and bounded transliteration possibilities. The extracted structure is validated before it reaches the matching layer.

VoteReady then uses deterministic comparison rules to rank candidate records. The result remains a **possible match** until a citizen explicitly reviews and confirms it.

![Telugu legacy-record matcher](docs/screenshots/04-telugu-matcher.png)

In the bundled fixture, the top three candidates score **82, 79, and 78 out of 100**. These are explainable similarity scores—not confidence probabilities or claims of identity.

## Notice rescue without hallucinating missing facts

The bundled notice contains a hearing date and reference, but omits the reason, time, venue, and requested evidence. VoteReady preserves all four fields as unknown.

Only a separately labeled simulated clarification supplies those missing details. The resulting action plan identifies the reason, time, venue, and three preparation items while retaining the source of every fact.

![Clarified hearing-preparation workflow](docs/screenshots/06-hearing-preparation.png)

This separation is deliberate: **an AI extraction should not silently become an official fact.**

## Architecture

![VoteReady architecture](docs/screenshots/07-architecture.png)

The system follows three rules:

> **AI interprets. Deterministic rules decide. The citizen confirms.**

1. A **Next.js** interface manages the demo account, household journey, and resolution workflows.
2. **Supabase PostgreSQL** stores the canonical synthetic household and workflow state.
3. **Gemini 3.5 Flash** interprets multilingual record and notice images.
4. **Zod** validates structured model output before the application uses it.
5. Deterministic matchers and state engines rank candidates, preserve unknowns, and decide next actions.
6. Human confirmation remains mandatory for identity-sensitive matching.

## Evaluation

VoteReady was evaluated at three levels: deterministic tests, real browser journeys, and a production smoke test against the public Vercel deployment.

| Evaluation | Observed result |
|---|---:|
| Unit tests | **53 / 53 passed** |
| End-to-end browser tests | **11 / 11 passed** |
| Public production workflow checks | **10 / 10 passed** |
| Console errors during production smoke test | **0 observed** |
| Privacy regression scan | **103 text files + 3 approved fixtures checked** |
| Responsive layouts inspected | **375, 430, 1280, and 1440 px** |
| Canonical synthetic household | **4 members** |
| Seeded notices / open actions | **2 / 4** |
| Seeded historical records | **15** |
| Bundled legacy matcher output | **3 ranked candidates: 82 / 79 / 78** |
| Missing notice fields preserved as unknown | **4 / 4** |
| Clarified hearing-preparation items | **3** |
| Session persistence check | **Survived reload** |

The end-to-end suite covers the judged journey, invalid demo credentials, route gating, member constraints, legacy matching, hearing rescue, responsive behavior, and contrast. Type checking, linting, the production build, database verification, and privacy checks also passed before deployment.

> [!NOTE]
> This is a synthetic prototype evaluation, not a claim of real-world electoral accuracy. The matcher scores are rule-based similarity scores. A larger fixture benchmark is still needed for Top-1/Top-3 accuracy, extraction precision/recall, false-inference rate, latency percentiles, and cost.

<details>
<summary><strong>Single-run production latency observations</strong></summary>

These timings came from one automated smoke test and should be treated as a baseline, not a formal benchmark:

| Step | Observed time |
|---|---:|
| Subsequent page transitions | approximately **3–10 s** |
| Demo session initialization | approximately **10–13 s** |
| Telugu legacy matcher | approximately **20–50 s** |
| Notice extraction | approximately **15–30 s** |
| Simulated clarification | approximately **10–20 s** |

The first automated cold navigation produced an anomalous ~126-second result. It needs independent browser and repeated p50/p95 measurement before it should be treated as application performance.

</details>

## Demo walkthrough

1. Open the [live deployment](https://voteready-alpha.vercel.app/).
2. Start the household SIR check; `/demo` restores the canonical synthetic state.
3. Sign in using mobile `90000 00001` and OTP `123456`.
4. Select **Use demo household**.
5. Review the SIR explanation and check the household.
6. Open the household action plan.
7. For Kiran, process the bundled Telugu record and inspect the ranked candidates. Confirmation is optional.
8. For Anaya, process the bundled notice and request the simulated clarification.

No SMS is sent, no government authentication occurs, and no real voter information is required.

## Technology

- **Application:** Next.js 16.3.3, React, TypeScript
- **Data:** Supabase PostgreSQL, Prisma
- **Multimodal AI:** Gemini 3.5 Flash
- **Structured validation:** Zod
- **Testing:** unit tests and Playwright end-to-end coverage
- **Deployment:** Vercel
- **Development:** built end-to-end with OpenAI Codex—from architecture and implementation to testing, privacy checks, visual review, and production hardening

## Local development

```bash
git clone https://github.com/Mahaboob-Ashraf/VoteReady.git
cd VoteReady
npm install
```

Create a local `.env` containing your own development credentials:

```env
DATABASE_URL=
DIRECT_URL=
GEMINI_API_KEY=
```

Provision a PostgreSQL/Supabase database and apply the repository's Prisma schema and seed before starting the application. Never commit `.env` or real credentials.

```bash
npm run dev
```

Then open `http://localhost:3000`.

## Safety and product boundaries

- No ECI or other government integration is present.
- Government authentication, OTP, notices, responses, submissions, and outcomes are mocked.
- Uploaded demo images are limited to synthetic fixtures; image bytes are discarded after extraction.
- Missing information remains unknown until a separately identified source provides it.
- VoteReady does not infer eligibility, deletion, approval, or official acceptance of evidence.
- Identity matches require an explicit citizen decision.

## What comes next

- Build a larger multilingual synthetic evaluation set.
- Report Top-1 and Top-3 matcher accuracy instead of fixture-only scores.
- Measure notice-extraction precision, recall, and missing-field false-inference rate.
- Track schema-valid model output rate and fallback behavior.
- Benchmark p50/p95 latency and cost per completed household journey.
- Improve AI-operation latency without weakening uncertainty and confirmation safeguards.

---

<div align="center">

**VoteReady does not replace an election authority. It helps a household understand the next step.**

</div>
