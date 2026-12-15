import test from 'node:test';
import assert from 'node:assert/strict';
import { VeezNodeClient, verifyWebhookBearer } from '../dist/index.js';

test('VeezNodeClient supports string apiKey and config object', () => {
  const c1 = new VeezNodeClient('pk_test_abc');
  assert.ok(c1);
  const c2 = new VeezNodeClient({ apiKey: 'pk_test_xyz', siteUrl: 'https://shop.cl' });
  assert.ok(c2);
});

test('verifyWebhookBearer validates Authorization Bearer tokens', () => {
  assert.equal(verifyWebhookBearer('Bearer secret_123', 'secret_123'), true);
  assert.equal(verifyWebhookBearer('bearer secret_123', 'secret_123'), true);
  assert.equal(verifyWebhookBearer('Bearer wrong', 'secret_123'), false);
  assert.equal(verifyWebhookBearer(undefined, 'secret_123'), false);
});
