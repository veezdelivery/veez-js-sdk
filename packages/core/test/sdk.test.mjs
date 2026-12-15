import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VeezClient,
  BOOKING_STATUSES,
  TERMINAL_BOOKING_STATUSES,
  IN_TRANSIT_BOOKING_STATUSES,
  FAILURE_REASON_CODES,
  normalizeBookingStatus,
  isTerminalBookingStatus,
  isInTransitBookingStatus,
} from '../dist/index.js';

test('canonical statuses include PICKED_UP and all 14 statuses', () => {
  assert.equal(Object.keys(BOOKING_STATUSES).length, 14);
  assert.equal(BOOKING_STATUSES.PICKED_UP, 'PICKED_UP');
  assert.equal(normalizeBookingStatus('pickedup'), 'PICKED_UP');
  assert.equal(normalizeBookingStatus('COMPLETED'), 'COMPLETE');
  assert.equal(normalizeBookingStatus('delivered'), 'COMPLETE');
  assert.equal(normalizeBookingStatus('pending_payment'), 'PAYMENT_PENDING');
});

test('terminal and in-transit status helpers work with aliases', () => {
  assert.equal(isTerminalBookingStatus('COMPLETE'), true);
  assert.equal(isTerminalBookingStatus('COMPLETED'), true);
  assert.equal(isTerminalBookingStatus('CANCELLED'), true);
  assert.equal(isTerminalBookingStatus('PICKED_UP'), false);
  assert.equal(isInTransitBookingStatus('PICKED_UP'), true);
  assert.equal(isInTransitBookingStatus('PICKEDUP'), true);
  assert.equal(isInTransitBookingStatus('NEW'), false);
  assert.ok(TERMINAL_BOOKING_STATUSES.includes('RETURNED_TO_SENDER'));
  assert.ok(IN_TRANSIT_BOOKING_STATUSES.includes('STARTED'));
  assert.equal(FAILURE_REASON_CODES.RECEIVER_ABSENT, 'RECEIVER_ABSENT');
});

test('VeezClient sends expected headers and calls new v1 endpoints', async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ success: true, rates: [], merchant: { uid: 'm1' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  try {
    const client = new VeezClient({
      apiKey: 'pk_test_123',
      siteUrl: 'https://tutienda.cl',
      platform: 'woocommerce',
      baseUrl: 'https://api.veez.cl/api/v1/',
    });

    await client.getShippingQuote({ destination: 'Av. Apoquindo 4500, Las Condes' });
    await client.getMerchantProfile();
    await client.updateMerchantSettings({ prep_time_mins: 15 });
    await client.deliverOrder('ord_1', { pin: '1234' });
    await client.consolidateBatches({ target_car_type: 'moto' });

    assert.equal(calls.length, 5);
    assert.equal(calls[0].url, 'https://api.veez.cl/api/v1/shipping/quote');
    assert.equal(calls[0].init.headers['X-API-Key'], 'pk_test_123');
    assert.equal(calls[0].init.headers['X-Store-Url'], 'https://tutienda.cl');
    assert.equal(calls[0].init.headers['X-Platform'], 'woocommerce');
    assert.equal(calls[1].url, 'https://api.veez.cl/api/v1/merchants/me');
    assert.equal(calls[2].init.method, 'PATCH');
    assert.equal(calls[3].url, 'https://api.veez.cl/api/v1/orders/ord_1/deliver');
    assert.equal(calls[4].url, 'https://api.veez.cl/api/v1/orders/consolidate');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
