# Submission Boundary & Fee Attribution Proof

- **Environment**: Pharos Atlantic Testnet (Chain ID `688689`)
- **Secret Scan**: Passed configured-key and assignment checks
- **Attribution Method**: Per-transaction `0x53` envelope, `receipt.gasUsed * effectiveGasPrice`, sender balance delta, and decoded Payer policy logs (independent of shared Vault balance noise).

## Confirmed On-Chain Transactions

| Step / Boundary | Type | Receipt Status | Sender | Actual Gas Fee | Fee Bearer | Explorer Link |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `audit/stranger` | `0x53` | REVERTED (0x0) | `0x60471b45...` | `0.000028612 PROS` | Sender (0x60471b45D4Ab9BE172dEa15A7CfD04C919F59441) | [0xb72fdc361c...](https://atlantic.pharosscan.xyz/tx/0xb72fdc361cee1dfc3afda09a40cbdf1d5e055a62076f7ba27555ce4b4334249a) |
| `audit/spoof` | `0x53` | REVERTED (0x0) | `0x60471b45...` | `0.00002898 PROS` | Sender (0x60471b45D4Ab9BE172dEa15A7CfD04C919F59441) | [0x987b2cd987...](https://atlantic.pharosscan.xyz/tx/0x987b2cd9878ea0a8e58db08c6ece72114ae8b73290c58d5bfe516b5cf1e1584a) |
| `audit/wrong-target` | `0x53` | REVERTED (0x0) | `0x5C791aDF...` | `0.00002737 PROS` | Sender (0x5C791aDF1f5cE5D28d47c241c321F1769de79821) | [0x66b272ace5...](https://atlantic.pharosscan.xyz/tx/0x66b272ace52d10c9fd63d808997ee583602986d11e1636cd0cd6f7d62faf7d9d) |
| `audit/wrong-selector` | `0x53` | REVERTED (0x0) | `0x5C791aDF...` | `0.000027983 PROS` | Sender (0x5C791aDF1f5cE5D28d47c241c321F1769de79821) | [0xb68b599c8f...](https://atlantic.pharosscan.xyz/tx/0xb68b599c8f6c5f100fb791b0645d847fea2b73eb307321b75b834bbd0d23d749) |
| `audit/value` | `0x53` | REVERTED (0x0) | `0x5C791aDF...` | `0.000027399 PROS` | Sender (0x5C791aDF1f5cE5D28d47c241c321F1769de79821) | [0xa1ddd70ecc...](https://atlantic.pharosscan.xyz/tx/0xa1ddd70ecc8611010a28786585e21b4911dd2c0c7c3102fde97b037ec93eed69) |
| `audit/gas-cap` | `0x53` | REVERTED (0x0) | `0x5C791aDF...` | `0.000028318 PROS` | Sender (0x5C791aDF1f5cE5D28d47c241c321F1769de79821) | [0x902a2deb8a...](https://atlantic.pharosscan.xyz/tx/0x902a2deb8ac9810ddad437d599708cdd0c69d606d136bf9a240e62bf6c316677) |
| `audit/revert-burn` | `0x53` | REVERTED (0x0) | `0x5C791aDF...` | `0.000034233 PROS` | Payer (0xfa219F1493D5ee63cEbC266327E40F0A299D431B) via SponsorRegistry | [0xe479b9da43...](https://atlantic.pharosscan.xyz/tx/0xe479b9da432dd5d855447cbd83e656d3df6fba69faa7f5015b3cacc270743191) |
| `audit/control-b` | `0x53` | SUCCESS (0x1) | `0xcD1Fa9B9...` | `0.000034266 PROS` | Payer (0xfa219F1493D5ee63cEbC266327E40F0A299D431B) via SponsorRegistry | [0xd7277c012d...](https://atlantic.pharosscan.xyz/tx/0xd7277c012d2de51ed2b55a947b045706e0cf84898899192eec87243e77ef851d) |

## Reproduction Commands

```bash
cp .env.example .env   # Reviewer populates held-back A / B / C test keys
npm ci
./lab preflight
npm run challenge:01 -- --broadcast
npm run challenge:02 -- --broadcast
```
