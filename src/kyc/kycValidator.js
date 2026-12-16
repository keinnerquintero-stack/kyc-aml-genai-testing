'use strict';
/**
 * KYC onboarding checks (REQ-KYC-01..06). Small reference implementation used
 * as the system under test. Expected results in the tests come from
 * requirements/requirements.json, not from this code.
 */
const ref = require('../config/reference-data');

const MANDATORY = ['fullName', 'dateOfBirth', 'nationality', 'address', 'idDocument.type', 'idDocument.number', 'idDocument.expiryDate'];

const get = (obj, dotted) => dotted.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const isBlank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
const toDate = (s) => new Date(`${s}T00:00:00Z`);
const normaliseName = (s) => String(s || '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();

function missingFields(customer) {
  return MANDATORY.filter((f) => isBlank(get(customer, f)));
}

function ageOn(dateOfBirth, onDate) {
  const dob = toDate(dateOfBirth);
  const on = toDate(onDate);
  let age = on.getUTCFullYear() - dob.getUTCFullYear();
  const m = on.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && on.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age;
}

function isDocumentValid(expiryDate, onDate) {
  return toDate(expiryDate) >= toDate(onDate); // valid on the expiry day itself
}

function screenName(fullName) {
  const n = normaliseName(fullName);
  return {
    sanctionsMatch: ref.SANCTIONS_LIST.some((s) => normaliseName(s) === n),
    pepMatch: ref.PEP_LIST.some((p) => normaliseName(p) === n),
  };
}

function riskRating(customer, screening = screenName(customer.fullName)) {
  let score = 0;
  const country = customer.countryOfResidence || customer.nationality;
  if (ref.HIGH_RISK_COUNTRIES.includes(country)) score += 3;
  else if (ref.MEDIUM_RISK_COUNTRIES.includes(country)) score += 1;
  if (screening.pepMatch || customer.pepStatus) score += 2;
  if (ref.HIGH_RISK_OCCUPATIONS.includes(customer.occupation)) score += 2;
  if ((customer.expectedMonthlyVolumeUsd || 0) > 50000) score += 1;
  if (score >= 4) return 'HIGH';
  if (score >= 1) return 'MEDIUM';
  return 'LOW';
}

function nextReviewDate(verifiedOn, rating) {
  const d = toDate(verifiedOn);
  d.setUTCFullYear(d.getUTCFullYear() + ref.THRESHOLDS.reviewYearsByRisk[rating]);
  return d.toISOString().slice(0, 10);
}

/**
 * Returns { status, reasons, missing, riskRating, nextReviewDate }
 * status: PENDING | REJECTED | EDD_REQUIRED | VERIFIED
 */
function validateCustomer(customer, onDate = ref.REFERENCE_DATE) {
  const missing = missingFields(customer);
  if (missing.length) {
    return { status: 'PENDING', reasons: missing.map((f) => `MISSING_FIELD:${f}`), missing, riskRating: null, nextReviewDate: null };
  }
  const reasons = [];
  if (ageOn(customer.dateOfBirth, onDate) < ref.THRESHOLDS.minimumAge) reasons.push('UNDERAGE');
  if (!isDocumentValid(customer.idDocument.expiryDate, onDate)) reasons.push('DOCUMENT_EXPIRED');
  const screening = screenName(customer.fullName);
  if (screening.sanctionsMatch || customer.sanctionsHit) reasons.push('SANCTIONS_MATCH');
  const rating = riskRating(customer, screening);
  if (reasons.length) return { status: 'REJECTED', reasons, missing, riskRating: rating, nextReviewDate: null };
  if (screening.pepMatch || customer.pepStatus) {
    return { status: 'EDD_REQUIRED', reasons: ['PEP_MATCH'], missing, riskRating: rating, nextReviewDate: null };
  }
  return { status: 'VERIFIED', reasons, missing, riskRating: rating, nextReviewDate: nextReviewDate(onDate, rating) };
}

module.exports = { validateCustomer, missingFields, ageOn, isDocumentValid, screenName, riskRating, nextReviewDate, MANDATORY };
