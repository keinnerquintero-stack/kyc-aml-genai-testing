# 05. Test cycle closure report

**Candidate:** training build 1.0.0 · **Recommendation:** GO for the tested scope, sign-off pending · **Prepared by:** Test Manager (draft from evidence with GenAI, Prompt 4.5, reviewed by hand)

## 1. Evidence

| Run | When | Command | Result | Evidence |
|---|---|---|---|---|
| Run 1 (initial) | Sprint 4 | `npm run test:report` | 118 passed, 2 failed, gate NO-GO | `reports/run-1-initial/` |
| Run 2 (after fixes) | Sprint 4 | `npm run test:report` | 120 passed, 0 failed, gate GO | `reports/rtm-report.md`, `reports/rtm-report.html`, `reports/jest-results.json`, `reports/console-output.txt` |

## 2. Metrics (run 2)

| Metric | Result |
|---|---:|
| Requirements | 30 |
| Requirements covered | 30 (100%) |
| Requirements covered and passing | 30 (100%) |
| Test scenarios | 21 |
| Test cases (TC ids) | 69 |
| Jest tests executed (data-driven rows included) | 120 |
| Passed / failed | 120 / 0 |
| Statement / branch coverage of `src/` | 98.2% / 90.8% |
| 10,000-transaction screening time | well under the 2 s target (printed by TC-081) |
| p95 assistant processing time | well under the 200 ms target (printed by TC-082) |

## 3. Defects

| ID | Severity | Requirement | Status |
|---|---|---|---|
| BUG-001 | Critical (compliance) | REQ-AML-05: sanctioned counterparty with extra spaces was not blocked | Fixed, re-tested (TC-033, TC-009) |
| BUG-002 | Minor | REQ-NLP-03: Spanish message detected as English | Fixed, re-tested (TC-042) |

Both defects were found because the tests were written from the acceptance criteria. If the tests had been generated from the code, both bugs would have been written into the expected results.

## 4. Exit criteria

| Gate | Outcome |
|---|---|
| Every requirement covered | Met (30/30) |
| Every Must requirement passing | Met (20/20) |
| No open Critical defect | Met |
| Residual risks accepted | Pending release owner |

## 5. Residual risks (not tested here)

1. Real sanctions and PEP feeds with fuzzy matching (aliases, transliteration). Exact matching after normalisation is not enough for production.
2. The real NLP/LLM provider: the deterministic classifier only proves the contract and the safety rules around it.
3. Performance on staging with agreed workload and SLAs; the results here are smoke-level on one laptop.
4. Security: authentication, authorisation and a penetration test.
5. Thresholds are training values and must be confirmed by compliance for each jurisdiction.

## 6. Recommendation and next actions

GO for the tested scope, subject to the release owner accepting the residual risks above.

1. Compliance: confirm thresholds and lists in `src/config/reference-data.js`.
2. Platform team: performance test on staging with agreed targets.
3. QA: add fuzzy-matching cases once the screening vendor is chosen.
4. Test Manager: add `npm run test:report` as a pre-commit hook or CI gate so a failing Must requirement blocks a merge.

Sign-off: _pending_ (release owner) · _pending_ (compliance)
