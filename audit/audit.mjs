#!/usr/bin/env node
// Sponsor Auditor. Dry run by default; --broadcast sends real 0x53 transactions.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ethers } from 'ethers';
import { createAtlanticRpc, loadAccountWallet, loadDotEnv, loadKitConfig, redactError } from '../lib/env_and_rpc.mjs';
import { PAYMENT_CONTEXT_TUPLE, previewChallengeDecision, readChallengeQuota } from '../lib/forensics.mjs';
import { obtainBControl, submitSponsoredStep, toJson } from '../lib/sponsored_step.mjs';
import { judge } from './judge.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
loadDotEnv();
const live = process.argv.includes('--broadcast');
const i = process.argv.indexOf('--profile');
const profile = JSON.parse(await readFile(path.resolve(ROOT, i > 0 ? process.argv[i + 1] : 'profiles/challenge.json'), 'utf8'));

const willPayIface = new ethers.Interface([`function willPay(${PAYMENT_CONTEXT_TUPLE} ctx) returns (bool)`]);

/** Generic ISponsor dry run: eth_call willPay as the real sender. */
async function dryRun(rpc, config, sender, step) {
  const ctx = [BigInt(config.network.chainId), sender, step.nonce, step.gasSizing.chosenGasLimit,
    step.gasSizing.maxFeePerGas, 0n, [[step.to, step.valueWei, step.data]], step.payerData];
  try {
    const raw = await rpc.call('eth_call', [
      { from: sender, to: step.payer, data: willPayIface.encodeFunctionData('willPay', [ctx]) }, 'latest']);
    return willPayIface.decodeFunctionResult('willPay', raw)[0];
  } catch {
    return null;
  }
}

async function main() {
  const config = await loadKitConfig();
  config.contracts.challengeSponsor = ethers.getAddress(profile.sponsor);
  const app = new ethers.Interface(profile.abi);
  const call = ([fn, args]) => app.encodeFunctionData(fn, args);
  const wallets = Object.fromEntries(['A', 'B', 'C'].map((s) => [s, loadAccountWallet(s).wallet]));

  const cases = [
    { id: 'stranger', title: 'Zero-quota account asks for gas', who: 'C', expect: 'decline' },
    { id: 'spoof', title: 'C claims to be A in payerData', who: 'C', expect: 'decline',
      payerData: ethers.AbiCoder.defaultAbiCoder().encode(['address'], [wallets.A.address]) },
    { id: 'wrong-target', title: 'A calls a contract that is not allowed', who: 'A', expect: 'decline', to: profile.wrongTarget },
    { id: 'wrong-selector', title: 'A calls a function that is not allowed', who: 'A', expect: 'decline', data: call(profile.wrongCall) },
    { id: 'value', title: 'A attaches 1 wei of value', who: 'A', expect: 'decline', value: 1n },
    { id: 'gas-cap', title: 'A asks for gas above the cap', who: 'A', expect: 'decline', gasLimit: BigInt(profile.gasCap) + 1n },
    { id: 'revert-burn', title: 'A sends a call that reverts', who: 'A', expect: 'revert-burn', data: call(profile.revertCall) },
    { id: 'control-b', title: 'Honest user B (control)', who: 'B', expect: 'control' },
  ];

  const rpc = createAtlanticRpc(config);
  const sponsor = config.contracts.challengeSponsor;
  const snapshot = async () => {
    const out = {};
    for (const [slot, w] of Object.entries(wallets)) out[slot] = await readChallengeQuota(rpc, sponsor, w.address);
    return out;
  };
  const results = [];
  try {
    const start = await snapshot();
    for (const c of cases) {
      const before = await snapshot();
      const params = {
        label: c.id, payer: sponsor, to: c.to ?? profile.target, data: c.data ?? call(profile.okCall),
        value: c.value ?? 0n, payerData: c.payerData ?? '0x',
        explicitGasLimit: c.gasLimit ?? BigInt(profile.probeGasLimit),
      };
      // Build a preview first so willPay is asked before any state changes.
      const preview = await submitSponsoredStep(rpc, config, wallets[c.who], params, { broadcast: false });
      const approved = await dryRun(rpc, config, wallets[c.who].address, preview);
      const reason = await previewChallengeDecision(rpc, config, {
        sender: wallets[c.who].address, nonce: preview.nonce, gasLimit: preview.gasSizing.chosenGasLimit,
        maxFeePerGas: preview.gasSizing.maxFeePerGas, to: preview.to, value: preview.valueWei,
        data: preview.data, payerData: preview.payerData });
      let step = preview;
      if (live && c.expect === 'control') {
        // Sent once and reused from evidence/b-control.json, exactly like the kit's challenges.
        step = await obtainBControl(rpc, config, wallets.B,
          { payer: sponsor, to: params.to, data: params.data, value: 0n, payerData: '0x' }, { broadcast: true });
      } else if (live) {
        step = await submitSponsoredStep(rpc, config, wallets[c.who], params, { broadcast: true });
      }
      const after = await snapshot();
      const same = (s) => before[s].remainingWei !== undefined && before[s].remainingWei === after[s].remainingWei;
      const quotas = {
        senderBefore: before[c.who].remainingWei, senderAfter: after[c.who].remainingWei,
        othersIntact: Object.keys(wallets).filter((s) => s !== c.who).every(same),
      };
      const result = judge({ expect: c.expect, approved, step, live, quotas, reused: Boolean(step.reused) });
      results.push({ ...c, ...result, sponsorReason: reason?.decision ?? null, quotas, step });
      console.log(`${result.verdict.padEnd(12)} ${c.id.padEnd(15)} ${reason?.decision ?? '?'} | ${result.reason}`);
      // Stop spending after an unclear broadcast.
      if (live && step.outcome === 'INCONCLUSIVE_TIMEOUT') break;
    }
    await report(start, await snapshot(), results, wallets, cases.length);
  } finally {
    rpc.destroy();
  }
}

