# Defect log

Found by the first Jest run (`reports/run-1-initial/`). Both tests were written from the acceptance criteria in `requirements/requirements.json`, not from the code, which is why they caught the gaps.

| ID | Severity | Test case | Requirement | Summary | Status |
|---|---|---|---|---|---|
| BUG-001 | Critical (compliance) | TC-033 | REQ-AML-05 (Must) | A sanctioned counterparty written with a double space ("red  lantern EXPORTS") is not matched, so the transfer is not blocked. The engine trims and lower-cases the name but does not collapse inner spaces. | Fixed in run 2 |
| BUG-002 | Minor | TC-042 | REQ-NLP-03 (Should) | "Quiero hablar con un agente" is classified correctly as HUMAN_AGENT but its language is detected as English. Language detection needs two Spanish hint words and only "quiero" is in the list. | Fixed in run 2 |

## BUG-001 details
- **Steps:** screen one ACH transaction with `counterpartyName: '  red  lantern EXPORTS '`.
- **Expected (REQ-AML-05):** typology SANCTIONED_COUNTERPARTY, action BLOCK.
- **Actual:** no typology, action CLEAR.
- **Root cause:** `src/aml/amlRuleEngine.js` compared `name.toLowerCase().trim()` against the list; the KYC screening used a full normaliser, the AML engine did not.
- **Fix:** both modules now use the same name normaliser (lower-case, strip punctuation, collapse spaces). Regression test: TC-033 and TC-009.

## BUG-002 details
- **Steps:** classify "Quiero hablar con un agente".
- **Expected (REQ-NLP-03):** intent HUMAN_AGENT, language es.
- **Actual:** intent HUMAN_AGENT, language en.
- **Fix:** Spanish hint list extended with common verbs and words (quiero, hablar, con, un, una, por, favor, ayuda) and a match on any Spanish intent keyword also counts as a hint. Regression test: TC-042.
