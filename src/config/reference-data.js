'use strict';
/**
 * Reference data for the training platform.
 * Every list here is FICTIONAL or a TRAINING VALUE. A real bank must load the
 * official, current lists (OFAC/UN/EU sanctions, FATF high-risk jurisdictions)
 * and have compliance confirm every threshold.
 */

// Fixed "today" so tests and generated data never depend on the real clock.
const REFERENCE_DATE = '2026-12-01';

// Training list modelled on the FATF "call for action" jurisdictions. Confirm before real use.
const HIGH_RISK_COUNTRIES = ['KP', 'IR', 'MM'];
// Medium risk: training values only.
const MEDIUM_RISK_COUNTRIES = ['AE', 'PA', 'NG', 'VN', 'ZA'];

// Fictional sanctioned parties. None of these are real people or companies.
const SANCTIONS_LIST = [
  'Viktor Falsename',
  'Oceanic Shell Holdings Ltd',
  'Northwind Trading FZE',
  'Ivana Placeholder',
  'Red Lantern Exports',
];

// Fictional politically exposed persons.
const PEP_LIST = ['Maria Examplova', 'Jonas Testington', 'Amina Sampleton'];

const THRESHOLDS = {
  minimumAge: 18,
  largeCashUsd: 10000,
  structuringMinUsd: 8000,
  structuringMaxUsd: 9999.99,
  structuringCount: 3,
  structuringWindowDays: 7,
  rapidMovementWindowHours: 48,
  rapidMovementRatio: 0.9,
  rapidMovementMinUsd: 5000,
  escalationScore: 70,
  reviewYearsByRisk: { HIGH: 1, MEDIUM: 2, LOW: 3 },
};

const HIGH_RISK_OCCUPATIONS = ['Casino Owner', 'Money Service Business Owner', 'Arms Dealer', 'Crypto Exchange Operator'];

module.exports = {
  REFERENCE_DATE,
  HIGH_RISK_COUNTRIES,
  MEDIUM_RISK_COUNTRIES,
  SANCTIONS_LIST,
  PEP_LIST,
  THRESHOLDS,
  HIGH_RISK_OCCUPATIONS,
};
