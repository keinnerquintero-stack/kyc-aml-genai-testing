# Prompt log 01: Requirements gathering

Tool: a GenAI coding assistant inside VS Code (the course recommends this over browser chat). Each prompt was run in **Ask/Plan** mode first; nothing was written to the repo until the output was reviewed.

## Prompt 1.1: Close the domain knowledge gap

> Act as a senior business analyst for a retail bank. I am a Test Manager with no background in KYC (Know Your Customer) or AML (anti-money laundering). Explain the onboarding and monitoring lifecycle in plain language: what data is collected, what checks are run (identity, age, document expiry, sanctions, PEP), how customer risk is rated, which transaction patterns AML monitoring looks for (large cash, structuring, high-risk countries, rapid movement, sanctioned counterparties) and who acts on an alert. Separate facts from assumptions and list questions I should ask compliance.

**Kept:** the lifecycle, the list of typologies, the "tipping-off" rule (never tell a customer they are under investigation).
**Rejected:** country-specific legal thresholds it quoted without a source. Thresholds in this project are marked as *training values* to be confirmed by compliance.

## Prompt 1.2: Generate the requirement list

> Using the lifecycle above, write a requirement list for an AI customer support assistant on top of a KYC/AML banking platform. Cover: chatbot functionality, NLP capabilities, integration with existing systems (core banking, CRM), scalability, performance and security. For each requirement give an ID (REQ-<AREA>-NN), title, one-sentence description, MoSCoW priority and one measurable Given/When/Then acceptance criterion. Do not invent SLAs: mark any number you choose as an assumption. Output JSON.

**Kept:** 26 of 34 suggested requirements, rewritten to be measurable.
**Rejected or merged:** "use the best NLP model available" (not testable), "99.999% uptime" (invented SLA), voice channel support (out of scope), three duplicates.
**Added by hand:** REQ-CHAT-04 (no tipping-off), REQ-NLP-04 (PII masking), REQ-SEC-01 (synthetic data only). The AI listed them as "considerations", but they are hard compliance rules, so they became Must requirements.

## Prompt 1.3: Ambiguity review

> Review this requirement list (#requirements.json). Find ambiguities, contradictions, untestable wording and missing boundary values. Cite requirement IDs. Do not rewrite the file; return a list of questions.

**Result:** 11 questions, e.g. "Is the 10,000 USD threshold inclusive?" (answered: yes, >= 10,000), "Is a document that expires today valid?" (answered: yes). The answers were written into the acceptance criteria.

## Review rule applied

Per the course guidance: *generate, then subtract*. A justification from the AI is not evidence; every requirement was kept only if it could be tested with a clear pass/fail oracle that does not depend on the implementation.
