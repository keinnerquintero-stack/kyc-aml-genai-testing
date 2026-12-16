# Prompt log 01: Requirements gathering

Tool: a GenAI coding assistant (Claude) used in plan-first mode, as the course recommends: each output was reviewed before anything was written to the repo. The prompts below can be re-run in VS Code Copilot Chat, ChatGPT or Amazon Q.

## Prompt 1.1: Close the domain knowledge gap

> Act as a senior business analyst for a retail bank. I am a Test Manager with no background in KYC (Know Your Customer) or AML (anti-money laundering). Explain the onboarding and monitoring lifecycle in plain language: what data is collected, what checks are run (identity, age, document expiry, sanctions, PEP), how customer risk is rated, which transaction patterns AML monitoring looks for (large cash, structuring, high-risk countries, rapid movement, sanctioned counterparties) and who acts on an alert. Separate facts from assumptions and list questions I should ask compliance.

**Kept:** the lifecycle, the list of typologies, the "tipping-off" rule (never tell a customer they are under investigation).
**Rejected:** country-specific legal thresholds it quoted without a source. Thresholds in this project are marked as *training values* to be confirmed by compliance.

## Prompt 1.2: Generate the requirement list

> Using the lifecycle above, write a requirement list for an AI customer support assistant on top of a KYC/AML banking platform. Cover: chatbot functionality, NLP capabilities, integration with existing systems (core banking, CRM), scalability, performance and security. For each requirement give an ID (REQ-<AREA>-NN), title, one-sentence description, MoSCoW priority and one measurable Given/When/Then acceptance criterion. Do not invent SLAs: mark any number you choose as an assumption. Output JSON.

**Review decisions:** every requirement had to be measurable with one Given/When/Then. Wording such as "use the best NLP model" or invented uptime SLAs is not testable and was not accepted; voice channels are out of scope.
**Promoted to Must:** REQ-CHAT-04 (no tipping-off), REQ-NLP-04 (PII masking) and REQ-SEC-01 (synthetic data only) are hard compliance rules, not "considerations".

## Prompt 1.3: Ambiguity review

> Review this requirement list (#requirements.json). Find ambiguities, contradictions, untestable wording and missing boundary values. Cite requirement IDs. Do not rewrite the file; return a list of questions.

**Result:** boundary questions such as "Is the 10,000 USD threshold inclusive?" (decision: yes, >= 10,000) and "Is a document that expires today valid?" (decision: yes). The decisions are written into the acceptance criteria. Thresholds are training values that a real compliance team must confirm.

## Review rule applied

Per the course guidance: *generate, then subtract*. A justification from the AI is not evidence; every requirement was kept only if it could be tested with a clear pass/fail oracle that does not depend on the implementation.
