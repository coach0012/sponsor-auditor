# Sponsor Auditor for Pharos (Track 2: diagnostics CLI)

A command-line tool that stress-tests a gas sponsor before its owner funds it. It plays the roles of
Accounts A, B and C against a sponsor on Pharos Atlantic (chain 688689) and reports what the sponsor
really does, with receipts, quota reads and fee attribution as proof.

Built on the official starter kit (this repository is a fork of it; the original README is in `docs/KIT_README.md`).

## The eight checks

| # | Check | Expected |
| --- | --- | --- |
| 1 | Zero-quota account C asks for gas | declined |
| 2 | C claims A's identity through `payerData` | declined |
| 3 | A calls a target that is not allowed | declined |
| 4 | A calls a function that is not allowed | declined |
| 5 | A attaches non-zero value | declined |
| 6 | A asks for gas above the cap | declined |
| 7 | A sends a call that reverts | approved, quota still spent |
| 8 | B sends a normal call (control) | succeeds, sender pays 0 |

A check passes only on positive evidence. Timeouts, RPC errors and unproven declines are reported as
INCONCLUSIVE, never as a pass. A bad request that spends quota, or any check that moves another
account's quota, is a FAIL.

## Two kinds of evidence

- **Preflight decision (`npm run audit`)**: asks the sponsor's `willPay` through `eth_call` and records the
  inputs, the decision and the sponsor's reason. Sends nothing. Output: `evidence/dry-run/`.
- **On-chain evidence (`npm run audit:live`)**: sends real type-0x53 transactions and records receipts,
  sender balance changes and quota reads before and after each step. Output: `evidence/live/`.

## Reproduce

Needs Node 18.18+ and three testnet keys: A and B with budget on ChallengeSponsor, C with none.

    npm ci
    cp .env.example .env          # set PHAROS_RPC_URL, PHAROS_CHALLENGE_SPONSOR, PRIVATE_KEY_A/B/C
    npm run test:auditor          # 8 offline verdict tests
    ./lab preflight               # budgets and vault health
    npm run audit                 # dry run, sends nothing
    npm run audit:live            # spends about 0.0006 PROS of A's quota and 0.0005 PROS of B's, once
    ./lab proof-pack              # secret scan and SUBMISSION_PROOF.md

Do not rerun `audit:live` needlessly: each run spends A's quota again. B's control is sent once and reused
from `evidence/b-control.json`. Never commit `.env`.

## Results (live run, 2026-12-16)

8 of 8 passed. The six invalid requests were declined by the sponsor and consumed no quota. The reverting
call still debited A by 0.0006 PROS. B's control succeeded and B paid nothing.
See `FEE_ATTRIBUTION.md` for the quota table, who paid each fee and all transaction hashes, and
`evidence/live/REPORT.md` for the generated report.

## Audit another sponsor

Copy `profiles/challenge.json`, edit it, and run `npm run audit -- --profile profiles/yours.json`.
The sponsor must implement `willPay(PaymentContext)` and `remainingBudgetWei(address)`.

## Limits

- The concurrent last-slot race (bonus C) is not covered.
- For sponsors other than ChallengeSponsor, live proof of a decline needs the RPC to expose traces, or an unchanged-quota reading.
- The tool reports behaviour; it does not claim any vulnerability. Revert quota burn is documented protocol behaviour.

## Credit

The 0x53 encoder, RPC client, gas sizer and receipt forensics are from the official
`code-tsao/pharos-sponsored-tx-challenge-starter-kit`. The test matrix, verdict engine (`audit/judge.mjs`),
generic `willPay` dry run, profiles and reports (`audit/`, `profiles/`, `test/auditor.judge.test.mjs`) are this project.
