# 03. Test plan

**Project:** TechSpark Solutions KYC/AML banking platform with an AI customer support assistant
**Test Manager:** Keinner Quintero · **Status:** executed, sign-off pending (see `docs/05-test-closure-report.md`)
**GenAI use:** drafted from the requirements with a plan-first prompt, then reviewed; scope and tools were set by the Test Manager, not by the AI.

## 1. Objective

Show, with traceable evidence, that the KYC onboarding rules, the AML monitoring rules and the AI support assistant meet the 30 requirements in `docs/01-requirements.md`, using synthetic data only.

## 2. Scope

| In scope | Out of scope (residual risk, not a pass) |
|---|---|
| KYC validation: mandatory fields, age, document expiry, sanctions/PEP screening, risk rating, review dates | Real sanctions/PEP list feeds and fuzzy name matching (transliteration, aliases) |
| AML rules: large cash, structuring, high-risk jurisdictions, rapid movement, sanctioned counterparties, scoring | Case management UI for analysts, SAR filing to the regulator |
| Assistant: intents, Spanish, PII masking, entities, KYC answers, hand-off, no tipping-off | A real LLM/NLP provider; the classifier here is a deterministic stand-in with the same contract |
| Integration: core banking adapter mapping, retries, CRM ticket | Real network calls, authentication, production databases |
| Scalability and performance at smoke level on a developer laptop | Load testing on staging with agreed SLAs (owner to agree workload and targets) |
| Synthetic data governance | Penetration testing and a full security review |

The brief's instructor guidance applies: this project builds the **test framework**, not the banking application. The small modules in `src/` exist so the tests have a system under test.

## 3. Test approach

| Level / type | How | Evidence |
|---|---|---|
| Unit (rules) | Jest `test.each` over case tables in `test/cases/` | `test/kyc.test.js`, `test/aml.test.js` |
| Data-driven | Every labelled record in the Faker datasets is checked against its label | TC-017, TC-037, TC-038 |
| Component (assistant) | Assistant with stubbed KYC service and in-memory CRM | `test/chatbot.test.js` |
| Integration | Core banking adapter with Jest mocks for HTTP and retries | `test/integration.test.js` |
| Non-functional | Batch of 10,000 transactions, p95 timing over 1,000 messages | `test/performance.test.js` |
| Data governance | Synthetic flags, example.com e-mails, valid references | `test/data-quality.test.js` |

**Design techniques:** equivalence partitioning, boundary value analysis (9,999.99 vs 10,000; 17y364d vs 18y; expired yesterday vs today), negative testing, and decision tables for risk rating.

**Test oracle:** the acceptance criteria and the labels written by the data generators. Expected results are never copied from the implementation (the Oracle problem discussed in class).

## 4. Test data

- `scripts/generate-kyc-data.js`: 200 synthetic customers, seed 2026, fixed reference date 2026-12-01, 9 labelled edge cases.
- `scripts/generate-aml-data.js`: 1,000 synthetic transactions, seed 2027, 30 injected suspicious transactions across 5 typologies, plus a below-threshold control.
- All records carry `isSynthetic: true`. Names on the sanctions and PEP lists are fictional.

## 5. Environment

Node.js 18 or newer, Jest 29, @faker-js/faker 9. No network or database is needed. Same commands on Windows, macOS and Linux.

## 6. Prioritisation and execution order

1. P0 (compliance blockers): sanctions, tipping-off, PII masking, synthetic data (REQ-KYC-04, REQ-AML-05, REQ-CHAT-04, REQ-NLP-04, REQ-SEC-01)
2. P1: remaining Must requirements
3. P2: Should and Could requirements, performance smoke checks

Jest runs the whole suite in about 1 to 2 seconds, so every run executes all tests; the priority decides the order of defect fixing and the release gate.

## 7. Entry and exit criteria

**Entry:** requirements reviewed and acceptance criteria agreed; datasets generated and validated; tests reviewed by a second person.

**Exit (release gate, enforced by `scripts/generate-rtm-report.js`):**
- every requirement covered by at least one test;
- every Must requirement covered and passing;
- no open Critical defect;
- residual risks listed in the closure report and accepted by the release owner.

## 8. Roles

| Role | Responsibility |
|---|---|
| Test Manager | Plan, prompts and review of AI output, RTM, closure report |
| QA engineers | Test design and review, defect triage |
| SDET / developer | Test code, generators, fixes |
| Product owner / compliance | Confirm thresholds, accept residual risk, sign off |

## 9. Risks

| Risk | Mitigation |
|---|---|
| Team has no KYC/AML background | GenAI domain explanation, compliance reviews every threshold |
| AI-generated tests copy the implementation's bugs | Oracle = requirements and data labels; peer review of every assertion |
| Team members leave mid-project | Data-driven tests, tagged titles, hand-over checklist (see Agile plan, section 7) |
| Thresholds differ by country and change over time | All thresholds in one file (`src/config/reference-data.js`), marked as training values |
