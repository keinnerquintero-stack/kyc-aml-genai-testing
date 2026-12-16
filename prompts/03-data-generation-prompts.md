# Prompt log 03: Synthetic KYC and AML data

The course advice: *ask for a script, not for data*, and seed Faker so every run is reproducible.

## Prompt 3.1: KYC customers

> Act as a Test Manager. Write a Node.js script (CommonJS) using @faker-js/faker that generates synthetic KYC customer records for a bank. Seed Faker with a value from FAKER_SEED (default 2026). Fields: customerId (CUST-00001), fullName, dateOfBirth, nationality (ISO code), email (example.com only), phone, address, occupation, employmentStatus, expectedMonthlyVolumeUsd, idDocument {type: PASSPORT|NATIONAL_ID|DRIVING_LICENCE, number, issueDate, expiryDate}, pepStatus, sanctionsHit, applicationDate, isSynthetic=true. Mix in labelled edge cases: minors, exactly 18, expired documents, documents expiring today, missing fields, PEP and sanctions matches. Validate the output with node:assert (unique IDs, example.com e-mails, every record synthetic) and write it to data/kyc-customers.json. Do not use real people or real document numbers.

**Edited:** the AI used `faker.date.birthdate()` with the current date, which makes the age boundary flaky. Changed to a fixed reference date (2026-12-01) so "exactly 18" stays exactly 18.

## Prompt 3.2: AML transactions

> Write a second seeded script that uses the KYC customers file to generate synthetic AML transactions: transactionId, customerId, timestamp, type (CASH_DEPOSIT, CASH_WITHDRAWAL, WIRE_IN, WIRE_OUT, CARD, ACH), amount, currency, counterpartyName, counterpartyCountry, channel. Most transactions are normal. Inject labelled suspicious patterns: large cash (>=10,000), structuring (3+ cash deposits 8,000-9,999.99 in 7 days), high-risk country wires, rapid movement (in and out within 48h), sanctioned counterparties. Add an `expectedTypology` label to each injected transaction so the label (not the engine) is the test oracle. Write data/aml-transactions.json and print a summary by typology.

**Edited:** the AI put the expected label on every transaction in a structuring group but also on a normal deposit nearby; fixed so only injected transactions carry labels.
