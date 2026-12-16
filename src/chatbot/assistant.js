'use strict';
/**
 * AI customer support assistant for the KYC/AML platform (REQ-CHAT-01..05,
 * REQ-INT-02, REQ-SCAL-02). Stateless: the reply depends only on the message,
 * the session and the injected services.
 */
const nlp = require('./nlp');

const NEUTRAL_HOLD_REPLY = {
  en: 'Your transaction is under standard review. Most reviews finish within 2 business days. We will notify you when it is complete.',
  es: 'Tu transacción está en revisión estándar. La mayoría de las revisiones terminan en 2 días hábiles. Te avisaremos cuando termine.',
};
// Words that must never reach the customer (REQ-CHAT-04, no tipping-off).
const FORBIDDEN_WORDS = ['alert', 'suspicious', 'sar', 'investigation', 'money laundering', 'aml', 'sanction'];
const HELP_MENU = ['KYC status', 'documents needed', 'transaction holds', 'report fraud', 'talk to an agent'];
const ESCALATE_INTENTS = ['HUMAN_AGENT', 'COMPLAINT', 'REPORT_FRAUD'];
const LOW_CONFIDENCE = 0.5;

const STATUS_TEXT = {
  en: { PENDING: 'pending', VERIFIED: 'verified', REJECTED: 'rejected', EXPIRED: 'expired', EDD_REQUIRED: 'pending additional review' },
  es: { PENDING: 'pendiente', VERIFIED: 'verificado', REJECTED: 'rechazado', EXPIRED: 'vencido', EDD_REQUIRED: 'pendiente de revisión adicional' },
};

function createAssistant({ kycService, crm }) {
  if (!kycService || !crm) throw new Error('kycService and crm are required');

  async function escalate(session, message, reason) {
    const ticket = await crm.createTicket({
      customerId: session.customerId,
      reason,
      transcript: nlp.maskPII(message),
    });
    return ticket.ticketId;
  }

  async function handleMessage(message, session = {}) {
    const { intent, confidence, language } = nlp.classifyIntent(message);
    const entities = nlp.extractEntities(message);
    const lang = language === 'es' ? 'es' : 'en';
    const result = { intent, confidence, language: lang, entities, escalated: false, ticketId: null, reply: '', transcript: nlp.maskPII(message) };

    if (ESCALATE_INTENTS.includes(intent) || confidence < LOW_CONFIDENCE) {
      result.escalated = true;
      result.ticketId = await escalate(session, message, confidence < LOW_CONFIDENCE ? 'LOW_CONFIDENCE' : intent);
      result.reply = lang === 'es'
        ? `Te estoy conectando con un agente. Tu número de caso es ${result.ticketId}.`
        : `I am connecting you with a support agent. Your case number is ${result.ticketId}.`;
      return result;
    }

    switch (intent) {
      case 'GREETING':
        result.reply = `Hello! I can help with: ${HELP_MENU.join(', ')}.`;
        break;
      case 'KYC_STATUS': {
        const kyc = await kycService.getStatus(session.customerId);
        result.reply = lang === 'es'
          ? `El estado de tu verificación es: ${STATUS_TEXT.es[kyc.status]}.`
          : `Your KYC verification status is: ${STATUS_TEXT.en[kyc.status]}.`;
        result.kycStatus = kyc.status;
        break;
      }
      case 'DOCUMENTS_REQUIRED': {
        const kyc = await kycService.getStatus(session.customerId);
        const missing = kyc.missingDocuments || [];
        result.reply = missing.length
          ? `To finish your verification we still need: ${missing.join(', ')}.`
          : 'We have all the documents we need. Thank you!';
        break;
      }
      case 'TRANSACTION_HOLD':
        // Same wording whether or not an AML alert exists: no tipping-off.
        result.reply = NEUTRAL_HOLD_REPLY[lang];
        break;
      default:
        result.reply = `I can help with: ${HELP_MENU.join(', ')}.`;
    }
    return result;
  }

  return { handleMessage };
}

function containsTippingOff(reply) {
  const r = ` ${nlp.normalise(reply)} `;
  return FORBIDDEN_WORDS.some((w) => r.includes(` ${w} `));
}

module.exports = { createAssistant, containsTippingOff, FORBIDDEN_WORDS, HELP_MENU, NEUTRAL_HOLD_REPLY, LOW_CONFIDENCE };
