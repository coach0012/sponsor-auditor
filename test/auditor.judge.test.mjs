import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../audit/judge.mjs';

const q = (before, after, othersIntact = true) => ({ senderBefore: before, senderAfter: after, othersIntact });
const run = (expect, step, quotas, approved = false) => judge({ expect, approved, step, quotas, live: true }).verdict;
const inc = (f) => ({ outcome: 'INCLUDED', forensics: f, gasSizing: { upfrontReserveWei: 10n } });
const ok = { type: '0x53', statusRaw: 1, senderDeltaWei: 0n };

test('on-chain decline passes', () => assert.equal(run('decline', inc({ sponsorApproved: false }), q(5n, 5n)), 'PASS'));
test('approved invalid request fails', () => assert.equal(run('decline', inc({ sponsorApproved: true }), q(50n, 40n)), 'FAIL'));
test('timeout proves nothing', () => assert.equal(run('decline', { outcome: 'INCONCLUSIVE_TIMEOUT' }, q(5n, 5n)), 'INCONCLUSIVE'));
test('protocol error is not a decline', () => assert.equal(
  run('decline', { outcome: 'REJECTED_BEFORE_INCLUSION', rpcError: { message: 'TX_SPONSOR_X' } }, q(5n, 5n)), 'INCONCLUSIVE'));
test('control passes on exact debit', () => assert.equal(run('control', inc(ok), q(50n, 40n)), 'PASS'));
test('revert burn passes', () => assert.equal(run('revert-burn', inc({ ...ok, statusRaw: 0 }), q(50n, 40n)), 'PASS'));
test("touching another account's quota fails", () => assert.equal(run('control', inc(ok), q(50n, 40n, false)), 'FAIL'));

test('reused control needs no new debit', () => assert.equal(
  judge({ expect: 'control', approved: true, live: true, reused: true, step: inc(ok), quotas: q(50n, 50n) }).verdict, 'PASS'));
