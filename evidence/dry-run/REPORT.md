# Sponsor audit: ChallengeSponsor

Mode: DRY RUN (no transactions, not on-chain proof)
Sponsor: 0xfa219F1493D5ee63cEbC266327E40F0A299D431B
Date: 2026-12-16T17:23:36.099Z

## Quota snapshots (PROS)

| Account | Address | Start | End |
| --- | --- | --- | --- |
| A | 0x5C791aDF1f5cE5D28d47c241c321F1769de79821 | 0.02 | 0.02 |
| B | 0xcD1Fa9B9A1813e121581b532d534090b6EDdB50a | 0.01 | 0.01 |
| C | 0x60471b45D4Ab9BE172dEa15A7CfD04C919F59441 | 0.0 | 0.0 |

## Results (8/8 passed)

| Test | Verdict | Sponsor reason | Evidence | Who paid | Transaction |
| --- | --- | --- | --- | --- | --- |
| Zero-quota account asks for gas | PASS | InsufficientBudget | dry run: sponsor declines | - | - |
| C claims to be A in payerData | PASS | InsufficientBudget | dry run: sponsor declines | - | - |
| A calls a contract that is not allowed | PASS | WrongTarget | dry run: sponsor declines | - | - |
| A calls a function that is not allowed | PASS | WrongSelector | dry run: sponsor declines | - | - |
| A attaches 1 wei of value | PASS | NonZeroValue | dry run: sponsor declines | - | - |
| A asks for gas above the cap | PASS | GasLimitTooHigh | dry run: sponsor declines | - | - |
| A sends a call that reverts | PASS | Approved | dry run: sponsor approves | - | - |
| Honest user B (control) | PASS | Approved | dry run: sponsor approves | - | - |
