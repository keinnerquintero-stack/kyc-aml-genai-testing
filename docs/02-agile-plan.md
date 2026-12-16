# 02. Agile plan: epics, user stories, estimation, sprints and team change

This document covers the rubric criteria of the project brief: requirements to epics and user stories, story point estimation and prioritisation, sprint planning, sprint execution and progress monitoring, conflict resolution when team members leave, and the sprint plan review and adjustment.

> **Planning simulation.** The team, calendar and sprint events below are a realistic simulation for the TechSpark Solutions scenario. All planning data is in `docs/agile/backlog.json`, and the charts are drawn from it by `scripts/generate-sprint-charts.js`. The test work itself (requirements, data, Jest tests, RTM report, defects) is real and lives in this repository. GenAI prompts used: `prompts/02-agile-planning-prompts.md`.

## 1. Team and working agreement

| Role | Member | Capacity per sprint |
|---|---|---:|
| Test Manager / Scrum Master | Keinner Quintero | 6 points |
| QA Engineer 1 | QA-A (fictional) | 6 points |
| QA Engineer 2 | QA-B (fictional), leaves after Sprint 2 | 6 points |
| SDET (test automation) | SDET-C (fictional), leaves after Sprint 2 | 6 points |
| Developer | DEV-D (fictional) | 6 points |

- **Cadence:** 2-week sprints. Sprint planning on day 1, daily stand-up (15 minutes), backlog refinement mid-sprint, review and retrospective on day 10.
- **Planned velocity:** 30 points per sprint for 5 people (6 each). Sprint 1 was planned at 29 to keep a small buffer.
- **Definition of Done for a story:** tests written from the acceptance criteria (not from the code), tests tagged with TC and REQ ids, tests run green in Jest or failures logged as defects, the RTM report shows the requirement as covered, and the change is reviewed by a second person.

## 2. Requirements to epics and user stories

Requirements come from `docs/01-requirements.md` (30 requirements). GenAI grouped them into 7 epics and 23 user stories (Prompt 2.1). The Test Manager reviewed every story against the INVEST checklist and split the AML rule engine into smaller stories so each one fits in a sprint.

### EP-1 Requirements and domain discovery

_Goal: Close the KYC/AML knowledge gap with GenAI and agree measurable requirements._

| Story | User story | Requirements | Points | MoSCoW |
|---|---|---|---:|---|
| US-01 | As a Test Manager, I want a GenAI-generated, reviewed requirement list covering chatbot, NLP, integration, scalability and performance, so that the team tests against agreed, measurable requirements. | all | 5 | Must |
| US-02 | As a Test Manager, I want an AI ambiguity review of the requirements with boundary questions answered, so that acceptance criteria have clear pass/fail oracles. | all | 3 | Must |

### EP-2 Synthetic test data

_Goal: Reproducible Faker datasets for KYC customers and AML transactions._

| Story | User story | Requirements | Points | MoSCoW |
|---|---|---|---:|---|
| US-03 | As a QA engineer, I want a seeded Faker generator for synthetic KYC customers with labelled edge cases, so that tests never use real customer data and are reproducible. | REQ-SEC-01, REQ-KYC-01, REQ-KYC-02, REQ-KYC-03, REQ-KYC-04 | 5 | Must |
| US-04 | As a QA engineer, I want a seeded Faker generator for AML transactions with injected, labelled suspicious patterns, so that detection can be measured against a known answer. | REQ-SEC-01, REQ-AML-01, REQ-AML-02, REQ-AML-03, REQ-AML-04, REQ-AML-05 | 8 | Must |

### EP-3 KYC onboarding verification

_Goal: Prove onboarding rules, screening and risk rating._

| Story | User story | Requirements | Points | MoSCoW |
|---|---|---|---:|---|
| US-05 | As a compliance analyst, I want incomplete, underage and expired-document applications to be stopped, so that only eligible customers are onboarded. | REQ-KYC-01, REQ-KYC-02, REQ-KYC-03 | 5 | Must |
| US-06 | As a compliance analyst, I want every customer screened against sanctions and PEP lists, so that the bank never onboards a sanctioned person. | REQ-KYC-04 | 8 | Must |
| US-07 | As a compliance analyst, I want customers rated LOW, MEDIUM or HIGH risk with the right review date, so that high-risk customers are reviewed more often. | REQ-KYC-05, REQ-KYC-06 | 3 | Should |

### EP-4 AML transaction monitoring

_Goal: Prove every AML typology is detected with no false positives._

