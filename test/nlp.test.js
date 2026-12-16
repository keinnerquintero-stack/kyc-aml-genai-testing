'use strict';
const title = require('./helpers/title');
const nlp = require('../src/chatbot/nlp');

const UTTERANCES = [
  ['What is my KYC status?', 'KYC_STATUS'],
  ['Am I verified yet?', 'KYC_STATUS'],
  ['What documents do I still need to upload?', 'DOCUMENTS_REQUIRED'],
  ['Why is my transfer on hold?', 'TRANSACTION_HOLD'],
  ['I want to speak to a real person', 'HUMAN_AGENT'],
  ['I want to file a complaint, this is unacceptable', 'COMPLAINT'],
  ['There is an unauthorized payment, I think it is fraud', 'REPORT_FRAUD'],
  ['Hello', 'GREETING'],
];

describe('Intent recognition', () => {
  test.each(UTTERANCES.map(([u, i]) => [title('TC-040', `"${u}" is classified as ${i}`, ['REQ-NLP-01']), u, i]))('%s', (_t, u, i) => {
    expect(nlp.classifyIntent(u).intent).toBe(i);
  });

  const variants = ['what is my kyc status', 'WHAT is my   KYC status??', '  What is my KYC status!!! ', 'what, is my kyc... status'];
  test.each(variants.map((v) => [title('TC-041', `case/spacing/punctuation variant "${v.trim()}" keeps the intent`, ['REQ-NLP-02']), v]))('%s', (_t, v) => {
    expect(nlp.classifyIntent(v).intent).toBe(nlp.classifyIntent('what is my kyc status').intent);
  });

  const spanish = [
    ['¿Cuál es el estado de mi verificación?', 'KYC_STATUS'],
    ['¿Por qué está retenida mi transferencia?', 'TRANSACTION_HOLD'],
    ['Quiero hablar con un agente', 'HUMAN_AGENT'],
  ];
  test.each(spanish.map(([u, i]) => [title('TC-042', `Spanish "${u}" is ${i} with language es`, ['REQ-NLP-03']), u, i]))('%s', (_t, u, i) => {
    expect(nlp.classifyIntent(u)).toMatchObject({ intent: i, language: 'es' });
  });

  test(title('TC-046', 'gibberish is UNKNOWN with confidence below 0.5', ['REQ-NLP-01']), () => {
    const r = nlp.classifyIntent('asdf qwer zxcv');
    expect(r.intent).toBe('UNKNOWN');
    expect(r.confidence).toBeLessThan(0.5);
  });

  test(title('TC-047', 'confidence is always between 0 and 1', ['REQ-NLP-01']), () => {
    for (const [u] of [...UTTERANCES, ['', ''], ['kyc kyc kyc verification verified status', '']]) {
      const { confidence } = nlp.classifyIntent(u);
      expect(confidence).toBeGreaterThanOrEqual(0);
      expect(confidence).toBeLessThanOrEqual(1);
    }
  });
});

describe('PII masking and entity extraction', () => {
  test(title('TC-043', 'a 16-digit card number keeps only the last 4 digits', ['REQ-NLP-04']), () => {
    const masked = nlp.maskPII('My card 4111 1111 1111 1234 was charged twice');
    expect(masked).toContain('****-****-****-1234');
    expect(masked).not.toMatch(/4111/);
  });
  test(title('TC-044', 'IBAN, e-mail and SSN are masked', ['REQ-NLP-04']), () => {
    const masked = nlp.maskPII('IBAN DE89370400440532013000, mail ana.lopez@example.com, SSN 123-45-6789');
    expect(masked).not.toContain('DE89370400440532013000');
    expect(masked).toContain('3000');
    expect(masked).not.toContain('ana.lopez@example.com');
    expect(masked).not.toContain('123-45-6789');
  });
  const entityCases = [
    ['Why is my 5,000 USD transfer TX-000123 on hold?', { amount: 5000, currency: 'USD', transactionRef: 'TX-000123' }],
    ['I sent $250.50 yesterday', { amount: 250.5, currency: 'USD' }],
    ['Refund €1.200 please', { amount: 1200, currency: 'EUR' }],
  ];
  test.each(entityCases.map(([m, e]) => [title('TC-045', `entities are extracted from "${m}"`, ['REQ-NLP-05']), m, e]))('%s', (_t, m, e) => {
    expect(nlp.extractEntities(m)).toEqual(e);
  });
});
