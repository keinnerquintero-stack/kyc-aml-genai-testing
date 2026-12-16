'use strict';
/**
 * Lightweight NLP layer for the support assistant (REQ-NLP-01..05).
 * A keyword-weight classifier stands in for the production NLP/LLM provider so
 * the behaviour can be tested deterministically. The contract (intent,
 * confidence 0-1, language, entities) is what the real provider must honour.
 */

const INTENTS = {
  GREETING: { en: ['hello', 'hi', 'hey', 'good morning', 'good afternoon'], es: ['hola', 'buenos dias', 'buenas tardes'] },
  KYC_STATUS: { en: ['kyc status', 'verification status', 'am i verified', 'kyc', 'verified', 'verification', 'identity check'], es: ['estado de mi verificacion', 'verificacion', 'verificado', 'estado'] },
  DOCUMENTS_REQUIRED: { en: ['documents', 'document', 'what is missing', 'upload', 'proof of address', 'what do i need'], es: ['documentos', 'que me falta', 'subir'] },
  TRANSACTION_HOLD: { en: ['on hold', 'held', 'hold', 'blocked transfer', 'transfer pending', 'why is my transfer', 'delayed'], es: ['retenida', 'bloqueada', 'mi transferencia'] },
  HUMAN_AGENT: { en: ['human', 'agent', 'real person', 'speak to someone', 'representative'], es: ['agente', 'persona real', 'humano'] },
  COMPLAINT: { en: ['complaint', 'complain', 'terrible service', 'unacceptable', 'angry'], es: ['queja', 'reclamo'] },
  REPORT_FRAUD: { en: ['fraud', 'stolen', 'unauthorized', 'did not make this', 'scam', 'hacked'], es: ['fraude', 'robada', 'no autorizada', 'estafa'] },
};

const SPANISH_HINTS = ['hola', 'mi', 'el', 'la', 'de', 'que', 'por', 'cual', 'estado', 'quiero', 'hablar', 'con', 'un', 'una', 'favor', 'ayuda', 'transferencia', 'documentos', 'verificacion'];

function stripAccents(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** lower-case, remove accents and punctuation, collapse spaces (REQ-NLP-02) */
function normalise(text) {
  return stripAccents(String(text || '').toLowerCase())
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectLanguage(text) {
  if (/[¿¡ñáéíóú]/i.test(text)) return 'es';
  const norm = normalise(text);
  const words = norm.split(' ');
  let hits = words.filter((w) => SPANISH_HINTS.includes(w)).length;
  // A Spanish intent keyword also counts as evidence (fix for BUG-002).
  if (Object.values(INTENTS).some((kw) => kw.es.some((p) => ` ${norm} `.includes(` ${p} `)))) hits += 1;
  return hits >= 2 ? 'es' : 'en';
}

/** Returns { intent, confidence, language } (REQ-NLP-01, REQ-NLP-03) */
function classifyIntent(text) {
  const norm = ` ${normalise(text)} `;
  const language = detectLanguage(text);
  if (norm.trim() === '') return { intent: 'UNKNOWN', confidence: 0, language };
  const scores = Object.entries(INTENTS).map(([intent, kw]) => {
    const phrases = [...kw.en, ...kw.es];
    // Longer phrases are stronger evidence than single words.
    const score = phrases.reduce((s, p) => (norm.includes(` ${p} `) ? s + p.split(' ').length : s), 0);
    return { intent, score };
  }).sort((a, b) => b.score - a.score);
  const [best, second] = scores;
  if (best.score === 0) return { intent: 'UNKNOWN', confidence: 0.2, language };
  const margin = best.score - (second ? second.score : 0);
  const confidence = Math.min(0.99, 0.5 + 0.1 * best.score + 0.1 * margin);
  return { intent: best.intent, confidence: Number(confidence.toFixed(2)), language };
}

/** Extract amount, currency and transaction reference (REQ-NLP-05) */
function extractEntities(text) {
  const s = String(text || '');
  const entities = {};
  const ref = s.match(/\bTX-\d{6}\b/i);
  if (ref) entities.transactionRef = ref[0].toUpperCase();
  const moneyRe = /(?:([$€£])\s?)?(\d{1,3}(?:[,.]\d{3})+|\d+)(?:\.(\d{1,2}))?\s?(USD|EUR|GBP|COP|dollars|euros)?/gi;
  const money = [...s.replace(/\bTX-\d{6}\b/gi, ' ').matchAll(moneyRe)].find((m) => m[1] || m[4]);
  if (money) {
    entities.amount = Number(`${money[2].replace(/[,.]/g, '')}${money[3] ? `.${money[3]}` : ''}`);
    const cur = (money[4] || money[1]).toUpperCase();
    entities.currency = { $: 'USD', '€': 'EUR', '£': 'GBP', DOLLARS: 'USD', EUROS: 'EUR' }[cur] || cur;
  }
  return entities;
}

/** Mask PII before logging or sending text to an NLP provider (REQ-NLP-04) */
function maskPII(text) {
  return String(text || '')
    .replace(/\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g, (m) => `${'*'.repeat(m.length - 4)}${m.slice(-4)}`) // IBAN
    .replace(/\b\d(?:[ -]?\d){12,18}\b/g, (m) => { const d = m.replace(/\D/g, ''); return `****-****-****-${d.slice(-4)}`; }) // card
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '***-**-****') // SSN
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]');
}

module.exports = { normalise, detectLanguage, classifyIntent, extractEntities, maskPII, INTENTS };
