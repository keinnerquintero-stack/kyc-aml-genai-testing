'use strict';
const title = require('./helpers/title');
const { mapCoreCustomer, withRetry, createCoreBankingClient } = require('../src/integration/coreBankingAdapter');
const { validateCustomer } = require('../src/kyc/kycValidator');

const corePayload = {
  apiVersion: 'v1',
  party: {
    partyRef: 'CUST-CORE-1', givenName: 'Sofia', familyName: 'Synthetic', birthDate: '1985-06-30', citizenship: 'CO',
    residence: { line1: '12 Calle Falsa', town: 'Medellin', postcode: '050001', countryCode: 'CO' },
    identification: { kind: 'PASSPORT', value: 'PA1234567', validUntil: '2031-02-01' },
  },
};
const temporary = (msg) => Object.assign(new Error(msg), { temporary: true });

describe('Core banking adapter', () => {
  test(title('TC-070', 'core banking v1 payload is mapped to the internal model', ['REQ-INT-01']), () => {
    expect(mapCoreCustomer(corePayload)).toMatchObject({
      customerId: 'CUST-CORE-1', fullName: 'Sofia Synthetic', nationality: 'CO',
      idDocument: { type: 'PASSPORT', number: 'PA1234567', expiryDate: '2031-02-01' },
    });
  });
  test(title('TC-071', 'unsupported payload version gives a clear error', ['REQ-INT-01']), () => {
    expect(() => mapCoreCustomer({ apiVersion: 'v0', party: {} })).toThrow('Unsupported core banking payload version');
  });
  test(title('TC-072', 'two temporary failures then success returns data', ['REQ-INT-03']), async () => {
    const fn = jest.fn().mockRejectedValueOnce(temporary('timeout')).mockRejectedValueOnce(temporary('503')).mockResolvedValue('ok');
    await expect(withRetry(fn)).resolves.toBe('ok');
    expect(fn).toHaveBeenCalledTimes(3);
  });
  test(title('TC-073', 'four temporary failures end in SERVICE_UNAVAILABLE', ['REQ-INT-03']), async () => {
    const fn = jest.fn().mockRejectedValue(temporary('timeout'));
    await expect(withRetry(fn)).rejects.toMatchObject({ code: 'SERVICE_UNAVAILABLE' });
    expect(fn).toHaveBeenCalledTimes(4);
  });
  test(title('TC-074', 'a permanent error is not retried', ['REQ-INT-03']), async () => {
    const fn = jest.fn().mockRejectedValue(new Error('404 not found'));
    await expect(withRetry(fn)).rejects.toThrow('404 not found');
    expect(fn).toHaveBeenCalledTimes(1);
  });
  test(title('TC-075', 'customer fetched from core banking passes KYC validation end to end', ['REQ-INT-01', 'REQ-KYC-01']), async () => {
    const httpGet = jest.fn().mockResolvedValue(corePayload);
    const client = createCoreBankingClient(httpGet);
    const customer = await client.getCustomer('CUST-CORE-1');
    expect(httpGet).toHaveBeenCalledWith('/v1/parties/CUST-CORE-1');
    expect(validateCustomer(customer, '2026-12-01').status).toBe('VERIFIED');
  });
});
