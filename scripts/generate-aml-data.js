'use strict';
/**
 * Generates synthetic AML transactions with @faker-js/faker, linked to the
 * synthetic KYC customers. Suspicious patterns are injected and labelled with
 * `expectedTypology`, which is the test oracle (not the rule engine).
 * Prompt used: prompts/03-data-generation-prompts.md (Prompt 3.2)
 *
 *   node scripts/generate-aml-data.js   -> data/aml-transactions.json
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { faker } = require('@faker-js/faker');
const ref = require('../src/config/reference-data');

const SEED = Number(process.env.FAKER_SEED || 2026) + 1;
const COUNT = Number(process.env.AML_TRANSACTION_COUNT || 1000);
const KYC_FILE = path.join(__dirname, '..', 'data', 'kyc-customers.json');
const OUT = path.join(__dirname, '..', 'data', 'aml-transactions.json');

if (!fs.existsSync(KYC_FILE)) {
  console.error('Run "npm run data:kyc" first: data/kyc-customers.json is missing.');
  process.exit(1);
}
faker.seed(SEED);
const customers = JSON.parse(fs.readFileSync(KYC_FILE, 'utf8')).customers.filter((c) => c.scenario === 'NORMAL');
const windowStart = new Date(`${ref.REFERENCE_DATE}T00:00:00Z`);
windowStart.setUTCDate(windowStart.getUTCDate() - 90);
const windowEnd = new Date(`${ref.REFERENCE_DATE}T00:00:00Z`);
const SAFE_COUNTRIES = ['US', 'CA', 'GB', 'DE', 'FR', 'ES', 'CO', 'MX'];

let seq = 0;
const nextId = () => `TX-${String((seq += 1)).padStart(6, '0')}`;
const addHours = (d, h) => new Date(new Date(d).getTime() + h * 3600 * 1000);

function tx(customer, overrides = {}) {
  const type = overrides.type || faker.helpers.weightedArrayElement([
    { weight: 40, value: 'CARD' }, { weight: 20, value: 'ACH' }, { weight: 15, value: 'CASH_DEPOSIT' },
    { weight: 10, value: 'CASH_WITHDRAWAL' }, { weight: 8, value: 'WIRE_OUT' }, { weight: 7, value: 'WIRE_IN' },
  ]);
  // Normal amounts stay below every rule threshold so they cannot trigger an alert by chance.
  const max = type.startsWith('CASH') ? 4999 : 3000;
  return {
    transactionId: nextId(),
    customerId: customer.customerId,
    timestamp: faker.date.between({ from: windowStart, to: windowEnd }).toISOString(),
    type,
    amount: Number(faker.finance.amount({ min: 5, max, dec: 2 })),
    currency: 'USD',
    counterpartyName: type === 'CARD' ? faker.company.name() : faker.person.fullName(),
    counterpartyCountry: faker.helpers.arrayElement(SAFE_COUNTRIES),
    counterpartyAccount: faker.finance.iban({ formatted: false, countryCode: 'DE' }),
    channel: faker.helpers.arrayElement(['MOBILE', 'WEB', 'BRANCH', 'ATM']),
    expectedTypology: 'NONE',
    isSynthetic: true,
    ...overrides,
  };
}

const injected = [];
// 1. Large cash (REQ-AML-01), including the exact boundary.
const lc = faker.helpers.arrayElements(customers, 5);
lc.forEach((c, i) => injected.push(tx(c, { type: 'CASH_DEPOSIT', amount: i === 0 ? 10000 : Number(faker.finance.amount({ min: 10001, max: 48000, dec: 2 })), expectedTypology: 'LARGE_CASH' })));
// Boundary control just below the threshold: must NOT alert.
injected.push(tx(lc[0], { type: 'CASH_DEPOSIT', amount: 9999.99, timestamp: addHours(windowStart, 24 * 60).toISOString(), expectedTypology: 'NONE', scenario: 'BELOW_LARGE_CASH' }));

// 2. Structuring (REQ-AML-02): 3 deposits of 8,000-9,999.99 within 7 days.
faker.helpers.arrayElements(customers.filter((c) => !lc.includes(c)), 3).forEach((c) => {
  const start = faker.date.between({ from: windowStart, to: addHours(windowEnd, -24 * 10) });
  for (let k = 0; k < 3; k += 1) {
    injected.push(tx(c, { type: 'CASH_DEPOSIT', amount: Number(faker.finance.amount({ min: 8000, max: 9999.99, dec: 2 })), timestamp: addHours(start, k * 40).toISOString(), expectedTypology: 'STRUCTURING' }));
  }
});

// 3. High-risk jurisdiction wires (REQ-AML-03).
faker.helpers.arrayElements(customers, 6).forEach((c) => injected.push(tx(c, {
  type: faker.helpers.arrayElement(['WIRE_OUT', 'WIRE_IN']), counterpartyCountry: faker.helpers.arrayElement(ref.HIGH_RISK_COUNTRIES), expectedTypology: 'HIGH_RISK_COUNTRY',
})));

// 4. Rapid movement (REQ-AML-04): wire in, then >= 90% wired out within 48h.
faker.helpers.arrayElements(customers, 3).forEach((c) => {
  const inAmount = Number(faker.finance.amount({ min: 6000, max: 9000, dec: 0 }));
  const t0 = faker.date.between({ from: windowStart, to: addHours(windowEnd, -24 * 5) });
  injected.push(tx(c, { type: 'WIRE_IN', amount: inAmount, timestamp: t0.toISOString(), expectedTypology: 'RAPID_MOVEMENT' }));
  injected.push(tx(c, { type: 'WIRE_OUT', amount: Math.round(inAmount * 0.95), timestamp: addHours(t0, faker.number.int({ min: 2, max: 30 })).toISOString(), expectedTypology: 'RAPID_MOVEMENT' }));
});

// 5. Sanctioned counterparty (REQ-AML-05).
faker.helpers.arrayElements(customers, 4).forEach((c) => injected.push(tx(c, {
  type: 'WIRE_OUT', counterpartyName: faker.helpers.arrayElement(ref.SANCTIONS_LIST), expectedTypology: 'SANCTIONED_COUNTERPARTY',
})));

// Fill the rest with normal activity. Normal cash is kept under 4,999 so it can never be structuring.
const transactions = [...injected];
while (transactions.length < COUNT) transactions.push(tx(faker.helpers.arrayElement(customers)));
transactions.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

// Data quality gate.
assert.equal(transactions.length, COUNT, 'transaction count');
assert.equal(new Set(transactions.map((t) => t.transactionId)).size, COUNT, 'unique transaction IDs');
const customerIds = new Set(customers.map((c) => c.customerId));
assert.ok(transactions.every((t) => customerIds.has(t.customerId)), 'every transaction links to a KYC customer');
assert.ok(transactions.every((t) => t.amount > 0), 'positive amounts');
assert.ok(transactions.every((t) => t.isSynthetic), 'all synthetic');

fs.writeFileSync(OUT, JSON.stringify({ seed: SEED, referenceDate: ref.REFERENCE_DATE, generatedBy: 'scripts/generate-aml-data.js', count: transactions.length, transactions }, null, 2));
const summary = transactions.reduce((acc, t) => ({ ...acc, [t.expectedTypology]: (acc[t.expectedTypology] || 0) + 1 }), {});
console.log(`AML synthetic data: ${transactions.length} transactions for ${customerIds.size} customers (seed ${SEED}) -> ${path.relative(process.cwd(), OUT)}`);
console.table(summary);
console.log('Data validation passed: unique IDs, valid customer links, positive amounts, all synthetic.');
