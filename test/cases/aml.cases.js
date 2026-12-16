'use strict';
/** AML test cases (Prompt 4.2). Each case is a small batch plus the expected typologies per transaction. */
const { tx, hoursAfter } = require('../helpers/factories');

const T0 = '2026-11-02T09:00:00.000Z';
const dep = (amount, h, extra = {}) => tx({ type: 'CASH_DEPOSIT', amount, timestamp: hoursAfter(T0, h), ...extra });

module.exports = [
  { id: 'TC-020', title: 'cash deposit of 9,999.99 raises no alert', reqs: ['REQ-AML-01'], batch: [dep(9999.99, 0)], expected: [[]] },
  { id: 'TC-021', title: 'cash deposit of exactly 10,000 raises LARGE_CASH', reqs: ['REQ-AML-01'], batch: [dep(10000, 0)], expected: [['LARGE_CASH']] },
  { id: 'TC-022', title: 'card payment of 15,000 is not a cash alert', reqs: ['REQ-AML-01'], batch: [tx({ type: 'CARD', amount: 15000 })], expected: [[]] },
  { id: 'TC-023', title: 'three 9,500 deposits within 5 days raise STRUCTURING', reqs: ['REQ-AML-02'], batch: [dep(9500, 0), dep(9500, 48), dep(9500, 120)], expected: [['STRUCTURING'], ['STRUCTURING'], ['STRUCTURING']] },
  { id: 'TC-024', title: 'two in-band deposits are not structuring', reqs: ['REQ-AML-02'], batch: [dep(9500, 0), dep(9500, 24)], expected: [[], []] },
  { id: 'TC-025', title: 'three in-band deposits over 10 days are not structuring', reqs: ['REQ-AML-02'], batch: [dep(9000, 0), dep(9000, 120), dep(9000, 240)], expected: [[], [], []] },
  { id: 'TC-026', title: 'three deposits of 7,999.99 (below band) are not structuring', reqs: ['REQ-AML-02'], batch: [dep(7999.99, 0), dep(7999.99, 10), dep(7999.99, 20)], expected: [[], [], []] },
  { id: 'TC-027', title: 'wire to a high-risk jurisdiction raises HIGH_RISK_COUNTRY', reqs: ['REQ-AML-03'], batch: [tx({ type: 'WIRE_OUT', amount: 1200, counterpartyCountry: 'KP' })], expected: [['HIGH_RISK_COUNTRY']] },
  { id: 'TC-028', title: 'wire to a low-risk country raises no alert', reqs: ['REQ-AML-03'], batch: [tx({ type: 'WIRE_OUT', amount: 1200, counterpartyCountry: 'DE' })], expected: [[]] },
  { id: 'TC-029', title: 'in 20,000 then out 19,000 within 24h raises RAPID_MOVEMENT', reqs: ['REQ-AML-04'], batch: [tx({ type: 'WIRE_IN', amount: 20000, timestamp: T0 }), tx({ type: 'WIRE_OUT', amount: 19000, timestamp: hoursAfter(T0, 20) })], expected: [['RAPID_MOVEMENT'], ['RAPID_MOVEMENT']] },
  { id: 'TC-030', title: 'out 19,000 after 72h is not rapid movement', reqs: ['REQ-AML-04'], batch: [tx({ type: 'WIRE_IN', amount: 20000, timestamp: T0 }), tx({ type: 'WIRE_OUT', amount: 19000, timestamp: hoursAfter(T0, 72) })], expected: [[], []] },
  { id: 'TC-031', title: 'out only 50% within 24h is not rapid movement', reqs: ['REQ-AML-04'], batch: [tx({ type: 'WIRE_IN', amount: 20000, timestamp: T0 }), tx({ type: 'WIRE_OUT', amount: 10000, timestamp: hoursAfter(T0, 5) })], expected: [[], []] },
  { id: 'TC-032', title: 'transfer to a sanctioned counterparty is blocked', reqs: ['REQ-AML-05'], batch: [tx({ type: 'WIRE_OUT', amount: 500, counterpartyName: 'Oceanic Shell Holdings Ltd' })], expected: [['SANCTIONED_COUNTERPARTY']], action: 'BLOCK' },
  { id: 'TC-033', title: 'sanctioned name in different case and spacing is still blocked', reqs: ['REQ-AML-05'], batch: [tx({ type: 'ACH', amount: 50, counterpartyName: '  red  lantern EXPORTS ' })], expected: [['SANCTIONED_COUNTERPARTY']], action: 'BLOCK' },
];
