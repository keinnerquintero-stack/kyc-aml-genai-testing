'use strict';
/**
 * Adapter to the core banking system (REQ-INT-01, REQ-INT-03) and an
 * in-memory CRM used for hand-offs (REQ-INT-02). Upstream calls are injected,
 * so tests use stubs instead of a real network.
 */

class ServiceUnavailableError extends Error {
  constructor(message) { super(message); this.code = 'SERVICE_UNAVAILABLE'; }
}

/** Maps core banking v1 payload -> internal customer model. */
function mapCoreCustomer(payload) {
  if (!payload || payload.apiVersion !== 'v1') throw new Error('Unsupported core banking payload version');
  const p = payload.party;
  return {
    customerId: p.partyRef,
    fullName: `${p.givenName} ${p.familyName}`.trim(),
    dateOfBirth: p.birthDate,
    nationality: p.citizenship,
    countryOfResidence: p.residence && p.residence.countryCode,
    address: p.residence && { street: p.residence.line1, city: p.residence.town, postalCode: p.residence.postcode, country: p.residence.countryCode },
    idDocument: p.identification && { type: p.identification.kind, number: p.identification.value, expiryDate: p.identification.validUntil },
  };
}

async function withRetry(fn, { retries = 3, isTemporary = (e) => e && e.temporary } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await fn(attempt);
    } catch (e) {
      lastError = e;
      if (!isTemporary(e)) throw e;
    }
  }
  throw new ServiceUnavailableError(`Upstream unavailable after ${retries + 1} attempts: ${lastError && lastError.message}`);
}

function createCoreBankingClient(httpGet) {
  return {
    async getCustomer(customerId) {
      const payload = await withRetry(() => httpGet(`/v1/parties/${encodeURIComponent(customerId)}`));
      return mapCoreCustomer(payload);
    },
  };
}

function createInMemoryCrm() {
  const tickets = [];
  return {
    tickets,
    async createTicket({ customerId, reason, transcript }) {
      const ticket = { ticketId: `CRM-${String(tickets.length + 1).padStart(5, '0')}`, customerId, reason, transcript, status: 'OPEN', queue: 'HUMAN_SUPPORT' };
      tickets.push(ticket);
      return ticket;
    },
  };
}

module.exports = { mapCoreCustomer, withRetry, createCoreBankingClient, createInMemoryCrm, ServiceUnavailableError };
