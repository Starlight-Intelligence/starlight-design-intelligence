#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONTRACT_PATH = join(__dirname, 'CHECKOUT-CONTRACT.json');

/**
 * Fail-closed ADR-009 Polar MoR checkout resolver.
 * Never activates a checkout URL unless ALL five release flags are true
 * and the URL origin matches https://buy.polar.sh with a valid checkout path.
 */
export function resolveCheckoutTarget(contract, envUrl = '') {
  const flags = contract?.releaseFlags ?? {};
  const allApproved =
    flags.merchantApproved === true &&
    flags.priceApproved === true &&
    flags.rightsApproved === true &&
    flags.termsApproved === true &&
    flags.fulfillmentVerified === true;

  if (!allApproved || contract.state !== 'approved' || !contract.approvedCheckoutPath) {
    return {
      mode: 'waitlist-preview',
      reason: 'Doctrine 0 fail-closed: awaiting founder approval and verified Polar MoR path',
      url: null,
    };
  }

  if (contract.paymentRail !== 'polar-mor') {
    return {
      mode: 'waitlist-preview',
      reason: `Rejected payment rail "${contract.paymentRail}" under ADR-009`,
      url: null,
    };
  }

  const candidate = envUrl || `${contract.allowedCheckoutOrigin}${contract.approvedCheckoutPath}`;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { mode: 'waitlist-preview', reason: 'Invalid checkout URL syntax', url: null };
  }

  if (parsed.origin !== 'https://buy.polar.sh') {
    return {
      mode: 'waitlist-preview',
      reason: `Blocked non-Polar checkout origin: ${parsed.origin}`,
      url: null,
    };
  }

  if (parsed.pathname !== contract.approvedCheckoutPath) {
    return {
      mode: 'waitlist-preview',
      reason: `Checkout path mismatch (${parsed.pathname} !== ${contract.approvedCheckoutPath})`,
      url: null,
    };
  }

  return {
    mode: 'polar-checkout-ready',
    reason: 'All five release flags and Polar MoR URL verified',
    url: parsed.toString(),
  };
}

// Execute verification suite when invoked directly.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const contract = JSON.parse(readFileSync(CONTRACT_PATH, 'utf8'));

  // 1. Live staged contract must fail closed to waitlist-preview.
  const liveResult = resolveCheckoutTarget(contract);
  assert.equal(liveResult.mode, 'waitlist-preview');
  assert.equal(liveResult.url, null);

  // 2. Even if an attacker injects a URL into env while flags are false, fail closed.
  const injectedEnvResult = resolveCheckoutTarget(
    contract,
    'https://buy.polar.sh/polar_cl_injected'
  );
  assert.equal(injectedEnvResult.mode, 'waitlist-preview');
  assert.equal(injectedEnvResult.url, null);

  // 3. Synthetic approved Polar MoR contract resolves cleanly.
  const approvedContract = {
    ...contract,
    state: 'approved',
    approvedCheckoutPath: '/polar_cl_test_optical_kit',
    releaseFlags: {
      merchantApproved: true,
      priceApproved: true,
      rightsApproved: true,
      termsApproved: true,
      fulfillmentVerified: true,
    },
  };
  const validResult = resolveCheckoutTarget(approvedContract);
  assert.equal(validResult.mode, 'polar-checkout-ready');
  assert.equal(validResult.url, 'https://buy.polar.sh/polar_cl_test_optical_kit');

  // 4. Reject Whop / Gumroad / non-Polar origins per ADR-009 even when flags are true.
  const whopSpoof = resolveCheckoutTarget(
    approvedContract,
    'https://whop.com/checkout/optical-kit'
  );
  assert.equal(whopSpoof.mode, 'waitlist-preview');
  assert.equal(whopSpoof.url, null);

  // 5. Reject if any single flag (e.g. rightsApproved) is false.
  const missingRights = resolveCheckoutTarget({
    ...approvedContract,
    releaseFlags: { ...approvedContract.releaseFlags, rightsApproved: false },
  });
  assert.equal(missingRights.mode, 'waitlist-preview');
  assert.equal(missingRights.url, null);

  console.log(
    `Verified CHECKOUT-CONTRACT.json (${contract.productSlug}, ${contract.paymentRail}, current=${liveResult.mode}, 5/5 fail-closed boundary tests passed).`
  );
}
