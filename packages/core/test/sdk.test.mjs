import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VeezClient,
  VeezApiError,
  BOOKING_STATUSES,
  TERMINAL_BOOKING_STATUSES,
  IN_TRANSIT_BOOKING_STATUSES,
  CHECKSUM_ALGORITHMS,
  validateDeclarativeTaxId,
  validateCountryTaxId,
  normalizeBookingStatus,
  isTerminalBookingStatus,
  isInTransitBookingStatus
} from '../dist/index.js';

test('BOOKING_STATUSES expone estados canónicos y helpers consistentes', () => {
  assert.equal(Object.keys(BOOKING_STATUSES).length, 16);
  assert.equal(BOOKING_STATUSES.PICKED_UP, 'PICKED_UP');
  assert.equal(BOOKING_STATUSES.RETURN_ORIGIN_UNAVAILABLE, 'RETURN_ORIGIN_UNAVAILABLE');
  assert.equal(BOOKING_STATUSES.RETURN_DISPUTED, 'RETURN_DISPUTED');
  assert.deepEqual([...TERMINAL_BOOKING_STATUSES], ['COMPLETE', 'RETURNED_TO_SENDER', 'CANCELLED']);
  assert.equal(IN_TRANSIT_BOOKING_STATUSES.includes('PICKED_UP'), true);
  assert.equal(normalizeBookingStatus('PICKEDUP'), 'PICKED_UP');
  assert.equal(normalizeBookingStatus('COMPLETED'), 'COMPLETE');
  assert.equal(normalizeBookingStatus('PENDING_PAYMENT'), 'PAYMENT_PENDING');
  assert.equal(isTerminalBookingStatus('DELIVERED'), true);
  assert.equal(isTerminalBookingStatus('ACCEPTED'), false);
  assert.equal(isInTransitBookingStatus('PICKED_UP'), true);
});

test('VeezClient requiere apiKey en el constructor y apiSecret para claves globales vz_acc_', () => {
  assert.throws(() => new VeezClient({ apiKey: '' }), /apiKey/);
  assert.throws(() => new VeezClient({ apiKey: 'vz_acc_12345' }), /apiSecret/);
  assert.doesNotThrow(() => new VeezClient({ apiKey: 'vz_acc_12345', apiSecret: 'vz_sec_live_abc' }));
});

