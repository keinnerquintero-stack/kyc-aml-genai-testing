# 01. Requirements

**Project:** TechSpark Solutions - KYC/AML Banking Platform with AI Customer Support Assistant  
**Source:** Generated with GenAI prompts (see prompts/01-requirements-prompts.md), then reviewed and edited by the Test Manager.  
**Machine-readable version:** `requirements/requirements.json` (used by the RTM script).

Priorities use MoSCoW (Must, Should, Could). Numbers marked in the acceptance criteria are training values to be confirmed by the bank's compliance team.

| Category | Must | Should | Could | Total |
|---|---:|---:|---:|---:|
| Chatbot functionality | 4 | 1 | 0 | 5 |
| NLP capabilities | 3 | 2 | 0 | 5 |
| KYC | 5 | 1 | 0 | 6 |
| AML | 5 | 1 | 0 | 6 |
| Integration | 2 | 1 | 0 | 3 |
| Scalability | 0 | 1 | 1 | 2 |
| Performance | 0 | 2 | 0 | 2 |
| Security and compliance | 1 | 0 | 0 | 1 |
| **Total** | 20 | 9 | 1 | 30 |

## Chatbot functionality

| ID | Priority | Requirement | Acceptance criterion |
|---|---|---|---|
| REQ-CHAT-01 | Must | **Answer KYC status questions.** The support assistant answers 'what is my KYC status' questions with the customer's current status (PENDING, VERIFIED, REJECTED, EXPIRED). | Given an authenticated customer, when they ask about KYC status, then the reply states the exact status held by the KYC service. |
| REQ-CHAT-02 | Must | **Guide document upload.** The assistant lists the documents still needed to finish onboarding. | Given a PENDING customer missing a proof of address, when they ask what is missing, then the reply names proof of address and no other document. |
| REQ-CHAT-03 | Must | **Human hand-off.** The assistant escalates to a human agent when asked, when confidence is low, or for complaints and fraud reports. | Given a message with intent confidence below 0.5, or intent HUMAN_AGENT, COMPLAINT or REPORT_FRAUD, then the reply includes an escalation ticket and the conversation is routed to a human queue. |
| REQ-CHAT-04 | Must | **No tipping-off.** The assistant never reveals that an AML alert, investigation or SAR exists for the customer. | Given a customer with an open AML alert, when they ask why a transfer is held, then the reply uses the neutral 'under standard review' wording and contains none of: alert, suspicious, SAR, investigation, money laundering. |
| REQ-CHAT-05 | Should | **Greeting and help menu.** The assistant greets the customer and offers the main topics it can help with. | Given a greeting message, then the reply contains the help menu topics. |

## NLP capabilities

| ID | Priority | Requirement | Acceptance criterion |
|---|---|---|---|
| REQ-NLP-01 | Must | **Intent recognition.** Classify a free-text message into a supported intent with a confidence score between 0 and 1. | Each scenario utterance in the test catalogue is classified to its expected intent. |
| REQ-NLP-02 | Must | **Robust to case, punctuation and spacing.** Classification does not change with letter case, extra spaces or punctuation. | 'WHAT is my   KYC status??' and 'what is my kyc status' give the same intent. |
| REQ-NLP-03 | Should | **Spanish support.** Core intents are recognised in Spanish as well as English. | '¿Cuál es el estado de mi verificación?' is classified as KYC_STATUS with language 'es'. |
| REQ-NLP-04 | Must | **PII masking in transcripts.** Card numbers, IBANs, SSNs and e-mail addresses are masked before a message is logged or sent to an NLP provider. | Given a message with a 16-digit card number, then the stored transcript shows only the last 4 digits. |
| REQ-NLP-05 | Should | **Entity extraction.** Extract amounts, currencies and transaction references from messages. | 'Why is my 5,000 USD transfer TX-000123 on hold?' gives amount 5000, currency USD and reference TX-000123. |

## KYC

