# 04. Test scenarios

Predefined scenarios in Given/When/Then form. Source: `test/scenarios/test-scenarios.js` (Prompt 4.1). Each scenario is implemented by the listed Jest test cases.

| Scenario | Type | Requirements | Given | When | Then | Test cases |
|---|---|---|---|---|---|---|
| **TS-01** Complete, eligible customer is verified | positive | REQ-KYC-01, REQ-KYC-02, REQ-KYC-03 | a customer aged 18+ with all mandatory fields and a valid document | KYC validation runs | status is VERIFIED | TC-001, TC-006, TC-008 |
| **TS-02** Incomplete application stays pending | negative | REQ-KYC-01 | a customer missing a mandatory field | KYC validation runs | status is PENDING and the missing field is named | TC-002, TC-003, TC-004 |
| **TS-03** Age and document boundaries | boundary | REQ-KYC-02, REQ-KYC-03 | a customer one day under 18, or with a document that expired yesterday | KYC validation runs | status is REJECTED with the matching reason | TC-005, TC-007 |
| **TS-04** Sanctions and PEP screening | security | REQ-KYC-04 | a customer whose name is on the sanctions or PEP list | screening runs | sanctions = REJECTED, PEP = EDD_REQUIRED | TC-009, TC-010 |
| **TS-05** Customer risk rating and review cycle | positive | REQ-KYC-05, REQ-KYC-06 | customers with different country, PEP and occupation risk | they are rated | rating and next review date follow the policy | TC-011, TC-012, TC-013, TC-014, TC-015, TC-016 |
| **TS-06** Synthetic KYC edge cases match their labels | boundary | REQ-KYC-01, REQ-KYC-02, REQ-KYC-03, REQ-KYC-04 | the labelled edge cases from the Faker KYC dataset | each is validated | status equals the expected label | TC-017 |
| **TS-07** Large cash threshold | boundary | REQ-AML-01 | cash transactions at 9,999.99 and 10,000 and a 15,000 card payment | screening runs | only cash >= 10,000 raises LARGE_CASH | TC-020, TC-021, TC-022 |
| **TS-08** Structuring detection | boundary | REQ-AML-02 | cash deposits inside and outside the 8,000-9,999.99 band and 7-day window | screening runs | only 3+ in-band deposits within 7 days raise STRUCTURING | TC-023, TC-024, TC-025, TC-026 |
| **TS-09** High-risk jurisdictions | positive | REQ-AML-03 | wires to a high-risk and a low-risk country | screening runs | only the high-risk wire alerts | TC-027, TC-028 |
| **TS-10** Rapid movement of funds | boundary | REQ-AML-04 | money in and out at different times and ratios | screening runs | only >= 90% out within 48h alerts | TC-029, TC-030, TC-031 |
| **TS-11** Sanctioned counterparties are blocked | security | REQ-AML-05 | a transfer to a sanctioned name (any letter case or spacing) | screening runs | action is BLOCK | TC-032, TC-033 |
| **TS-12** Alert scoring and escalation | positive | REQ-AML-06 | alerts of different typologies | they are scored | scores >= 70 are ESCALATED | TC-034, TC-035, TC-036 |
| **TS-13** Synthetic AML dataset detection | positive | REQ-AML-01, REQ-AML-02, REQ-AML-03, REQ-AML-04, REQ-AML-05 | the labelled Faker AML dataset | the full batch is screened | every injected typology is detected and no normal transaction alerts | TC-037, TC-038, TC-039 |
| **TS-14** Intent recognition | positive | REQ-NLP-01, REQ-NLP-02, REQ-NLP-03 | customer utterances in English and Spanish, with noise | they are classified | the expected intent is returned with confidence 0-1 | TC-040, TC-041, TC-042, TC-046, TC-047 |
| **TS-15** PII masking and entities | security | REQ-NLP-04, REQ-NLP-05 | messages with card numbers, IBANs, e-mails, amounts and references | they are processed | PII is masked and entities are extracted | TC-043, TC-044, TC-045 |
| **TS-16** Assistant answers KYC questions | positive | REQ-CHAT-01, REQ-CHAT-02, REQ-CHAT-05 | an authenticated customer | they ask about status or documents, or say hello | the reply is correct for their record | TC-050, TC-051, TC-052, TC-058, TC-060 |
| **TS-17** Hand-off to a human | positive | REQ-CHAT-03, REQ-INT-02 | a request for an agent, a fraud report or an unclear message | the assistant replies | a CRM ticket is created with a masked transcript | TC-053, TC-054, TC-055, TC-059 |
| **TS-18** No tipping-off | security | REQ-CHAT-04 | a customer with an open AML alert | they ask why a transfer is held | the reply is neutral and identical to a customer without an alert | TC-056, TC-057 |
| **TS-19** Core banking integration and retries | integration | REQ-INT-01, REQ-INT-03 | core banking responses, including temporary failures | the adapter is called | data is mapped, retried up to 3 times, then fails gracefully | TC-070, TC-071, TC-072, TC-073, TC-074, TC-075 |
| **TS-20** Scalability and performance | performance | REQ-SCAL-01, REQ-SCAL-02, REQ-PERF-01, REQ-PERF-02 | a 10,000 transaction batch and 1,000 chatbot messages | they are processed | all are processed within the targets | TC-061, TC-080, TC-081, TC-082 |
| **TS-21** Synthetic data only | security | REQ-SEC-01 | the generated KYC and AML datasets | they are inspected | every record is synthetic, uses example.com and links correctly | TC-090, TC-091, TC-092 |

Total: 21 scenarios, 69 test cases.
