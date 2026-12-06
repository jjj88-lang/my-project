# Data methodology

Last updated: 2026-12-06 · Public version of this page: `/data-methodology`

College data on this site drives expensive family decisions. The rule is simple: **every figure has an official source, a data year and a retrieval date, or it is not shown.**

## Sources

| Source | What we take from it | Access |
| --- | --- | --- |
| U.S. Department of Education, **College Scorecard** | Admit rate, SAT/ACT 25th–75th percentiles, enrollment, retention, student–faculty ratio, tuition, cost of attendance, average net price and net price by income band, Pell share, median debt, graduation rate, median earnings, fields of study, location, net price calculator link | `api.data.gov/ed/collegescorecard/v1` |
| **IPEDS Admissions survey** (NCES), through the Urban Institute Education Data Portal | Counts of applicants, admitted and enrolled first-year students (Scorecard publishes the rate but not the counts) | `educationdata.urban.org/api/v1` |

Both redistribute statistics that colleges are legally required to report to the federal government. We use no rankings, forums, third-party "chance" sites or estimates.

Current dataset (`src/data/colleges.generated.json`): **44 institutions**, retrieved **2026-12-06**.

| Metric group | Data year in the current file |
| --- | --- |
| Admissions (rate, counts, score ranges, testing code) | Fall 2024 entering class |
| Enrollment, retention | 2024 |
| Cost of attendance, tuition, net price, aid | 2025 collection |
| Median debt | 2024 |
| Completion, fields of study | 2025 collection |

The years are **detected** by the import script from the API (by matching `latest.*` values against explicit year fields), not assumed, and are written into the file. The site prints them beside the numbers.

## Which colleges, and why

The list is curated in `scripts/college-list.mjs`: the eight Ivy League universities, other highly selective private and public research universities, the schools the founders were admitted to, and five liberal arts colleges. It is not a ranking and the site does not present it as one. The only group label used is "Ivy League", which is an athletic conference with fixed membership, not a judgement.

Each entry pins the federal UNITID. The import fails if the name returned by the API does not match the expected name, so a wrong id cannot silently attach one college's numbers to another.

## Rules the import enforces

1. **Missing stays missing.** A null from the source is stored as null and displayed as "Not published". Nothing is estimated, interpolated or back-filled from an older year. In the current file, four colleges have no reported test-score ranges and a few have gaps in net price by income band; they display as "Not published".
2. **Plausibility checks.** Every value is checked against an expected range (rates between 0 and 1, SAT sections 200–800, ACT 1–36, and so on); a 25th percentile may not exceed its 75th; admitted may not exceed applied; name and state must match the curated list. A violation stops the import.
3. **Rate and counts are cross-checked.** The Scorecard admit rate is compared with admitted ÷ applied from IPEDS for the same year; a disagreement is recorded as a warning in the generated file. The current file has no warnings.
4. **Raw responses are cached** in `.cache/college-import/` (not committed) so a run can be reproduced offline with `--offline`.
5. **The generated file is never edited by hand.** `test/colleges.test.ts` checks its shape, ranges, year labels and the absence of invented values.

## How figures are defined on the site

- **Admit rate**: admitted ÷ applied, first-year, overall, for the fall class shown. It differs by round, program and applicant group.
- **Score ranges**: 25th and 75th percentiles of enrolled first-year students who submitted scores. At test-optional colleges this overstates what is typical.
- **SAT total range**: the sum of the two section percentiles. It approximates the composite range and is labelled as a sum.
- **Cost of attendance**: the college's published budget before aid.
- **Average net price**: cost minus average grants, for first-time full-time students who received federal aid; in-state students only at public universities. It does not describe international students.
- **Selectivity labels** in the explorer ("Extremely selective", "Very selective", "Selective", "More accessible") are bands of the overall admit rate. They describe the college, not any person's chances.

## What we deliberately do not show

- **Individual admission chances.** The readiness tool is a preparation checklist, not a probability calculator, and says so.
- **Application deadlines and current testing requirements.** We collected a first pass of these and could not verify them college by college against each admissions site, so they are not displayed. The site shows the testing policy each college *reported in the most recent federal survey*, labelled with its year, with a link to the college's own site. Verifying deadlines and policies for the 2026–27 cycle is on the launch checklist.
- **Rankings.**

## Refreshing the data

```bash
SCORECARD_API_KEY=your_key npm run import-colleges
```

Get a free key at api.data.gov/signup. Without a key the script uses the shared `DEMO_KEY`, which is heavily rate limited. Behind an HTTP proxy add `NODE_USE_ENV_PROXY=1`. After a refresh: run `npm test`, read the diff of the generated file, and update the retrieval date shown on the site (it is read from the file).

Refresh at least once a year, when the Scorecard publishes a new release, and before each application season.

## Other factual content

- **Competitor price points** on the pricing page (`marketReferences` in `src/data/pricing.ts`) were collected from search summaries of the linked pages on 2026-12-06. Each must be opened and re-checked before public launch; several source pages were over a year old.
- **Guides** under `/resources` state general process facts. Anything date-sensitive (test dates, policy changes) must be re-verified each cycle; see `docs/LAUNCH_CHECKLIST.md`.
- **Founder facts** come from the founders' own résumés and statements. The site shows test scores and named honors; GPA and class rank are not published, by the founders' decision.
