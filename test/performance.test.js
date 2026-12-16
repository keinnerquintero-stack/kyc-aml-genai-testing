'use strict';
const title = require('./helpers/title');
const fs = require('node:fs');
const path = require('node:path');
const { screenTransactions } = require('../src/aml/amlRuleEngine');
const nlp = require('../src/chatbot/nlp');

// Build a 10,000-transaction batch from the synthetic dataset (10 copies with new IDs).
const { transactions } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'aml-transactions.json'), 'utf8'));
const batch = [];
for (let copy = 0; batch.length < 10000; copy += 1) {
  for (const t of transactions) {
    if (batch.length === 10000) break;
    batch.push({ ...t, transactionId: `${t.transactionId}-C${copy}`, customerId: `${t.customerId}-C${copy}` });
  }
}

describe('Scalability and performance (smoke level, developer laptop)', () => {
  test(title('TC-080', 'a batch of 10,000 transactions is screened and every one gets a result', ['REQ-SCAL-01']), () => {
    const results = screenTransactions(batch);
    expect(results).toHaveLength(10000);
    expect(results.every((r) => ['CLEAR', 'ALERT', 'ESCALATED', 'BLOCK'].includes(r.action))).toBe(true);
  });
  test(title('TC-081', '10,000 transactions are screened in under 2 seconds', ['REQ-PERF-02']), () => {
    const start = process.hrtime.bigint();
    screenTransactions(batch);
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`TC-081 screening time for 10,000 transactions: ${ms.toFixed(1)} ms`);
    expect(ms).toBeLessThan(2000);
  });
  test(title('TC-082', 'p95 message processing time over 1,000 messages is under 200 ms', ['REQ-PERF-01']), () => {
    const msgs = ['What is my KYC status?', 'Why is my 5,000 USD transfer TX-000123 on hold?', 'card 4111 1111 1111 1234 stolen', '¿Cuál es el estado de mi verificación?'];
    const times = [];
    for (let i = 0; i < 1000; i += 1) {
      const m = msgs[i % msgs.length];
      const s = process.hrtime.bigint();
      nlp.classifyIntent(m); nlp.extractEntities(m); nlp.maskPII(m);
      times.push(Number(process.hrtime.bigint() - s) / 1e6);
    }
    times.sort((a, b) => a - b);
    const p95 = times[Math.floor(times.length * 0.95)];
    console.log(`TC-082 p95 processing time: ${p95.toFixed(3)} ms`);
    expect(p95).toBeLessThan(200);
  });
});
