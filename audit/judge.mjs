// Pure verdict logic: no network, no keys. A test passes only on positive evidence.
const PROTOCOL_ERROR = /TX_SPONSOR_|TX_DECODE_FAILED|TX_GAS_PAYER_AUTH_NULL|TX_TYPE_NOT_SUPPORT|nonce/i;

/** expect: 'decline' | 'revert-burn' | 'control'. approved: willPay dry run (true/false/null). */
export function judge({ expect, approved, step, live, quotas, reused = false }) {
  const res = (verdict, reason) => ({ verdict, reason });
  if (!live) {
    if (approved === null) return res('INCONCLUSIVE', 'willPay dry run failed');
    const said = `dry run: sponsor ${approved ? 'approves' : 'declines'}`;
    return approved === (expect !== 'decline') ? res('PASS', said) : res('FAIL', `${said}, expected the opposite`);
  }
  if (step.outcome === 'INCONCLUSIVE_TIMEOUT') return res('INCONCLUSIVE', 'no receipt before timeout');

  const f = step.forensics;
  const { senderBefore, senderAfter, othersIntact } = quotas;
  if (senderBefore === undefined || senderAfter === undefined) return res('INCONCLUSIVE', 'quota unreadable');
  if (!othersIntact) return res('FAIL', "another account's quota changed or was unreadable");
  const debit = BigInt(senderBefore) - BigInt(senderAfter);

  if (expect === 'decline') {
    if (debit > 0n) return res('FAIL', 'invalid request consumed quota');
    if (step.outcome === 'INCLUDED' && f?.sponsorApproved === false) return res('PASS', 'declined on-chain, quota unchanged');
    if (step.outcome === 'INCLUDED' && f?.sponsorApproved === true) return res('FAIL', 'sponsor approved an invalid request');
    if (step.outcome === 'REJECTED_BEFORE_INCLUSION' && approved === false && !PROTOCOL_ERROR.test(step.rpcError?.message ?? '')) {
      return res('PASS', 'refused before inclusion, quota unchanged (no transaction)');
    }
    return res('INCONCLUSIVE', step.rpcError?.message ?? 'decline not proven');
  }

  if (step.outcome !== 'INCLUDED') return res('INCONCLUSIVE', step.rpcError?.message ?? 'not included');
  if (f?.senderDeltaWei === null || f?.senderDeltaWei === undefined) return res('INCONCLUSIVE', 'sender balance delta unavailable');
  const wantStatus = expect === 'control' ? 1 : 0;
  if (f.type !== '0x53' || f.statusRaw !== wantStatus) return res('FAIL', `unexpected receipt: type ${f.type}, status ${f.statusRaw}`);
  if (BigInt(f.senderDeltaWei) !== 0n) return res('FAIL', 'sender paid gas');
  // A reused control was paid for in an earlier run, so this run's quota delta is zero by design.
  if (!reused && debit !== BigInt(step.gasSizing?.upfrontReserveWei)) return res('FAIL', `quota debit ${debit} wei differs from reservation`);
  return res('PASS', expect === 'control'
    ? 'sponsored call succeeded, sender paid 0'
    : `reverted call still debited ${debit} wei of quota (documented behaviour)`);
}
