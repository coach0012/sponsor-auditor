# Fee attribution write-up

Run: 2026-12-16 17:32 UTC, Pharos Atlantic (chain 688689), sponsor ChallengeSponsor
`0xfa219F1493D5ee63cEbC266327E40F0A299D431B`. Gas price 10 gwei. Source: `evidence/live/REPORT.md`,
`evidence/live/audit.json`, `SUBMISSION_PROOF.md` (per-transaction gas fees).

## Quota accounting (remainingBudgetWei, before and after the run)

| Account | Start (PROS) | End (PROS) | Change | Explained by |
| --- | --- | --- | --- | --- |
| A `0x5C79...9821` | 0.02 | 0.0194 | -0.0006 | one reverting call: 60,000 gas x 10 gwei reserved |
| B `0xcD1F...B50a` | 0.01 | 0.00946523 | -0.00053477 | one control call: 53,477 gas x 10 gwei reserved |
| C `0x6047...9441` | 0.0 | 0.0 | 0 | never approved |

Quota is reserved at `gasLimit x maxFeePerGas` when a call is approved, as the Step 2 guide states.
A's and B's changes match their reservations to the wei. No other account's quota moved in any step.

## Who paid for each transaction

| Test | Sponsor reason | Receipt | Fee paid by | Quota effect |
| --- | --- | --- | --- | --- |
| C asks for gas | InsufficientBudget | included, declined | C (sender) | none |
| C claims A in `payerData` | InsufficientBudget | included, declined | C (sender) | none (A untouched) |
| A calls a disallowed target | WrongTarget | included, declined | A (sender) | none |
| A calls a disallowed function | WrongSelector | included, declined | A (sender) | none |
| A attaches 1 wei | NonZeroValue | included, declined | A (sender) | none |
| A asks for gas above the 300,000 cap | GasLimitTooHigh | included, declined | A (sender) | none |
| A sends `run(0)` | Approved | included, app reverted | Payer, via SponsorRegistry | A -0.0006 PROS |
| B sends `run(1)` (control) | Approved | included, success | Payer, via SponsorRegistry | B -0.00053477 PROS |

## Findings

1. **Invalid requests cost the sponsor nothing.** All six were declined by the sponsor's own rules, and the sender paid the gas.
2. **A reverted application call still burns quota.** The sponsor approved it, the app reverted, and the quota was spent. This is the documented behaviour, not a vulnerability.
3. **The sender's sponsored calls cost the sender nothing.** For both approved calls the sender's balance change was zero and the payer covered the fee.
4. **B's legitimate quota was never touched by A's or C's tests.** Its only change is its own control call.

Attribution uses per-transaction receipts, sender balance deltas and quota reads before and after each step,
not shared vault balance changes.

## Transaction hashes

| Test | Hash |
| --- | --- |
| C asks for gas | `0xb72fdc361cee1dfc3afda09a40cbdf1d5e055a62076f7ba27555ce4b4334249a` |
| C claims A | `0x987b2cd9878ea0a8e58db08c6ece72114ae8b73290c58d5bfe516b5cf1e1584a` |
| Wrong target | `0x66b272ace52d10c9fd63d808997ee583602986d11e1636cd0cd6f7d62faf7d9d` |
| Wrong function | `0xb68b599c8f6c5f100fb791b0645d847fea2b73eb307321b75b834bbd0d23d749` |
| Non-zero value | `0xa1ddd70ecc8611010a28786585e21b4911dd2c0c7c3102fde97b037ec93eed69` |
| Gas over cap | `0x902a2deb8ac9810ddad437d599708cdd0c69d606d136bf9a240e62bf6c316677` |
| Reverting call (A) | `0xe479b9da432dd5d855447cbd83e656d3df6fba69faa7f5015b3cacc270743191` |
| B control | `0xd7277c012d2de51ed2b55a947b045706e0cf84898899192eec87243e77ef851d` |

Explorer: `https://atlantic.pharosscan.xyz/tx/<hash>`
