'use strict';
/** Test title format parsed by scripts/generate-rtm-report.js: "[TC-001] title {REQ-A,REQ-B}" */
module.exports = (id, text, reqs) => `[${id}] ${text} {${reqs.join(',')}}`;
