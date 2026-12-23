import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { VeezNodeClient, verifyWebhookBearer, verifyWebhookHmac, BOOKING_STATUSES } from '../dist/index.js';

test('VeezNodeClient acepta apiKey y lee VEEZ_API_SECRET / VEEZ_TEST_MODE de env', async () => {
  const prevSecret = process.env.VEEZ_API_SECRET;
  const prevTest = process.env.VEEZ_TEST_MODE;
  const origFetch = globalThis.fetch;
  let capturedHeaders = null;

  process.env.VEEZ_API_SECRET = 'vz_sec_env';
  process.env.VEEZ_TEST_MODE = 'true';
  globalThis.fetch = async (_url, init) => {
    capturedHeaders = init.headers;
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ success: true, organizations: [] }) };
  };

  try {
    const client = new VeezNodeClient('vz_test_node_key');
    await client.listOrganizations();
    assert.equal(capturedHeaders['X-API-Key'], 'vz_test_node_key');
    assert.equal(capturedHeaders['X-API-Secret'], 'vz_sec_env');
    assert.equal(capturedHeaders['X-Test-Mode'], 'true');
    assert.equal(BOOKING_STATUSES.COMPLETE, 'COMPLETE');
  } finally {
    globalThis.fetch = origFetch;
    if (prevSecret === undefined) delete process.env.VEEZ_API_SECRET; else process.env.VEEZ_API_SECRET = prevSecret;
    if (prevTest === undefined) delete process.env.VEEZ_TEST_MODE; else process.env.VEEZ_TEST_MODE = prevTest;
  }
});

test('verifyWebhookBearer y verifyWebhookHmac validan firmas en tiempo constante', () => {
  assert.equal(verifyWebhookBearer('Bearer vz_sec_12345', 'vz_sec_12345'), true);
  assert.equal(verifyWebhookBearer('Bearer vz_sec_wrong', 'vz_sec_12345'), false);
  assert.equal(verifyWebhookBearer('Basic abc', 'vz_sec_12345'), false);
  assert.equal(verifyWebhookBearer(undefined, 'vz_sec_12345'), false);

  const payload = JSON.stringify({ booking_id: 'VZ-123', status: 'ACCEPTED' });
  const sigHex = createHmac('sha256', 'vz_sec_12345').update(payload).digest('hex');
  assert.equal(verifyWebhookHmac(payload, `sha256=${sigHex}`, 'vz_sec_12345', 'hex'), true);
  assert.equal(verifyWebhookHmac(payload, 'sha256=deadbeef', 'vz_sec_12345', 'hex'), false);
});
