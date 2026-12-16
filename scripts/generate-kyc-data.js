'use strict';
/**
 * Generates synthetic KYC customer records with @faker-js/faker.
 * Prompt used: prompts/03-data-generation-prompts.md (Prompt 3.1)
 *
 *   node scripts/generate-kyc-data.js           -> data/kyc-customers.json
 *   FAKER_SEED=7 KYC_CUSTOMER_COUNT=500 node scripts/generate-kyc-data.js
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { faker } = require('@faker-js/faker');
const ref = require('../src/config/reference-data');

const SEED = Number(process.env.FAKER_SEED || 2026);
const COUNT = Number(process.env.KYC_CUSTOMER_COUNT || 200);
const OUT = path.join(__dirname, '..', 'data', 'kyc-customers.json');

faker.seed(SEED);
const today = new Date(`${ref.REFERENCE_DATE}T00:00:00Z`);

const iso = (d) => d.toISOString().slice(0, 10);
const addYears = (d, n) => { const x = new Date(d); x.setUTCFullYear(x.getUTCFullYear() + n); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; };

const LOW_RISK_COUNTRIES = ['US', 'CA', 'GB', 'DE', 'FR', 'ES', 'CO', 'MX', 'AU', 'JP'];
const DOC_TYPES = ['PASSPORT', 'NATIONAL_ID', 'DRIVING_LICENCE'];
const OCCUPATIONS = ['Software Engineer', 'Teacher', 'Nurse', 'Accountant', 'Student', 'Retail Manager', 'Electrician', 'Graphic Designer', 'Small Business Owner', 'Retired'];

let seq = 0;
function baseCustomer(overrides = {}) {
  seq += 1;
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const dob = faker.date.between({ from: addYears(today, -80), to: addYears(today, -19) });
  const issue = faker.date.between({ from: addYears(today, -9), to: addDays(today, -30) });
  const nationality = faker.helpers.weightedArrayElement([
    { weight: 85, value: faker.helpers.arrayElement(LOW_RISK_COUNTRIES) },
    { weight: 12, value: faker.helpers.arrayElement(ref.MEDIUM_RISK_COUNTRIES) },
    { weight: 3, value: faker.helpers.arrayElement(ref.HIGH_RISK_COUNTRIES) },
  ]);
  return {
    customerId: `CUST-${String(seq).padStart(5, '0')}`,
    fullName: `${firstName} ${lastName}`,
    dateOfBirth: iso(dob),
    nationality,
    countryOfResidence: nationality,
    email: faker.internet.email({ firstName, lastName, provider: 'example.com' }).toLowerCase(),
    phone: faker.phone.number({ style: 'international' }),
    address: {
      street: faker.location.streetAddress(),
      city: faker.location.city(),
      postalCode: faker.location.zipCode(),
      country: nationality,
    },
    occupation: faker.helpers.arrayElement(OCCUPATIONS),
    employmentStatus: faker.helpers.arrayElement(['EMPLOYED', 'SELF_EMPLOYED', 'STUDENT', 'RETIRED']),
    expectedMonthlyVolumeUsd: faker.number.int({ min: 500, max: 15000 }),
    idDocument: {
      type: faker.helpers.arrayElement(DOC_TYPES),
      number: faker.string.alphanumeric({ length: 9, casing: 'upper' }),
      issueDate: iso(issue),
      expiryDate: iso(addYears(issue, 10)),
    },
    pepStatus: false,
    sanctionsHit: false,
    applicationDate: ref.REFERENCE_DATE,
    scenario: 'NORMAL',
    isSynthetic: true,
    ...overrides,
  };
}

// Make sure normal customers have a valid, unexpired document.
function normal() {
  const c = baseCustomer();
  if (c.idDocument.expiryDate < ref.REFERENCE_DATE) c.idDocument.expiryDate = iso(addYears(today, 2));
  return c;
}

// Labelled edge cases. The label (scenario + expectedKycStatus) is the test oracle.
function edgeCases() {
  const list = [];
  const minor = baseCustomer({ scenario: 'MINOR_17Y364D', expectedKycStatus: 'REJECTED' });
  minor.dateOfBirth = iso(addDays(addYears(today, -18), 1));
  list.push(minor);

  const exactly18 = baseCustomer({ scenario: 'EXACTLY_18', expectedKycStatus: 'VERIFIED' });
  exactly18.dateOfBirth = iso(addYears(today, -18));
  exactly18.idDocument.expiryDate = iso(addYears(today, 5));
  exactly18.nationality = exactly18.countryOfResidence = exactly18.address.country = 'US';
  list.push(exactly18);

  const expired = baseCustomer({ scenario: 'DOC_EXPIRED_YESTERDAY', expectedKycStatus: 'REJECTED' });
  expired.idDocument.expiryDate = iso(addDays(today, -1));
  list.push(expired);

  const expiresToday = baseCustomer({ scenario: 'DOC_EXPIRES_TODAY', expectedKycStatus: 'VERIFIED' });
  expiresToday.idDocument.expiryDate = ref.REFERENCE_DATE;
  expiresToday.nationality = expiresToday.countryOfResidence = expiresToday.address.country = 'CA';
  list.push(expiresToday);

  const missing = baseCustomer({ scenario: 'MISSING_ADDRESS', expectedKycStatus: 'PENDING' });
  delete missing.address;
  list.push(missing);

  const missingDoc = baseCustomer({ scenario: 'MISSING_ID_NUMBER', expectedKycStatus: 'PENDING' });
  missingDoc.idDocument.number = '';
  list.push(missingDoc);

  const pep = baseCustomer({ scenario: 'PEP_MATCH', fullName: faker.helpers.arrayElement(ref.PEP_LIST), pepStatus: true, expectedKycStatus: 'EDD_REQUIRED' });
  pep.idDocument.expiryDate = iso(addYears(today, 3));
  list.push(pep);

  const sanctioned = baseCustomer({ scenario: 'SANCTIONS_MATCH', fullName: faker.helpers.arrayElement(ref.SANCTIONS_LIST.filter((n) => !/Ltd|FZE|Exports/.test(n))), sanctionsHit: true, expectedKycStatus: 'REJECTED' });
  sanctioned.idDocument.expiryDate = iso(addYears(today, 3));
  list.push(sanctioned);

  const highRisk = baseCustomer({ scenario: 'HIGH_RISK_COUNTRY_PEP', fullName: ref.PEP_LIST[0], pepStatus: true, nationality: 'IR', countryOfResidence: 'IR', expectedRiskRating: 'HIGH', expectedKycStatus: 'EDD_REQUIRED' });
  highRisk.address.country = 'IR';
  highRisk.idDocument.expiryDate = iso(addYears(today, 4));
  list.push(highRisk);
  return list;
}

const customers = [];
const edges = edgeCases();
for (let i = 0; i < COUNT - edges.length; i += 1) customers.push(normal());
customers.push(...edges);

// Validation of the generated data (data quality gate, not the system tests).
assert.equal(customers.length, COUNT, 'record count');
assert.equal(new Set(customers.map((c) => c.customerId)).size, COUNT, 'customer IDs must be unique');
assert.ok(customers.every((c) => c.isSynthetic === true), 'every record must be synthetic');
assert.ok(customers.every((c) => /@example\.com$/.test(c.email)), 'only example.com e-mails');
assert.ok(edges.every((c) => customers.includes(c)), 'edge cases included');

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ seed: SEED, referenceDate: ref.REFERENCE_DATE, generatedBy: 'scripts/generate-kyc-data.js', count: customers.length, customers }, null, 2));

const byScenario = customers.reduce((acc, c) => ({ ...acc, [c.scenario]: (acc[c.scenario] || 0) + 1 }), {});
console.log(`KYC synthetic data: ${customers.length} customers (seed ${SEED}) -> ${path.relative(process.cwd(), OUT)}`);
console.table(byScenario);
console.log('Data validation passed: unique IDs, example.com e-mails, all records synthetic.');