test('VeezClient envía cabeceras multi-región/test y opera endpoints de organización y Mis Destinatarios', async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), method: init.method, headers: init.headers, body: init.body ? JSON.parse(init.body) : null });
    return {
      ok: true,
      status: 200,
      headers: { get: () => 'req_test_123' },
      json: async () => ({ success: true, ok: true, recipients: [], organizations: [], warehouses: [], cartypes: [] }),
    };
  };

  try {
    const client = new VeezClient({
      apiKey: 'vz_test_123',
      apiSecret: 'vz_sec_abc',
      baseUrl: 'https://api.veezdelivery.com/api/v1/',
      siteUrl: 'https://tienda.ejemplo.mx',
      platform: 'api',
      pluginVersion: '1.1.3',
      isTestMode: true
    });

    await client.getMerchantProfile();
    await client.listOrganizations();
    await client.listWarehouses();
    await client.listCarTypes();
    await client.updateMerchantSettings({ auto_save_recipients: true, mcp_scope: 'ambos' });
    await client.listRecipients({ q: 'Camila', page: 2, pageSize: 25 });
    await client.getRecipient('12.345.678-5');
    await client.upsertRecipient({ tax_id: '12.345.678-5', full_name: 'Camila Soto', addresses: [{ address: 'Av. Reforma 222, CDMX', region: 'CDMX' }] });
    await client.setDefaultRecipientAddress('12.345.678-5', 'addr_1');
    await client.bulkDeleteRecipients(['123456785']);
    await client.importRecipients([{ tax_id: '123456785', full_name: 'Camila Soto' }]);
    await client.startRecipientImportJob({ fileName: 'clientes.csv', totalCount: 1, items: [{ tax_id: '123456785' }] });
    await client.appendRecipientImportChunk('job_1', { chunkStartIndex: 1, items: [{ tax_id: '123456785' }], isLastChunk: true });
    await client.getRecipientImportJob('job_1');
    await client.dismissRecipientImportJob('job_1');
    await client.createOrder({ dropoff_address: 'Av. Reforma 222', customer_tax_id: 'XAXX010101000', save_recipient: true, total_pieces: 2, idempotency_key: 'idem-1' });

    assert.equal(calls.length, 16);
    assert.equal(calls[0].url, 'https://api.veezdelivery.com/api/v1/merchants/me');
    assert.equal(calls[0].headers['X-API-Key'], 'vz_test_123');
    assert.equal(calls[0].headers['X-API-Secret'], 'vz_sec_abc');
    assert.equal(calls[0].headers['X-Test-Mode'], 'true');
    assert.equal(calls[0].headers['X-Store-Url'], 'https://tienda.ejemplo.mx');
    assert.equal(calls[0].headers['X-Plugin-Version'], '1.1.3');
    assert.equal(calls[1].url, 'https://api.veezdelivery.com/api/v1/merchants/organizations');
    assert.equal(calls[2].url, 'https://api.veezdelivery.com/api/v1/merchants/warehouses');
    assert.equal(calls[3].url, 'https://api.veezdelivery.com/api/v1/merchants/cartypes');
    assert.equal(calls[5].url, 'https://api.veezdelivery.com/api/v1/recipients?q=Camila&page=2&pageSize=25');
    assert.equal(calls[8].url, 'https://api.veezdelivery.com/api/v1/recipients/12.345.678-5/addresses/addr_1/default');
    assert.equal(calls[8].method, 'PATCH');
    assert.equal(calls[9].url, 'https://api.veezdelivery.com/api/v1/recipients/bulk-delete');
    assert.equal(calls[15].headers['idempotency-key'], 'idem-1');
    assert.equal(calls[15].body.save_recipient, true);
    assert.equal(calls[15].body.total_pieces, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('validateDeclarativeTaxId valida los 11 algoritmos matemáticos puros sin países fijos', () => {
  assert.equal(CHECKSUM_ALGORITHMS.length, 11);
  assert.equal(validateDeclarativeTaxId('11.111.111-1', { checksumAlgorithm: 'mod11_dv_k', formatType: 'alphanumeric_hyphen', minLength: 8, maxLength: 9 }), true);
  assert.equal(validateDeclarativeTaxId('11.111.111-2', { checksumAlgorithm: 'mod11_dv_k', formatType: 'alphanumeric_hyphen', minLength: 8, maxLength: 9 }), false);
  assert.equal(validateDeclarativeTaxId('20100070970', { checksumAlgorithm: 'mod11_weights_5432765432', formatType: 'digits', minLength: 11, maxLength: 11, rem1Digit: 0, allowedPrefixes: ['10', '20'] }), true);
  assert.equal(validateCountryTaxId('123-45-6789', {
    personal: { docType: 'SSN', label: 'SSN', formatType: 'alphanumeric_hyphen', minLength: 9, maxLength: 9, checksumAlgorithm: 'none', hyphenGroups: [3, 2, 4] }
  }), true);
});

test('VeezClient lanza VeezApiError estructurado con status, code, details y requestId', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: false,
    status: 422,
    statusText: 'Unprocessable Entity',
    headers: { get: (k) => (k.toLowerCase() === 'x-request-id' ? 'req_err_422' : null) },
    json: async () => ({
      success: false,
      error: {
        code: 'INVALID_OR_MISSING_RECIPIENT_TAX_ID',
        message: 'Documento de identidad obligatorio',
        details: { countryCode: 'MX' }
      }
    }),
  });

  try {
    const client = new VeezClient({ apiKey: 'vz_live_123' });
    await assert.rejects(
      () => client.createOrder({ dropoff_address: 'Av. Reforma 222' }),
      (err) => {
        assert.ok(err instanceof VeezApiError);
        assert.equal(err.status, 422);
        assert.equal(err.code, 'INVALID_OR_MISSING_RECIPIENT_TAX_ID');
        assert.equal(err.requestId, 'req_err_422');
        assert.deepEqual(err.details, { countryCode: 'MX' });
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('VeezClient envía vehicle_rules (max_kg/vehicle_type), veez_plus y auth_model en llamadas API', async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), method: init.method, body: init.body ? JSON.parse(init.body) : null });
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ success: true }) };
  };

  try {
    const client = new VeezClient({ apiKey: 'vz_acc_123', apiSecret: 'vz_sec_live_456' });
    await client.updateMerchantSettings({
      vehicle_rules: {
        mode: 'hybrid',
        weight_brackets: [{ max_kg: 10, vehicle_type: 'moto' }]
      }
    });
    await client.createOrder({
      dropoff_address: 'Av. Providencia 1234',
      payment_mode: 'veez_plus',
      veez_plus_mode: 'veez_plus_window',
      vehicle_type: 'moto'
    });
    await client.createConnection({
      platform: 'mcp',
      auth_model: 'global_key_per_conn_secret',
      environment: 'live',
      mcp_scope: 'lectura'
    });
    assert.deepEqual(calls[0].body.vehicle_rules.weight_brackets[0], { max_kg: 10, vehicle_type: 'moto' });
    assert.equal(calls[1].body.payment_mode, 'veez_plus');
    assert.equal(calls[1].body.veez_plus_mode, 'veez_plus_window');
    assert.equal(calls[2].body.auth_model, 'global_key_per_conn_secret');
    assert.equal(calls[2].body.mcp_scope, 'lectura');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