| Story | User story | Requirements | Points | MoSCoW |
|---|---|---|---:|---|
| US-08 | As a compliance analyst, I want large cash and high-risk country transactions to raise alerts, so that regulatory reports are filed on time. | REQ-AML-01, REQ-AML-03 | 3 | Must |
| US-09 | As a compliance analyst, I want structuring (split cash deposits) to be detected, so that customers cannot avoid the cash threshold. | REQ-AML-02 | 5 | Must |
| US-10 | As a compliance analyst, I want rapid movement of funds and sanctioned counterparties to be caught, so that mule accounts and sanctions breaches are stopped. | REQ-AML-04, REQ-AML-05 | 5 | Must |
| US-11 | As a compliance analyst, I want alerts scored 0-100 with high scores escalated, so that analysts work on the riskiest alerts first. | REQ-AML-06 | 3 | Should |

### EP-5 AI support assistant (chatbot and NLP)

_Goal: Prove the assistant is helpful, safe and compliant._

| Story | User story | Requirements | Points | MoSCoW |
|---|---|---|---:|---|
| US-12 | As a bank customer, I want the assistant to understand my question however I type it, so that I get help without learning special commands. | REQ-NLP-01, REQ-NLP-02 | 5 | Must |
| US-14 | As a compliance analyst, I want card numbers, IBANs and e-mails masked in transcripts, and amounts and references extracted, so that chat logs never leak PII and agents see context. | REQ-NLP-04, REQ-NLP-05 | 5 | Must |
| US-15 | As a bank customer, I want the assistant to tell me my KYC status and missing documents, and pass me to a human when needed, so that I can finish onboarding without calling the bank. | REQ-CHAT-01, REQ-CHAT-02, REQ-CHAT-03 | 5 | Must |
| US-16 | As a compliance analyst, I want the assistant never to reveal an AML alert or investigation, so that the bank does not commit a tipping-off offence. | REQ-CHAT-04 | 3 | Must |
| US-22 | As a bank customer, I want a greeting with a help menu, so that I know what the assistant can do. | REQ-CHAT-05 | 1 | Should |
| US-13 | As a bank customer, I want to use the assistant in Spanish, so that Spanish-speaking customers are served. | REQ-NLP-03 | 3 | Should |

### EP-6 Integration, scalability and performance

_Goal: Prove the platform works with existing systems and at volume._

| Story | User story | Requirements | Points | MoSCoW |
|---|---|---|---:|---|
| US-17 | As a platform engineer, I want the core banking adapter and CRM hand-off tested, so that the assistant works with the bank's existing systems. | REQ-INT-01, REQ-INT-02 | 5 | Must |
| US-18 | As a platform engineer, I want upstream calls retried and failing gracefully, so that a short outage does not break customer chats. | REQ-INT-03 | 3 | Should |
| US-19 | As a platform engineer, I want batch screening and response times checked at volume, so that we know the platform scales before go-live. | REQ-SCAL-01, REQ-PERF-01, REQ-PERF-02 | 5 | Should |
| US-23 | As a platform engineer, I want proof that replies are stateless, so that the assistant can scale horizontally. | REQ-SCAL-02 | 2 | Could |

### EP-7 Test reporting and traceability

_Goal: Automated RTM report, defect log and closure._

| Story | User story | Requirements | Points | MoSCoW |
|---|---|---|---:|---|
| US-20 | As a Test Manager, I want an automated test report mapped to the RTM from the Jest results, so that stakeholders see requirement coverage after every run. | all | 8 | Must |
| US-21 | As a release owner, I want test execution evidence, a defect log and a closure report, so that I can make an informed go/no-go decision. | all | 5 | Must |

## 3. Story point estimation

**Method:** planning poker with Fibonacci points (1, 2, 3, 5, 8, 13). GenAI gave a first estimate with a one-line reason for each story (Prompt 2.2), the team then voted. When votes differed by more than one step, the highest and lowest voters explained their reasoning and the team voted again.

**What a point means here:** complexity + uncertainty + effort. Domain uncertainty counts: the team had never worked on KYC or AML, so stories that need domain research (sanctions and PEP screening, AML data with injected typologies, RTM automation) got 8 points even though their code is not large.

| Points | Reference story | Why |
|---:|---|---|
| 1 | US-22 Greeting and help menu | One reply, one test |
| 3 | US-08 Large cash and high-risk country rules | Clear thresholds, few boundaries |
| 5 | US-09 Structuring detection | Time window and amount band, several boundaries |
| 8 | US-06 Sanctions and PEP screening | New domain, name-matching edge cases, high compliance risk |

No story was 13 points or more. The total backlog was **103 points**.

## 4. Prioritisation

Two steps:

