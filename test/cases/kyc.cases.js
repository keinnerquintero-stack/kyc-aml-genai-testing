'use strict';
/** KYC test cases (Prompt 4.2). Expected results come from the acceptance criteria. */
const { customer } = require('../helpers/factories');

module.exports = {
  status: [
    { id: 'TC-001', title: 'complete adult customer with valid document is VERIFIED', reqs: ['REQ-KYC-01'], input: customer(), expected: { status: 'VERIFIED' } },
    { id: 'TC-002', title: 'missing address stays PENDING and names the field', reqs: ['REQ-KYC-01'], input: customer({ address: undefined }), expected: { status: 'PENDING', reason: 'MISSING_FIELD:address' } },
    { id: 'TC-003', title: 'blank ID document number stays PENDING', reqs: ['REQ-KYC-01'], input: customer({ idDocument: { type: 'PASSPORT', number: '  ', expiryDate: '2030-01-01' } }), expected: { status: 'PENDING', reason: 'MISSING_FIELD:idDocument.number' } },
    { id: 'TC-004', title: 'missing date of birth stays PENDING', reqs: ['REQ-KYC-01'], input: customer({ dateOfBirth: null }), expected: { status: 'PENDING', reason: 'MISSING_FIELD:dateOfBirth' } },
    { id: 'TC-005', title: 'age 17 years 364 days is REJECTED as UNDERAGE', reqs: ['REQ-KYC-02'], input: customer({ dateOfBirth: '2008-12-02' }), expected: { status: 'REJECTED', reason: 'UNDERAGE' } },
    { id: 'TC-006', title: 'exactly 18 on the application date is VERIFIED', reqs: ['REQ-KYC-02'], input: customer({ dateOfBirth: '2008-12-01' }), expected: { status: 'VERIFIED' } },
    { id: 'TC-007', title: 'document expired yesterday is REJECTED', reqs: ['REQ-KYC-03'], input: customer({ idDocument: { type: 'NATIONAL_ID', number: 'N1', expiryDate: '2026-11-30' } }), expected: { status: 'REJECTED', reason: 'DOCUMENT_EXPIRED' } },
    { id: 'TC-008', title: 'document expiring today is still valid', reqs: ['REQ-KYC-03'], input: customer({ idDocument: { type: 'NATIONAL_ID', number: 'N2', expiryDate: '2026-12-01' } }), expected: { status: 'VERIFIED' } },
    { id: 'TC-009', title: 'sanctions list name with odd case and spacing is REJECTED', reqs: ['REQ-KYC-04'], input: customer({ fullName: '  viktor   FALSENAME ' }), expected: { status: 'REJECTED', reason: 'SANCTIONS_MATCH' } },
    { id: 'TC-010', title: 'PEP list match requires Enhanced Due Diligence', reqs: ['REQ-KYC-04'], input: customer({ fullName: 'Jonas Testington' }), expected: { status: 'EDD_REQUIRED', reason: 'PEP_MATCH' } },
  ],
  rating: [
    { id: 'TC-011', title: 'PEP resident in a high-risk country is rated HIGH', reqs: ['REQ-KYC-05'], input: customer({ fullName: 'Maria Examplova', nationality: 'IR', countryOfResidence: 'IR' }), expected: 'HIGH' },
    { id: 'TC-012', title: 'salaried resident of a low-risk country is rated LOW', reqs: ['REQ-KYC-05'], input: customer(), expected: 'LOW' },
    { id: 'TC-013', title: 'resident of a medium-risk country is rated MEDIUM', reqs: ['REQ-KYC-05'], input: customer({ countryOfResidence: 'PA', nationality: 'PA' }), expected: 'MEDIUM' },
  ],
  review: [
    { id: 'TC-014', title: 'HIGH risk customer is reviewed after 1 year', reqs: ['REQ-KYC-06'], rating: 'HIGH', verifiedOn: '2026-01-15', expected: '2027-01-15' },
    { id: 'TC-015', title: 'MEDIUM risk customer is reviewed after 2 years', reqs: ['REQ-KYC-06'], rating: 'MEDIUM', verifiedOn: '2026-01-15', expected: '2028-01-15' },
    { id: 'TC-016', title: 'LOW risk customer is reviewed after 3 years', reqs: ['REQ-KYC-06'], rating: 'LOW', verifiedOn: '2026-01-15', expected: '2029-01-15' },
  ],
};
