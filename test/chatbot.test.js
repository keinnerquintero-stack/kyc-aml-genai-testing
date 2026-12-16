'use strict';
const title = require('./helpers/title');
const { createAssistant, containsTippingOff, HELP_MENU } = require('../src/chatbot/assistant');
const { createInMemoryCrm } = require('../src/integration/coreBankingAdapter');

// Stub KYC service: the oracle is this fixed table, not the assistant.
const KYC = {
  'CUST-A': { status: 'VERIFIED', missingDocuments: [] },
  'CUST-B': { status: 'PENDING', missingDocuments: ['proof of address'] },
  'CUST-C': { status: 'REJECTED', missingDocuments: [] },
  'CUST-AML': { status: 'VERIFIED', missingDocuments: [], openAmlAlert: true },
};
const kycService = { getStatus: async (id) => KYC[id] };
const build = () => { const crm = createInMemoryCrm(); return { crm, bot: createAssistant({ kycService, crm }) }; };

describe('Support assistant: KYC answers', () => {
  test(title('TC-050', 'verified customer asking for KYC status is told "verified"', ['REQ-CHAT-01']), async () => {
    const r = await build().bot.handleMessage('What is my KYC status?', { customerId: 'CUST-A' });
    expect(r.reply).toBe('Your KYC verification status is: verified.');
  });
  test(title('TC-051', 'rejected customer is told the exact status "rejected"', ['REQ-CHAT-01']), async () => {
    const r = await build().bot.handleMessage('am i verified?', { customerId: 'CUST-C' });
    expect(r.reply).toContain('rejected');
  });
  test(title('TC-052', 'pending customer is told only the missing proof of address', ['REQ-CHAT-02']), async () => {
    const r = await build().bot.handleMessage('What documents do I still need?', { customerId: 'CUST-B' });
    expect(r.reply).toBe('To finish your verification we still need: proof of address.');
  });
  test(title('TC-058', 'greeting returns the help menu', ['REQ-CHAT-05']), async () => {
    const r = await build().bot.handleMessage('Hello', { customerId: 'CUST-A' });
    HELP_MENU.forEach((topic) => expect(r.reply).toContain(topic));
  });
  test(title('TC-060', 'Spanish status question is answered in Spanish', ['REQ-NLP-03', 'REQ-CHAT-01']), async () => {
    const r = await build().bot.handleMessage('¿Cuál es el estado de mi verificación?', { customerId: 'CUST-A' });
    expect(r.language).toBe('es');
    expect(r.reply).toBe('El estado de tu verificación es: verificado.');
  });
});

describe('Support assistant: hand-off to a human', () => {
  test(title('TC-053', 'asking for a human creates a CRM ticket in the human queue', ['REQ-CHAT-03', 'REQ-INT-02']), async () => {
    const { bot, crm } = build();
    const r = await bot.handleMessage('Let me speak to a real person', { customerId: 'CUST-A' });
    expect(r.escalated).toBe(true);
    expect(r.ticketId).toMatch(/^CRM-\d{5}$/);
    expect(crm.tickets[0]).toMatchObject({ customerId: 'CUST-A', reason: 'HUMAN_AGENT', queue: 'HUMAN_SUPPORT' });
  });
  test(title('TC-054', 'low-confidence message is escalated', ['REQ-CHAT-03']), async () => {
    const r = await build().bot.handleMessage('blorp zzz', { customerId: 'CUST-A' });
    expect(r.confidence).toBeLessThan(0.5);
    expect(r.escalated).toBe(true);
  });
  test(title('TC-055', 'fraud report is escalated', ['REQ-CHAT-03']), async () => {
    const r = await build().bot.handleMessage('There is an unauthorized charge, my card was stolen', { customerId: 'CUST-A' });
    expect(r.intent).toBe('REPORT_FRAUD');
    expect(r.escalated).toBe(true);
  });
  test(title('TC-059', 'CRM transcript never contains the unmasked card number', ['REQ-INT-02', 'REQ-NLP-04']), async () => {
    const { bot, crm } = build();
    await bot.handleMessage('Fraud! card 5500 0000 0000 0004 was used', { customerId: 'CUST-A' });
    expect(crm.tickets[0].transcript).not.toContain('5500 0000 0000 0004');
    expect(crm.tickets[0].transcript).toContain('0004');
  });
});

describe('Support assistant: no tipping-off', () => {
  test(title('TC-056', 'customer with an open AML alert gets neutral wording only', ['REQ-CHAT-04']), async () => {
    const r = await build().bot.handleMessage('Why is my transfer on hold?', { customerId: 'CUST-AML' });
    expect(r.reply).toContain('under standard review');
    expect(containsTippingOff(r.reply)).toBe(false);
  });
  test(title('TC-057', 'hold reply is identical with and without an AML alert', ['REQ-CHAT-04']), async () => {
    const { bot } = build();
    const withAlert = await bot.handleMessage('Why is my transfer on hold?', { customerId: 'CUST-AML' });
    const without = await bot.handleMessage('Why is my transfer on hold?', { customerId: 'CUST-A' });
    expect(withAlert.reply).toBe(without.reply);
  });
});

describe('Scalability: stateless replies', () => {
  test(title('TC-061', 'two assistant instances give the same reply for the same input', ['REQ-SCAL-02']), async () => {
    const a = await build().bot.handleMessage('What is my KYC status?', { customerId: 'CUST-B' });
    const b = await build().bot.handleMessage('What is my KYC status?', { customerId: 'CUST-B' });
    expect(a.reply).toBe(b.reply);
  });
});
