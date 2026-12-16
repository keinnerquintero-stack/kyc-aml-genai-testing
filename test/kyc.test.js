'use strict';
const title = require('./helpers/title');
const cases = require('./cases/kyc.cases');
const fs = require('node:fs');
const path = require('node:path');
const { validateCustomer, riskRating, nextReviewDate } = require('../src/kyc/kycValidator');

describe('KYC onboarding validation', () => {
  test.each(cases.status.map((c) => [title(c.id, c.title, c.reqs), c]))('%s', (_t, c) => {
    const result = validateCustomer(c.input, '2026-12-01');
    expect(result.status).toBe(c.expected.status);
    if (c.expected.reason) expect(result.reasons).toContain(c.expected.reason);
  });
});

describe('Customer risk rating', () => {
  test.each(cases.rating.map((c) => [title(c.id, c.title, c.reqs), c]))('%s', (_t, c) => {
    expect(riskRating(c.input)).toBe(c.expected);
  });
});

describe('Periodic review date', () => {
  test.each(cases.review.map((c) => [title(c.id, c.title, c.reqs), c]))('%s', (_t, c) => {
    expect(nextReviewDate(c.verifiedOn, c.rating)).toBe(c.expected);
  });
});

describe('Synthetic KYC dataset (Faker) edge cases', () => {
  const file = path.join(__dirname, '..', 'data', 'kyc-customers.json');
  const edges = JSON.parse(fs.readFileSync(file, 'utf8')).customers.filter((c) => c.expectedKycStatus);
  const reqs = ['REQ-KYC-01', 'REQ-KYC-02', 'REQ-KYC-03', 'REQ-KYC-04'];
  test.each(edges.map((c) => [title('TC-017', `labelled edge case ${c.scenario} gets ${c.expectedKycStatus}`, reqs), c]))('%s', (_t, c) => {
    const result = validateCustomer(c, '2026-12-01');
    expect(result.status).toBe(c.expectedKycStatus);
    if (c.expectedRiskRating) expect(result.riskRating).toBe(c.expectedRiskRating);
  });
});