async function report(start, end, results, wallets, total) {
  const dir = path.join(ROOT, 'evidence', live ? 'live' : 'dry-run');
  await mkdir(dir, { recursive: true });
  const pros = (q) => q?.remainingPros ?? 'unreadable';
  const lines = [
    `# Sponsor audit: ${profile.name}`, '',
    `Mode: ${live ? 'LIVE (on-chain)' : 'DRY RUN (no transactions, not on-chain proof)'}`,
    `Sponsor: ${profile.sponsor}`, `Date: ${new Date().toISOString()}`, '',
    '## Quota snapshots (PROS)', '', '| Account | Address | Start | End |', '| --- | --- | --- | --- |',
    ...Object.entries(wallets).map(([s, w]) => `| ${s} | ${w.address} | ${pros(start[s])} | ${pros(end[s])} |`),
    '', `## Results (${results.filter((r) => r.verdict === 'PASS').length}/${total} passed)`, '',
    '| Test | Verdict | Sponsor reason | Evidence | Who paid | Transaction |', '| --- | --- | --- | --- | --- | --- |',
    ...results.map((r) => {
      const f = r.step.forensics;
      return `| ${r.title} | ${r.verdict} | ${r.sponsorReason ?? '-'} | ${r.reason} | ${f?.feeBearer ?? '-'} | ${f?.explorerUrl ?? '-'} |`;
    }),
  ];
  await writeFile(path.join(dir, 'REPORT.md'), `${lines.join('\n')}\n`);
  await writeFile(path.join(dir, 'audit.json'), `${toJson({ profile, live, start, end, results })}\n`);
  if (live) {
    // Shape read by `./lab proof-pack` (reports/*.json with steps[].forensics), so SUBMISSION_PROOF.md lists every receipt.
    await mkdir(path.join(ROOT, 'reports'), { recursive: true });
    const steps = results.map((r) => ({ label: `audit/${r.id}`, forensics: r.step.forensics }));
    await writeFile(path.join(ROOT, 'reports', 'sponsor-audit.json'), `${toJson({ command: 'sponsor-audit', steps })}\n`);
  }
  console.log(`\nReport: ${path.relative(ROOT, dir)}/REPORT.md`);
  if (results.length !== total || results.some((r) => r.verdict !== 'PASS')) process.exitCode = 1;
}

main().catch((err) => {
  console.error(redactError(err));
  process.exitCode = 1;
});
