'use strict';
/** Small hand-written fixtures for deterministic unit cases (oracle = requirements). */
const ref = require('../../src/config/reference-data');

const customer = (overrides = {}) => ({
  customerId: 'CUST-T0001',
  fullName: 'Laura Fixture',
  dateOfBirth: '1990-04-12',
  nationality: 'US',
  countryOfResidence: 'US',
  address: { street: '1 Test Street', city: 'Testville', postalCode: '10001', country: 'US' },
  occupation: 'Teacher',
  expectedMonthlyVolumeUsd: 3000,
  idDocument: { type: 'PASSPORT', number: 'X12345678', issueDate: '2020-01-01', expiryDate: '2030-01-01' },
  pepStatus: false,
  sanctionsHit: false,
  isSynthetic: true,
  ...overrides,
});

let n = 0;
const tx = (overrides = {}) => ({
  transactionId: `TX-T${String((n += 1)).padStart(5, '0')}`,
  customerId: 'CUST-T0001',
  timestamp: '2026-11-01T10:00:00.000Z',
  type: 'CARD',
  amount: 100,
  currency: 'USD',
  counterpartyName: 'Acme Groceries',
  counterpartyCountry: 'US',
  ...overrides,
});
const hoursAfter = (iso, h) => new Date(Date.parse(iso) + h * 3600 * 1000).toISOString();

module.exports = { customer, tx, hoursAfter, ref };
