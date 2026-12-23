import test from 'node:test';
import assert from 'node:assert/strict';
import * as ReactSdk from '../dist/index.js';

test('@veez/react exporta Provider, todos los hooks y utilidades de @veez/core', () => {
  assert.equal(typeof ReactSdk.VeezProvider, 'function');
  assert.equal(typeof ReactSdk.useVeezClient, 'function');
  assert.equal(typeof ReactSdk.useShippingQuote, 'function');
  assert.equal(typeof ReactSdk.useDeliveryTracking, 'function');
  assert.equal(typeof ReactSdk.useRecipients, 'function');
  assert.equal(typeof ReactSdk.useMerchantOrganization, 'function');
  assert.equal(typeof ReactSdk.VeezClient, 'function');
  assert.equal(typeof ReactSdk.VeezApiError, 'function');
  assert.equal(ReactSdk.BOOKING_STATUSES.PICKED_UP, 'PICKED_UP');
});
