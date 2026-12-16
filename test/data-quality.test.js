'use strict';
const title = require('./helpers/title');
const fs = require('node:fs');
const path = require('node:path');

const read = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
const kyc = read('kyc-customers.json');
const aml = read('aml-transactions.json');

describe('Synthetic data governance', () => {
  test(title('TC-090', 'every KYC record is synthetic and uses an example.com e-mail', ['REQ-SEC-01']), () => {
    expect(kyc.customers.length).toBeGreaterThanOrEqual(100);
    expect(kyc.customers.filter((c) => c.isSynthetic !== true)).toEqual([]);
    expect(kyc.customers.filter((c) => !/@example\.(com|test)$/.test(c.email))).toEqual([]);
    expect(new Set(kyc.customers.map((c) => c.customerId)).size).toBe(kyc.customers.length);
  });
  test(title('TC-091', 'every AML transaction is synthetic and links to a KYC customer', ['REQ-SEC-01']), () => {
    const ids = new Set(kyc.customers.map((c) => c.customerId));
    expect(aml.transactions.filter((t) => !t.isSynthetic)).toEqual([]);
    expect(aml.transactions.filter((t) => !ids.has(t.customerId))).toEqual([]);
  });
  test(title('TC-092', 'the KYC dataset contains every required edge case and the AML dataset every typology', ['REQ-SEC-01', 'REQ-KYC-01']), () => {
    const scenarios = new Set(kyc.customers.map((c) => c.scenario));
    ['MINOR_17Y364D', 'EXACTLY_18', 'DOC_EXPIRED_YESTERDAY', 'DOC_EXPIRES_TODAY', 'MISSING_ADDRESS', 'PEP_MATCH', 'SANCTIONS_MATCH']
      .forEach((s) => expect(scenarios).toContain(s));
    const typologies = new Set(aml.transactions.map((t) => t.expectedTypology));
    ['LARGE_CASH', 'STRUCTURING', 'HIGH_RISK_COUNTRY', 'RAPID_MOVEMENT', 'SANCTIONED_COUNTERPARTY']
      .forEach((t) => expect(typologies).toContain(t));
  });
});