1. **MoSCoW** from the requirement priority. Compliance-critical stories (sanctions, tipping-off, PII masking, synthetic data only) are always Must.
2. **WSJF** (Weighted Shortest Job First) inside each MoSCoW group: (business value + time criticality + risk reduction) divided by story points, each scored 1 to 10 (Prompt 2.3).

Dependencies override the ranking: requirements before test cases, synthetic data before data-driven tests, first test run before the RTM report.

| Rank | Story | MoSCoW | Business value | Time criticality | Risk reduction | Points | WSJF |
|---:|---|---|---:|---:|---:|---:|---:|
| 1 | US-16 | Must | 10 | 8 | 10 | 3 | 9.3 |
| 2 | US-02 | Must | 8 | 9 | 9 | 3 | 8.7 |
| 3 | US-08 | Must | 9 | 8 | 8 | 3 | 8.3 |
| 4 | US-01 | Must | 10 | 10 | 9 | 5 | 5.8 |
| 5 | US-10 | Must | 10 | 8 | 10 | 5 | 5.6 |
| 6 | US-03 | Must | 9 | 9 | 8 | 5 | 5.2 |
| 7 | US-09 | Must | 9 | 8 | 9 | 5 | 5.2 |
| 8 | US-14 | Must | 9 | 8 | 9 | 5 | 5.2 |
| 9 | US-21 | Must | 9 | 9 | 8 | 5 | 5.2 |
| 10 | US-05 | Must | 9 | 8 | 8 | 5 | 5.0 |
| 11 | US-17 | Must | 8 | 7 | 8 | 5 | 4.6 |
| 12 | US-15 | Must | 9 | 7 | 6 | 5 | 4.4 |
| 13 | US-12 | Must | 8 | 7 | 6 | 5 | 4.2 |
| 14 | US-06 | Must | 10 | 9 | 10 | 8 | 3.6 |
| 15 | US-04 | Must | 9 | 9 | 8 | 8 | 3.3 |
| 16 | US-20 | Must | 9 | 8 | 7 | 8 | 3.0 |
| 17 | US-22 | Should | 4 | 3 | 2 | 1 | 9.0 |
| 18 | US-07 | Should | 7 | 5 | 7 | 3 | 6.3 |
| 19 | US-11 | Should | 7 | 5 | 6 | 3 | 6.0 |
| 20 | US-18 | Should | 6 | 4 | 7 | 3 | 5.7 |
| 21 | US-13 | Should | 6 | 4 | 4 | 3 | 4.7 |
| 22 | US-19 | Should | 7 | 5 | 7 | 5 | 3.8 |
| 23 | US-23 | Could | 3 | 2 | 3 | 2 | 4.0 |

## 5. Sprint planning (original plan)

Capacity 30 points per sprint, 4 sprints, dependencies respected (Prompt 2.4).

| Sprint | Dates | Goal | Stories | Points |
|---|---|---|---|---:|
| S1 | Jan 5 - Jan 16 | Understand the domain and have reproducible synthetic data | US-01, US-02, US-03, US-04, US-05, US-08 | 29 |
| S2 | Jan 19 - Jan 30 | Core KYC screening and AML rules under test | US-06, US-09, US-10, US-12, US-14 | 28 |
| S3 | Feb 2 - Feb 13 | Assistant, integrations and remaining KYC/AML rules under test | US-15, US-16, US-17, US-20, US-07, US-11, US-22 | 28 |
| S4 | Feb 16 - Feb 27 | RTM reporting, non-functional checks and closure | US-13, US-18, US-19, US-21, US-23 | 18 |

## 6. Sprint execution and progress monitoring

**How progress is monitored**

| Practice | What it shows | Tool |
|---|---|---|
| Daily stand-up | Yesterday, today, blockers | 15-minute call; blockers go to the Scrum Master |
| Sprint burndown | Remaining points per day against the ideal line | `docs/agile/charts/burndown-*.svg` |
| Velocity chart | Planned vs completed per sprint | `docs/agile/charts/velocity.svg` |
| RTM report after every test run | Requirement coverage and pass/fail per requirement | `npm run test:report` → `reports/rtm-report.html` |
| Defect log | Open defects and their severity | `reports/defects.md` |
| GenAI stand-up summary | A short written status from the board and the RTM report, checked by the Test Manager before it is shared | Prompt: "Summarise yesterday's board changes and the latest RTM report in 5 bullet points. Do not invent progress." |

**Sprint 1 (29 of 29 points done).** Requirements, ambiguity review and both Faker generators were finished. The ambiguity review answered the boundary questions (is 10,000 inclusive, is a document valid on its expiry day) before any test was written.

