# 06. How GenAI improved the project: results, challenges and critical analysis

This is the "Result" section of the brief: how the work, from requirements gathering to the final sprint, was improved with generative AI, what went wrong, and an honest view of the outcome.

## 1. Where GenAI helped, phase by phase

| Phase | What GenAI did | What the Test Manager still had to do | Effect |
|---|---|---|---|
| Domain discovery | Explained the KYC and AML lifecycle and typologies (structuring, rapid movement, tipping-off) for a tester with no banking background | Separate facts from assumptions; mark every threshold as a training value for compliance to confirm | Closed the knowledge gap in hours instead of days. This was the point of the project, as the instructor said: use GenAI to fill an expertise gap. |
| Requirements | Drafted the requirement list across chatbot, NLP, integration, scalability and performance; ran an ambiguity review | Reject untestable items and invented SLAs; promote compliance rules (tipping-off, PII, synthetic data) to Must | 30 measurable requirements, each with one Given/When/Then |
| Epics and stories | Grouped requirements into 7 epics and 23 stories | Split large AML stories; check INVEST | Backlog ready in one refinement session |
| Estimation and priority | First-pass Fibonacci estimates with reasons; WSJF scoring | Add domain uncertainty to estimates; apply dependency order | Planning poker focused on the disagreements only |
| Sprint planning and re-planning | Built the sprint plan and, after two members left, the re-plan options | Decide what to keep (all Musts), negotiate the 1-week extension, reject "drop performance tests" | Re-plan agreed in one meeting with data behind it |
| Test data | Wrote seeded Faker scripts for KYC customers and AML transactions | Fix date handling (fixed reference date), make labels the oracle, keep normal data below thresholds | 1,200 reproducible synthetic records, zero real data |
| Test cases | Generated 21 scenarios and the case tables for `test.each` | Write expected results from requirements; review each assertion | 69 test cases, 120 Jest tests |
| RTM report | Wrote the script that joins Jest results with requirements | Decide the gate rules (every Must passing) | Traceability is automatic after every run |
| Closure | Drafted the closure report from the evidence | Check every number against the reports; leave sign-off pending | No invented metrics |

## 2. Challenges and how they were solved

1. **The brief contradicts itself.** The overview is KYC/AML, Task 1 and the Result section describe a chatbot with NLP, and the rubric is an Agile/Scrum rubric. The instructor never resolved it in class. **Solution:** one combined deliverable. The platform is a KYC/AML banking platform with an AI customer support assistant, the Actions are delivered as code and tests, and the rubric criteria are delivered in the Agile plan.
2. **The Oracle problem.** An AI that sees the code will happily write tests that confirm the code's bugs. **Solution:** expected results come only from the acceptance criteria and the generator labels. This is what caught BUG-001: the sanctions check missed a name with a double space. A code-derived test would have expected "no alert".
3. **Flaky dates.** Faker dates and "today" make age and expiry boundaries change every day. **Solution:** a fixed reference date (2026-12-01) and a fixed seed, so the same command gives the same data on any machine.
4. **False positives in synthetic AML data.** Random normal transactions could accidentally look like structuring or rapid movement. **Solution:** normal activity is generated below every rule threshold, and TC-038 proves no normal transaction alerts.
5. **Jest was not taught in class (only Node's built-in test runner).** **Solution:** the brief names Jest, so the project uses it. The describe/it structure is the same; `expect`, `test.each` and `jest.fn` mocks were the new parts.
6. **Team members leaving (simulated in the Agile plan).** **Solution:** data-driven tests, tagged titles and GenAI-generated test skeletons let a 3-person team finish every Must requirement, with a one-week extension for Should items.

## 3. Critical analysis

**What worked well**
- GenAI was strongest at breadth: listing typologies, edge cases and questions a newcomer would not think of.
- Asking for scripts, not data, was the right call. The data is reproducible and reviewable, and the generator itself is evidence.
- Tagging test titles with TC and REQ ids turned the RTM from a spreadsheet chore into a build artifact.

**Where GenAI was weak or risky**
- It invents numbers with confidence (thresholds, SLAs). Every number needed a human decision.
- Its first drafts mixed facts and assumptions; the prompts had to ask for them to be separated.
- It is suggestive: it proposed extra reports, extra tools and "hire contractors". The course advice to say what it must **not** do in the prompt applied every time.
- A green test run is not proof of compliance. The residual risks in the closure report (fuzzy name matching, real NLP provider, staging performance, security) are real gaps.

**Outcome against the objectives**

| Objective | Outcome |
|---|---|
| Comprehensive requirements | 30 requirements in 8 categories, all traced |
| Synthetic KYC and AML data with Faker | Done, seeded and validated |
| Test cases from predefined scenarios | 21 scenarios, 69 test cases, 120 Jest tests |
| Test report mapped to the RTM, automated in JavaScript | Done: Markdown, HTML and CSV after each run, with a release gate |
| Execute with Jest | Done: run 1 found 2 defects, run 2 passed 120/120 |
| Epics, stories, estimation, sprints, conflict resolution, re-plan | Done in the Agile plan with charts |

**What I would do next:** connect the RTM gate to a pre-commit hook (as shown in the Dec 9 class), add fuzzy name matching tests, and run the assistant tests against a real NLP provider with the same contract.
