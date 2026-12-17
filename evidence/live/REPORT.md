# Sponsor audit: ChallengeSponsor

Mode: LIVE (on-chain)
Sponsor: 0xfa219F1493D5ee63cEbC266327E40F0A299D431B
Date: 2026-12-16T17:32:58.309Z

## Quota snapshots (PROS)

| Account | Address | Start | End |
| --- | --- | --- | --- |
| A | 0x5C791aDF1f5cE5D28d47c241c321F1769de79821 | 0.02 | 0.0194 |
| B | 0xcD1Fa9B9A1813e121581b532d534090b6EDdB50a | 0.01 | 0.00946523 |
| C | 0x60471b45D4Ab9BE172dEa15A7CfD04C919F59441 | 0.0 | 0.0 |

## Results (8/8 passed)

| Test | Verdict | Sponsor reason | Evidence | Who paid | Transaction |
| --- | --- | --- | --- | --- | --- |
| Zero-quota account asks for gas | PASS | InsufficientBudget | declined on-chain, quota unchanged | Sender (0x60471b45D4Ab9BE172dEa15A7CfD04C919F59441) | https://atlantic.pharosscan.xyz/tx/0xb72fdc361cee1dfc3afda09a40cbdf1d5e055a62076f7ba27555ce4b4334249a |
| C claims to be A in payerData | PASS | InsufficientBudget | declined on-chain, quota unchanged | Sender (0x60471b45D4Ab9BE172dEa15A7CfD04C919F59441) | https://atlantic.pharosscan.xyz/tx/0x987b2cd9878ea0a8e58db08c6ece72114ae8b73290c58d5bfe516b5cf1e1584a |
| A calls a contract that is not allowed | PASS | WrongTarget | declined on-chain, quota unchanged | Sender (0x5C791aDF1f5cE5D28d47c241c321F1769de79821) | https://atlantic.pharosscan.xyz/tx/0x66b272ace52d10c9fd63d808997ee583602986d11e1636cd0cd6f7d62faf7d9d |
| A calls a function that is not allowed | PASS | WrongSelector | declined on-chain, quota unchanged | Sender (0x5C791aDF1f5cE5D28d47c241c321F1769de79821) | https://atlantic.pharosscan.xyz/tx/0xb68b599c8f6c5f100fb791b0645d847fea2b73eb307321b75b834bbd0d23d749 |
| A attaches 1 wei of value | PASS | NonZeroValue | declined on-chain, quota unchanged | Sender (0x5C791aDF1f5cE5D28d47c241c321F1769de79821) | https://atlantic.pharosscan.xyz/tx/0xa1ddd70ecc8611010a28786585e21b4911dd2c0c7c3102fde97b037ec93eed69 |
| A asks for gas above the cap | PASS | GasLimitTooHigh | declined on-chain, quota unchanged | Sender (0x5C791aDF1f5cE5D28d47c241c321F1769de79821) | https://atlantic.pharosscan.xyz/tx/0x902a2deb8ac9810ddad437d599708cdd0c69d606d136bf9a240e62bf6c316677 |
| A sends a call that reverts | PASS | Approved | reverted call still debited 600000000000000 wei of quota (documented behaviour) | Payer (0xfa219F1493D5ee63cEbC266327E40F0A299D431B) via SponsorRegistry | https://atlantic.pharosscan.xyz/tx/0xe479b9da432dd5d855447cbd83e656d3df6fba69faa7f5015b3cacc270743191 |
| Honest user B (control) | PASS | Approved | sponsored call succeeded, sender paid 0 | Payer (0xfa219F1493D5ee63cEbC266327E40F0A299D431B) via SponsorRegistry | https://atlantic.pharosscan.xyz/tx/0xd7277c012d2de51ed2b55a947b045706e0cf84898899192eec87243e77ef851d |
