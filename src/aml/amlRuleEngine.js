'use strict';
/**
 * AML transaction monitoring rules (REQ-AML-01..06, REQ-SCAL-01, REQ-PERF-02).
 */
const ref = require('../config/reference-data');
const normaliseName = require('../shared/normaliseName');

const T = ref.THRESHOLDS;
const SCORES = { LARGE_CASH: 40, STRUCTURING: 75, HIGH_RISK_COUNTRY: 60, RAPID_MOVEMENT: 70, SANCTIONED_COUNTERPARTY: 100 };
const HOUR = 3600 * 1000;
const sanctioned = new Set(ref.SANCTIONS_LIST.map(normaliseName));

const isCash = (t) => t.type === 'CASH_DEPOSIT' || t.type === 'CASH_WITHDRAWAL';
const isWire = (t) => t.type === 'WIRE_IN' || t.type === 'WIRE_OUT';

function singleTransactionRules(t) {
  const hits = [];
  if (isCash(t) && t.amount >= T.largeCashUsd) hits.push('LARGE_CASH');
  if (isWire(t) && ref.HIGH_RISK_COUNTRIES.includes(t.counterpartyCountry)) hits.push('HIGH_RISK_COUNTRY');
  if (sanctioned.has(normaliseName(t.counterpartyName))) hits.push('SANCTIONED_COUNTERPARTY');
  return hits;
}

function groupByCustomer(transactions) {
  const map = new Map();
  for (const t of transactions) {
    if (!map.has(t.customerId)) map.set(t.customerId, []);
    map.get(t.customerId).push(t);
  }
  for (const list of map.values()) list.sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  return map;
}

function structuringHits(list) {
  const hits = new Set();
  const band = list.filter((t) => t.type === 'CASH_DEPOSIT' && t.amount >= T.structuringMinUsd && t.amount <= T.structuringMaxUsd);
  const windowMs = T.structuringWindowDays * 24 * HOUR;
  let start = 0;
  for (let end = 0; end < band.length; end += 1) {
    while (Date.parse(band[end].timestamp) - Date.parse(band[start].timestamp) > windowMs) start += 1;
    if (end - start + 1 >= T.structuringCount) for (let k = start; k <= end; k += 1) hits.add(band[k].transactionId);
  }
  return hits;
}

function rapidMovementHits(list) {
  const hits = new Set();
  const windowMs = T.rapidMovementWindowHours * HOUR;
  list.forEach((tin, i) => {
    if (tin.type !== 'WIRE_IN' || tin.amount < T.rapidMovementMinUsd) return;
    const t0 = Date.parse(tin.timestamp);
    const outs = [];
    let outTotal = 0;
    for (let j = i + 1; j < list.length && Date.parse(list[j].timestamp) - t0 <= windowMs; j += 1) {
      if (list[j].type === 'WIRE_OUT') { outs.push(list[j]); outTotal += list[j].amount; }
    }
    if (outTotal >= tin.amount * T.rapidMovementRatio) {
      hits.add(tin.transactionId);
      outs.forEach((o) => hits.add(o.transactionId));
    }
  });
  return hits;
}

function scoreFor(typologies) {
  if (!typologies.length) return 0;
  const max = Math.max(...typologies.map((t) => SCORES[t]));
  return Math.min(100, max + 10 * (typologies.length - 1));
}

function actionFor(typologies, score) {
  if (typologies.includes('SANCTIONED_COUNTERPARTY')) return 'BLOCK';
  if (score >= T.escalationScore) return 'ESCALATED';
  if (score > 0) return 'ALERT';
  return 'CLEAR';
}

/** Screens a batch. Returns one result per transaction, in input order. */
function screenTransactions(transactions) {
  if (!Array.isArray(transactions)) throw new TypeError('transactions must be an array');
  const structuring = new Set();
  const rapid = new Set();
  for (const list of groupByCustomer(transactions).values()) {
    structuringHits(list).forEach((id) => structuring.add(id));
    rapidMovementHits(list).forEach((id) => rapid.add(id));
  }
  return transactions.map((t) => {
    const typologies = singleTransactionRules(t);
    if (structuring.has(t.transactionId)) typologies.push('STRUCTURING');
    if (rapid.has(t.transactionId)) typologies.push('RAPID_MOVEMENT');
    const score = scoreFor(typologies);
    return { transactionId: t.transactionId, customerId: t.customerId, typologies, score, action: actionFor(typologies, score) };
  });
}

module.exports = { screenTransactions, singleTransactionRules, scoreFor, actionFor, SCORES };
