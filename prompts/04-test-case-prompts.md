# Prompt log 04: Test scenarios, test cases and Jest

## Prompt 4.1: Test scenarios from requirements

> From requirements.json, write predefined test scenarios as a JavaScript array. Each scenario has: id (TS-xx), title, requirement IDs, type (positive, negative, boundary, security, performance, integration) and Given/When/Then. Cover every Must requirement with at least one positive and one negative or boundary scenario. Derive expected results from the requirements, not from any existing implementation.

## Prompt 4.2: Test cases as data

> Turn each scenario into one or more concrete test cases (TC-xxx) with input data and the expected result, as JavaScript objects in test/cases/*.cases.js, so that Jest's test.each can run them. Keep the TC id and the requirement IDs in each case so an RTM report can be built from the Jest results.

## Prompt 4.3: Jest tests

> Write Jest tests that load the case files and run them with test.each. The test title must start with "[TC-xxx]" and include "{REQ-...}" tags. Do not change expected results to match the code. If a case fails, leave it failing and report it.

## Prompt 4.4: RTM report

> Write scripts/generate-rtm-report.js. Read requirements/requirements.json and the Jest JSON output (reports/jest-results.json). Parse the TC id and REQ ids from each test title. Build the Requirements Traceability Matrix: for each requirement list linked test cases, pass/fail counts and coverage status (COVERED-PASS, COVERED-FAIL, NOT COVERED). Write reports/rtm-report.md, reports/rtm-report.html and reports/rtm.csv, and print a summary. Exit with code 1 if any Must requirement is not covered or failing.

## Prompt 4.5: Test closure

> Using reports/rtm-report.md and the Jest summary, draft a test closure report: planned vs executed, pass rate, coverage per category, defects, residual risks and a go/no-go recommendation. Do not invent metrics or sign-off.

**Audit note:** the first AI draft of the AML tests asserted the engine's output against itself (the Oracle problem from class). Rewritten so the oracle is the `expectedTypology` label written by the data generator and the thresholds in requirements.json.
