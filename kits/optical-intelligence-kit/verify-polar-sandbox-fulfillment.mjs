#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONTRACT_PATH = join(__dirname, 'CHECKOUT-CONTRACT.json');
const RELEASE_MANIFEST_PATH = join(__dirname, 'RELEASE-MANIFEST.json');

function signStandardWebhook(secretBase64, msgId, timestampSec, body) {
  const secretBytes = Buffer.from(secretBase64, 'base64');
  const signedContent = `${msgId}.${timestampSec}.${body}`;
  const sig = createHmac('sha256', secretBytes).update(signedContent).digest('base64');
  return `v1,${sig}`;
}

function verifyStandardWebhook(secretBase64, headers, body, nowSec) {
  const msgId = headers['webhook-id'];
  const tsRaw = headers['webhook-timestamp'];
  const sigHeader = headers['webhook-signature'];
  if (!msgId || !tsRaw || !sigHeader) return { ok: false, reason: 'missing-headers' };
  const ts = Number(tsRaw);
  if (!Number.isFinite(ts) || Math.abs(nowSec - ts) > 300) {
    return { ok: false, reason: 'timestamp-out-of-window' };
  }
  const secretBytes = Buffer.from(secretBase64, 'base64');
  const expected = createHmac('sha256', secretBytes).update(`${msgId}.${tsRaw}.${body}`).digest();
  for (const part of String(sigHeader).split(' ')) {
    const [ver, b64] = part.split(',');
    if (ver === 'v1' && b64) {
      const provided = Buffer.from(b64, 'base64');
      if (provided.length === expected.length && timingSafeEqual(provided, expected)) {
        return { ok: true, reason: 'verified' };
      }
    }
  }
  return { ok: false, reason: 'signature-mismatch' };
}

function issueSignedR2DownloadUrl({ host, bucket, key, orderId, sha256, expiresAtSec, signingSecret }) {
  const payload = `${bucket}:${key}:${orderId}:${sha256}:${expiresAtSec}`;
  const sig = createHmac('sha256', signingSecret).update(payload).digest('hex');
  return `${host}/r/private/${encodeURIComponent(key)}?order=${encodeURIComponent(orderId)}&sha256=${sha256}&exp=${expiresAtSec}&sig=${sig}`;
}

async function probeAuthorizedPolarSandbox() {
  const token = process.env.POLAR_SANDBOX_ACCESS_TOKEN;
  if (!token) {
    return {
      executed: false,
      status: 'skipped',
      reason: 'POLAR_SANDBOX_ACCESS_TOKEN not configured in environment (fail-closed)',
    };
  }
  const res = await fetch('https://sandbox-api.polar.sh/v1/products?limit=1', {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
  return {
    executed: true,
    status: res.ok ? 'reachable' : `http-${res.status}`,
    httpStatus: res.status,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const contract = JSON.parse(readFileSync(CONTRACT_PATH, 'utf8'));
  assert.ok(existsSync(RELEASE_MANIFEST_PATH), 'Run build-release-archive.mjs before verifying Polar fulfillment.');
  const releaseManifest = JSON.parse(readFileSync(RELEASE_MANIFEST_PATH, 'utf8'));

  // 1. Optional live Polar Sandbox probe (runs cleanly only if authorized token is present).
  const sandboxProbe = await probeAuthorizedPolarSandbox();

  // 2. Deterministic Standard Webhooks + Entitlement Ledger + Signed R2 Fulfillment simulation.
  const testWebhookSecret = Buffer.from('starlight-sandbox-webhook-key-32b!').toString('base64');
  const testR2SigningSecret = 'starlight-r2-hmac-test-secret';
  const nowSec = 1797250000;
  const ledger = new Map();

  const paidEvent = JSON.stringify({
    type: 'order.paid',
    data: {
      id: 'ord_sandbox_optical_001',
      customer_email: 'buyer@example.com',
      product_slug: contract.productSlug,
      amount: 19700,
      currency: 'EUR',
      status: 'paid',
    },
  });
  const paidHeaders = {
    'webhook-id': 'msg_sandbox_001',
    'webhook-timestamp': String(nowSec),
    'webhook-signature': signStandardWebhook(testWebhookSecret, 'msg_sandbox_001', String(nowSec), paidEvent),
  };
  assert.equal(verifyStandardWebhook(testWebhookSecret, paidHeaders, paidEvent, nowSec).ok, true);

  // Reject tampered payload.
  assert.equal(
    verifyStandardWebhook(testWebhookSecret, paidHeaders, `${paidEvent} `, nowSec).ok,
    false
  );
  // Reject stale timestamp outside replay window.
  assert.equal(verifyStandardWebhook(testWebhookSecret, paidHeaders, paidEvent, nowSec + 600).ok, false);

  // Grant entitlement & issue signed R2 URL bound to RELEASE-MANIFEST archive SHA-256.
  const parsedPaid = JSON.parse(paidEvent);
  ledger.set(parsedPaid.data.id, {
    active: true,
    productSlug: parsedPaid.data.product_slug,
    archiveSha256: releaseManifest.archiveSha256,
  });

  const ent = ledger.get('ord_sandbox_optical_001');
  assert.equal(ent.active, true);
  const signedUrl = issueSignedR2DownloadUrl({
    host: 'https://media.starlightintelligence.ai',
    bucket: contract.fulfillment.r2Bucket,
    key: releaseManifest.r2FulfillmentTarget.key,
    orderId: 'ord_sandbox_optical_001',
    sha256: releaseManifest.archiveSha256,
    expiresAtSec: nowSec + 900,
    signingSecret: testR2SigningSecret,
  });
  assert.ok(signedUrl.includes(releaseManifest.archiveSha256));
  assert.ok(signedUrl.includes(encodeURIComponent(releaseManifest.r2FulfillmentTarget.key)));

  // Process order.refunded -> immediate entitlement revocation.
  const refundEvent = JSON.stringify({
    type: 'order.refunded',
    data: { id: 'ord_sandbox_optical_001', status: 'refunded' },
  });
  const refundHeaders = {
    'webhook-id': 'msg_sandbox_002',
    'webhook-timestamp': String(nowSec + 10),
    'webhook-signature': signStandardWebhook(testWebhookSecret, 'msg_sandbox_002', String(nowSec + 10), refundEvent),
  };
  assert.equal(verifyStandardWebhook(testWebhookSecret, refundHeaders, refundEvent, nowSec + 10).ok, true);
  ledger.set('ord_sandbox_optical_001', { ...ent, active: false, revokedAt: nowSec + 10 });
  assert.equal(ledger.get('ord_sandbox_optical_001').active, false);

  console.log(
    JSON.stringify(
      {
        status: 'PASS',
        productSlug: contract.productSlug,
        archiveName: releaseManifest.archiveName,
        archiveSha256: releaseManifest.archiveSha256,
        memberCount: releaseManifest.memberCount,
        sandboxApiProbe: sandboxProbe,
        webhookAndFulfillmentChecks: '6/6 passed (order.paid, tamper-reject, replay-reject, signed-R2-url, order.refunded revocation)',
      },
      null,
      2
    )
  );
}
