# KYC/AML GenAI Testing Framework

**Simplilearn Full Stack Development, Course 8: GenAI-Powered Software Testing, course-end project**
Author: Keinner Quintero · Role in the scenario: Test Manager at TechSpark Solutions

A test framework, built with generative AI, for a **KYC (Know Your Customer) and AML (anti-money laundering) banking platform with an AI customer support assistant**. It covers every action in the project brief:

| Brief action | Where it is |
|---|---|
| 1. Requirements from prompts (chatbot, NLP, integration, scalability, performance) | [`docs/01-requirements.md`](docs/01-requirements.md), [`requirements/requirements.json`](requirements/requirements.json), [`prompts/01-requirements-prompts.md`](prompts/01-requirements-prompts.md) |
| 2. Synthetic KYC data with JavaScript and Faker | [`scripts/generate-kyc-data.js`](scripts/generate-kyc-data.js) → `data/kyc-customers.json` |
| 3. Synthetic AML data with JavaScript and Faker | [`scripts/generate-aml-data.js`](scripts/generate-aml-data.js) → `data/aml-transactions.json` |
| 4. Test scenarios and test cases from prompts | [`docs/04-test-scenarios.md`](docs/04-test-scenarios.md), [`test/scenarios/`](test/scenarios), [`test/cases/`](test/cases) |
| 5. Test report mapped to the RTM, automated in JavaScript | [`scripts/generate-rtm-report.js`](scripts/generate-rtm-report.js) → [`reports/rtm-report.md`](reports/rtm-report.md), `reports/rtm-report.html`, `reports/rtm.csv` |
| 6. Execute the test cases with Jest | [`test/*.test.js`](test), `npm test` |
| Rubric: epics, user stories, story points, prioritisation, sprints, execution monitoring, conflict resolution (team members leaving), sprint review and adjustment | [`docs/02-agile-plan.md`](docs/02-agile-plan.md) |
| Result: how GenAI helped, challenges, critical analysis | [`docs/06-genai-reflection.md`](docs/06-genai-reflection.md) |

Also: [test plan](docs/03-test-plan.md), [test closure report](docs/05-test-closure-report.md), [defect log](reports/defects.md).

> As the instructor said in class, the goal is the **testing work**, not a full banking application. The small modules in `src/` are the system under test, so the tests have something real to run against.

## Results at a glance

- **30 requirements**, all covered by tests (100%)
- **21 test scenarios**, **69 test cases**, **120 Jest tests**
- **Run 1:** 118 passed, 2 failed → 2 real defects logged ([BUG-001, BUG-002](reports/defects.md))
- **Run 2 (after fixes):** 120 passed, 0 failed, release gate **GO (pending sign-off)**
- 98% statement coverage of `src/`
- 200 synthetic KYC customers and 1,000 synthetic AML transactions, seeded and reproducible

![RTM report](docs/screenshots/07-rtm-html-summary.png)

## Quick start (no developer experience needed)

1. **Install Node.js** (version 18 or newer) from <https://nodejs.org> (choose the LTS button) and restart your computer.
2. **Download this project:** on this GitHub page click the green **Code** button → **Download ZIP**, then unzip it.
3. **Open a terminal in the project folder:**
   - Windows: open the unzipped folder, click the address bar, type `cmd` and press Enter.
   - Mac: right-click the folder → *New Terminal at Folder*.
4. **Install the libraries (once):**
   ```bash
   npm install
   ```
5. **Generate the data, run all tests and build the RTM report:**
   ```bash
   npm start
   ```
6. **Open the report:** double-click `reports/rtm-report.html` to view it in your browser.

No accounts, logins, database or internet connection are needed after `npm install`.

## All commands

| Command | What it does |
|---|---|
| `npm run data:kyc` | Generates `data/kyc-customers.json` (200 customers, seed 2026) |
| `npm run data:aml` | Generates `data/aml-transactions.json` (1,000 transactions, seed 2027) |
| `npm run data` | Both of the above |
| `npm test` | Runs the Jest test suites |
| `npm run test:report` | Jest with JSON output and coverage, then builds the RTM report (`reports/`) |
| `npm run rtm` | Rebuilds the RTM report from the last Jest results |
| `npm start` | `data` then `test:report` |
| `npm run docs` | Rebuilds `docs/01`, `docs/04` and the sprint charts from their data files |

Optional settings (copy `.env.example` values into your terminal): `FAKER_SEED`, `KYC_CUSTOMER_COUNT`, `AML_TRANSACTION_COUNT`.

## How it works

```
requirements/requirements.json ──┐
                                 ├─> test/scenarios (TS-xx) ─> test/cases (TC-xxx) ─> test/*.test.js (Jest test.each)
scripts/generate-*-data.js ──────┘                                                         │
  (Faker, seeded, labelled)                                                                 v
                                     scripts/generate-rtm-report.js <── reports/jest-results.json
                                                 │
                                                 v
                          reports/rtm-report.md / .html / rtm.csv  + release gate (exit code)
```

- Every Jest test title has the form `[TC-033] description {REQ-AML-05}`. The RTM script parses these tags, so traceability is automatic.
- **Test oracle:** expected results come from the acceptance criteria and from the labels the generators write (`expectedKycStatus`, `expectedTypology`). They are never copied from the code. This is how run 1 caught BUG-001.
- The release gate fails (exit code 1) if any Must requirement is not covered or has a failing test.

### Project structure

```
requirements/   requirements.json (30 requirements, machine-readable)
prompts/        the GenAI prompts used, with review decisions
docs/           requirements, Agile plan, test plan, scenarios, closure report, GenAI reflection, charts
scripts/        Faker data generators, RTM report generator, test runner, docs/chart builders
src/            system under test: KYC validator, AML rule engine, NLP layer, assistant, integration adapter
test/           scenarios, case tables, Jest suites
data/           generated synthetic datasets (committed so graders can inspect them)
reports/        RTM report, Jest JSON, console output, defect log, run 1 evidence
```

## Screenshots

| | |
|---|---|
| Synthetic data generation ![](docs/screenshots/01-generate-data.png) | Run 1 found 2 defects ![](docs/screenshots/06-run1-failures.png) |
| Jest run, AML rules ![](docs/screenshots/02-jest-aml-rules.png) | Jest summary and coverage ![](docs/screenshots/04-jest-kyc-summary.png) |
| RTM console output ![](docs/screenshots/05-rtm-console.png) | RTM matrix (HTML) ![](docs/screenshots/08-rtm-html-matrix.png) |
| Sprint monitoring charts ![](docs/screenshots/10-sprint-charts.png) | Test case results (HTML) ![](docs/screenshots/09-rtm-html-testcases.png) |

## Testing notes

- Tech: Node.js, Jest 29, @faker-js/faker 9. CommonJS, no build step.
- Runs the same on Windows, macOS and Linux (`scripts/run-tests.js` avoids shell-specific syntax).
- Performance tests are smoke-level checks on a laptop, not a load test; see the residual risks in the closure report.

## Data and compliance note

All data is synthetic. Names on the sanctions and PEP lists in `src/config/reference-data.js` are fictional, and thresholds are training values that a real compliance team would need to confirm.

## License

MIT