**Sprint 2 (23 of 28 points done).** The burndown stayed flat on days 1 and 3 while the team researched how rapid movement of funds is defined. US-10 (rapid movement and sanctioned counterparties, 5 points) was not finished and was carried over. The review showed the sanctions work was harder than estimated, which confirmed the decision to count domain uncertainty in the points.

![Sprint 2 burndown](agile/charts/burndown-s2.svg)

## 7. Conflict resolution: two team members leave

**What happened.** At the end of Sprint 2, QA Engineer 2 resigned and the SDET was moved to another project. The team went from 5 to 3 people and the velocity from 30 to 18 points. 51 points were still in the backlog for 2 sprints (36 points of capacity), so the original release date could not hold with the original scope.

**Conflicts this caused**

| Conflict | Resolution |
|---|---|
| Knowledge loss: the SDET owned the Jest set-up and the AML data generator | One-day hand-over before the SDET left: walkthrough recorded, README and prompt log updated, each test file given a new owner. Because tests are data-driven (`test.each` over case files) and tagged with TC/REQ ids, the remaining team could extend them without the original author. |
| Workload: the remaining QA engineer and the developer each assumed the other would write the assistant tests | The Scrum Master facilitated a short conversation and agreed a RACI: QA-A responsible for test design and review, DEV-D responsible for test code, Test Manager accountable. They pair on the assistant stories. |
| Scope pressure: the product owner wanted every story in the original 4 sprints | The Test Manager showed the velocity data and the RTM coverage view. Agreement: every Must requirement stays in scope, and a 1-week stabilisation sprint (S5) is added for the remaining Should and Could stories. Hiring a contractor was raised to the sponsor as a risk; it is outside the Test Manager's authority. |
| Team morale after the departures | Workload capped at 6 points per person, no overtime planned, and the retrospective focused on what the team could control. |

**How GenAI helped.** GenAI produced the re-plan options (Prompt 2.5), drafted the hand-over checklist, and generated the remaining Jest test skeletons from the scenario catalogue (`test/scenarios/test-scenarios.js`) so the smaller team only had to write the case data and review the assertions. That is why three stories were re-estimated down (US-15 5→3, US-17 5→3, US-19 5→3). The team rejected two AI suggestions: "drop the performance tests" (kept at smoke level instead) and "hire contractors immediately" (not the Test Manager's decision).

## 8. Sprint plan review and adjustment

Remaining scope after Sprint 2: 51 points, re-estimated to 45 points with GenAI-generated test skeletons. New capacity: 18 points per sprint.

**Adjusted plan**

| Sprint | Dates | Goal | Stories (re-estimated points) | Points |
|---|---|---|---|---:|
| S3 | Feb 2 - Feb 13 | Assistant safety and integrations under test (re-planned) | US-10 (5), US-15 (5→3), US-16 (3), US-17 (5→3), US-07 (3), US-22 (1) | 18 |
| S4 | Feb 16 - Feb 27 | RTM reporting, non-functional checks and closure evidence (re-planned) | US-20 (8), US-19 (5→3), US-21 (5), US-23 (2) | 18 |
| S5 | Mar 2 - Mar 6 (1 week) | Stabilisation: remaining Should/Could stories (added in the re-plan) | US-11 (3), US-13 (3), US-18 (3) | 9 |

**What changed and why**

- US-10 (carried over from Sprint 2) goes first in Sprint 3 because it holds a Must compliance requirement (sanctioned counterparties).
- The RTM report story (US-20) moves to Sprint 4 so it is built on real test results from Sprint 3.
- Should and Could stories that do not block release (Spanish support, retries, alert scoring) move to the 1-week Sprint 5.
- Every Must requirement is still delivered by the end of Sprint 4. The full release moves one week, from Feb 27 to Mar 6, approved by the product owner.

**Continued execution.** Sprint 3 finished 18 of 18 points, Sprint 4 18 of 18, and Sprint 5 9 of 9. The first full Jest run in Sprint 4 found two defects (BUG-001 sanctions name matching, BUG-002 Spanish detection, see `reports/defects.md`). Both were fixed and re-tested inside the sprint. The final run passed 120 of 120 tests with all 30 requirements covered.

![Sprint 3 burndown](agile/charts/burndown-s3.svg)

![Velocity](agile/charts/velocity.svg)

## 9. Retrospective notes

| Keep | Change | Try next |
|---|---|---|
| Writing expected results from requirements, never from the code: it caught BUG-001 | Estimate domain research explicitly as a spike instead of hiding it in story points | Ask GenAI for a stand-up summary from the RTM report each morning |
| Tagging every test with TC and REQ ids so the RTM is automatic | Hand-over documentation should exist before anyone leaves, not after | Add the RTM gate to a pre-commit hook so failing Must requirements block commits |
