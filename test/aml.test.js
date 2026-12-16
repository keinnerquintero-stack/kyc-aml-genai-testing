'use strict';
const title = require('./helpers/title');
const cases = require('./cases/aml.cases');
const fs = require('node:fs');
const path = require('node:path');
const { screenTransactions } = require('../src/aml/amlRuleEngine');
const { tx, hoursAfter } = require('./helpers/factories');

describe('AML transaction monitoring rules', () => {
  test.each(cases.map((c) => [title(c.id, c.title, c.reqs), c]))('%s', (_t, c) => {
    const results = screenTransactions(c.batch);
    expect(results.map((r) => r.typologies.sort())).toEqual(c.expected);
    if (c.action) expect(results[0].action).toBe(c.action);
  });
});

describe('AML alert scoring and escalation', () => {
  const T0 = '2026-11-02T09:00:00.000Z';
  test(title('TC-034', 'structuring alert scores >= 70 and is ESCALATED', ['REQ-AML-06']), () => {
    const batch = [0, 30, 60].map((h) => tx({ type: 'CASH_DEPOSIT', amount: 9500, timestamp: hoursAfter(T0, h) }));
    const r = screenTransactions(batch)[0];
    expect(r.score).toBeGreaterThanOrEqual(70);
    expect(r.action).toBe('ESCALATED');
  });
  test(title('TC-035', 'single large cash alert scores below 70 and stays an ALERT', ['REQ-AML-06']), () => {
    const r = screenTransactions([tx({ type: 'CASH_DEPOSIT', amount: 12000 })])[0];
    expect(r.score).toBeLessThan(70);
    expect(r.action).toBe('ALERT');
  });
  test(title('TC-036', 'sanctioned counterparty scores 100', ['REQ-AML-06']), () => {
    const r = screenTransactions([tx({ type: 'WIRE_OUT', counterpartyName: 'Northwind Trading FZE' })])[0];
    expect(r.score).toBe(100);
  });
});

describe('Synthetic AML dataset (Faker): detection against labels', () => {
  const file = path.join(__dirname, '..', 'data', 'aml-transactions.json');
  const { transactions } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const results = screenTransactions(transactions);
  const byId = new Map(results.map((r) => [r.transactionId, r]));
  const reqs = ['REQ-AML-01', 'REQ-AML-02', 'REQ-AML-03', 'REQ-AML-04', 'REQ-AML-05'];
  const labelled = transactions.filter((t) => t.expectedTypology !== 'NONE');

  test.each(labelled.map((t) => [title('TC-037', `${t.transactionId} labelled ${t.expectedTypology} is detected`, reqs), t]))('%s', (_t, t) => {
    expect(byId.get(t.transactionId).typologies).toContain(t.expectedTypology);
  });
  test(title('TC-038', 'no transaction labelled NONE raises an alert (no false positives)', reqs), () => {
    const falsePositives = transactions.filter((t) => t.expectedTypology === 'NONE' && byId.get(t.transactionId).typologies.length);
    expect(falsePositives.map((t) => t.transactionId)).toEqual([]);
  });
  test(title('TC-039', 'invalid batch input is rejected with a TypeError', ['REQ-AML-01']), () => {
    expect(() => screenTransactions(null)).toThrow(TypeError);
  });
});
