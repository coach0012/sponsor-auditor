# Sponsor Auditor (Track 2: diagnostics CLI)

Stress-tests a sponsor contract before its owner funds it, on Pharos Atlantic (chain 688689).
It runs eight checks: stranger (C), identity spoof, wrong target, wrong selector, non-zero value,
gas over cap, revert quota burn, and an honest-user control (B).
A check passes only on positive evidence. Timeouts, RPC errors and unproven declines are INCONCLUSIVE.

## Install into the starter kit
    git clone https://github.com/code-tsao/pharos-sponsored-tx-challenge-starter-kit && cd pharos-sponsored-tx-challenge-starter-kit
    npm ci && cp .env.example .env     # add RPC URL and testnet keys for A, B, C
    unzip -o /path/to/sponsor-auditor.zip && bash install.sh

## Run
    npm run test:auditor     # offline verdict tests
    ./lab preflight          # budgets and vault health (kit command)
    npm run audit            # dry run: asks willPay via eth_call, sends nothing
    npm run audit:live       # real 0x53 transactions: spends quota and some gas
    ./lab proof-pack         # secret scan + SUBMISSION_PROOF.md with every receipt

Output: `evidence/live/REPORT.md` and `audit.json` (start and end quota snapshots, decisions, receipts, who paid).
Costs on ChallengeSponsor: A spends about 0.0006 PROS on the reverting probe; B's control is sent once
and reused from `evidence/b-control.json`. Declined transactions are included on-chain and the sender pays their gas.

## Two kinds of evidence
- Preflight decision: the dry run records inputs, willPay result and the sponsor's reason.
- On-chain evidence: the live run records receipts, sender balance deltas and quota reads before and after each check.

## Audit another sponsor
Copy `profiles/challenge.json`, edit it, then `npm run audit -- --profile profiles/mine.json`.
The sponsor must implement `willPay(PaymentContext)` and `remainingBudgetWei(address)`.
Accounts: A has budget, B has budget, C has none.

## Limits
- The concurrent last-slot race (bonus C) is not covered.
- Live proof for custom sponsors needs the RPC to expose traces, or an unchanged-quota reading.

## Credit
The 0x53 encoder, RPC client, gas sizer and receipt forensics come from the official starter kit.
The test matrix, verdict engine, generic willPay dry run, profiles and report are this project.