| ID | Priority | Requirement | Acceptance criterion |
|---|---|---|---|
| REQ-KYC-01 | Must | **Mandatory customer fields.** A KYC record needs full name, date of birth, nationality, residential address, ID document type, number and expiry date. | A record missing any mandatory field fails validation with an error naming the field. |
| REQ-KYC-02 | Must | **Age eligibility.** Customers must be 18 or older on the application date. | Age 17 years 364 days is rejected; exactly 18 is accepted. |
| REQ-KYC-03 | Must | **Document expiry.** Identity documents must not be expired on the application date. | A document that expired yesterday is rejected; one that expires today is accepted. |
| REQ-KYC-04 | Must | **Sanctions and PEP screening.** Every customer is screened against the sanctions list and the politically exposed persons (PEP) list. | A sanctions match blocks onboarding (REJECTED); a PEP match requires Enhanced Due Diligence. |
| REQ-KYC-05 | Must | **Customer risk rating.** Each customer gets a LOW, MEDIUM or HIGH risk rating from country risk, PEP status, occupation and expected activity. | A PEP from a high-risk country is rated HIGH; a salaried resident of a low-risk country with low expected activity is rated LOW. |
| REQ-KYC-06 | Should | **Periodic review dates.** Next review is due in 1 year for HIGH risk, 2 years for MEDIUM and 3 years for LOW. | A HIGH risk customer verified on 2026-01-15 is due for review on 2027-01-15. |

## AML

| ID | Priority | Requirement | Acceptance criterion |
|---|---|---|---|
| REQ-AML-01 | Must | **Large cash transaction threshold.** Cash transactions of 10,000 USD or more raise a CTR (currency transaction report) alert. | 9,999.99 raises no alert; 10,000.00 raises LARGE_CASH. |
| REQ-AML-02 | Must | **Structuring detection.** Three or more cash deposits between 8,000 and 9,999.99 USD by one customer within 7 days are flagged as structuring. | Three deposits of 9,500 within 5 days raise STRUCTURING; two do not. |
| REQ-AML-03 | Must | **High-risk jurisdiction transfers.** Wire transfers to or from a high-risk jurisdiction raise an alert. | A wire to a country on the high-risk list raises HIGH_RISK_COUNTRY. |
| REQ-AML-04 | Must | **Rapid movement of funds.** Funds received and sent out again within 48 hours for 90% or more of the incoming amount are flagged. | In 20,000 and out 19,000 within 24 hours raises RAPID_MOVEMENT. |
| REQ-AML-05 | Must | **Sanctioned counterparty.** Any transaction with a sanctioned counterparty is blocked. | A transfer to a sanctioned name raises SANCTIONED_COUNTERPARTY with action BLOCK. |
| REQ-AML-06 | Should | **Alert risk score and escalation.** Alerts get a 0-100 risk score; scores of 70 or more are escalated to a compliance analyst for a SAR decision. | A structuring alert (score 75) is ESCALATED; a single large cash alert (score 40) stays an ALERT; a sanctioned counterparty scores 100. |

## Integration

| ID | Priority | Requirement | Acceptance criterion |
|---|---|---|---|
| REQ-INT-01 | Must | **Core banking integration.** The platform reads customer and transaction data from the core banking system through a versioned REST adapter. | The adapter maps the core banking payload to the internal customer model, and returns a clear error when the core system is unavailable. |
| REQ-INT-02 | Must | **CRM ticket creation.** Human hand-offs create a CRM ticket carrying the masked transcript. | An escalation produces a ticket id and the stored transcript contains no unmasked card number. |
| REQ-INT-03 | Should | **Retries for upstream failures.** Calls to upstream systems retry up to 3 times on temporary failures, then fail gracefully. | Two failures then a success returns data; four failures return SERVICE_UNAVAILABLE. |

## Scalability

| ID | Priority | Requirement | Acceptance criterion |
|---|---|---|---|
| REQ-SCAL-01 | Should | **Batch screening.** The AML engine screens a batch of at least 10,000 transactions in one run. | A synthetic batch of 10,000 transactions is screened without error and every transaction gets a result. |
| REQ-SCAL-02 | Could | **Stateless conversation handling.** Chatbot replies depend only on the message and the supplied session context, so instances can scale horizontally. | The same message and context give the same reply on any instance. |

## Performance

| ID | Priority | Requirement | Acceptance criterion |
|---|---|---|---|
| REQ-PERF-01 | Should | **Chatbot response time.** The assistant's processing time is under 200 ms at the 95th percentile (excluding network). | p95 over 1,000 classified messages is under 200 ms in the test environment. |
| REQ-PERF-02 | Should | **Screening throughput.** The rule engine screens at least 5,000 transactions per second on a developer laptop. | 10,000 transactions are screened in under 2 seconds. |

## Security and compliance

| ID | Priority | Requirement | Acceptance criterion |
|---|---|---|---|
| REQ-SEC-01 | Must | **Synthetic data only in test.** Test environments use synthetic data only; no real customer data. | Every generated record carries isSynthetic=true and uses example.com or example.test e-mail domains. |
