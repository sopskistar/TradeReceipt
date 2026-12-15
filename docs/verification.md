# Verification — 15 December 2026

## Providers and genuine data

- `node scripts/check-providers.mjs`: local `SOLANA_RPC_URL` was a complete HTTPS Helius mainnet endpoint; Helius returned HTTP 200 and the genuine RBLX transaction. CoinGecko Analyst authentication returned HTTP 200 for the exact-mint RBLX pool list and historical minute candles. The diagnostic prints no credential values.
- The local production API generated RBLX and CMG receipts using `CoinGecko Pro API` 1-minute completed candles. It also generated a verified Launch receipt with the historical comparison unavailable. CoinGecko Pro `simple/price` returned three timestamped market quotes.
- The public deployment at `https://tradereceipt.vercel.app/` returned HTTP 200 after commit `a017b87`. Its RBLX response used `CoinGecko Pro API` and a completed 1-minute benchmark. The public homepage showed the corrected 0.518449 USDC hero value and the mobile menu.

## Automated local results

- `npm test`: 16 passed, 0 failed. New regression cases cover unrelated same-token input transfers, multiple transfer-bearing Jupiter routes, fee-payer ownership, exact Decimal statement totals, genuine CMG reconstruction, and reversed chart units.
- `npm run build`: passed on Next.js 15.5.29; homepage first-load JavaScript 120 kB as reported by the build, not a measured performance score.
- `npm audit --omit=dev --audit-level=moderate`: 0 vulnerabilities.
- `node scripts/smoke-browser.mjs`: genuine Launch explorer link, 0.518449 USDC gross output, unavailable benchmark, deduplicated local history, copy, privacy option, 148,362-byte PNG, share fallback, invalid input, reduced-motion CSS, and no page errors passed.
- `node scripts/verify-browser.mjs`: 1920, 1440, 1280, 768, 430, 390, and 360 px had no horizontal overflow or page errors. RBLX receipts, charts, screenshots, PNG download, and continuous downward/upward desktop scroll recording succeeded.
- `node scripts/test-mobile-nav.mjs`: all six destinations, Escape dismissal, compact mobile placeholder, zero overflow and zero page errors passed at 360, 390, 430, and 768 px.
- `node scripts/test-workspace-extras.mjs`: 3 CoinGecko market quotes, 2 discovered complete wallet swaps, RBLX and CMG receipts, 2 unique analyzed trades, 0.000173338 SOL verified network fees, CSV download, and zero page errors passed.

## Production browser acceptance

- Signed-out Chromium at the public URL passed `scripts/test-mobile-nav.mjs`: all six destinations and Escape at 360, 390, 430, and 768 px, with no overflow or page errors.
- Signed-out Chromium passed `scripts/test-workspace-extras.mjs`: 3 live CoinGecko quotes, 1 supported CMG swap discovered in the most recent 12 public wallet signatures, authenticated RBLX and CMG receipt generation, 2 deduplicated analyzed trades, 0.000173338 SOL known fees, and a 793-byte CSV download. Earlier local scans found 2 supported swaps; RBLX later moved to position 13 as newer wallet activity arrived.
- Signed-out Chromium passed `scripts/smoke-browser.mjs`: genuine Launch explorer URL, 0.518449 USDC gross receipt output, unavailable historical comparison, receipt PNG download (148,362 bytes), copy/share fallback, privacy setting, duplicate prevention, invalid input, reduced-motion CSS, and zero page errors.
- Signed-out Chromium passed `scripts/verify-browser.mjs` at 1920, 1440, 1280, 768, 430, 390, and 360 px on the actual public deployment. Every viewport had zero horizontal overflow and zero page errors; the production recording scrolls continuously down and back up.
- A final signed-out Chromium check analyzed RBLX and Launch, confirmed both local history entries persisted after reload, filtered the statement to one 2026-12-14 trade with 0.000132739 SOL in known network fees, and generated a 42,651-byte print-friendly PDF. The statement remained visible in print mode while the site header was hidden.
- Independent public API checks returned HTTP 200 for RBLX and CMG with `CoinGecko Pro API` 1-minute benchmarks and no Solana public-RPC fallback; Launch returned HTTP 200 as a partial receipt without a benchmark. Neither configured credential value appeared in the public homepage HTML.

## Financial audit

RBLX: 68.993 RBLX → 5,162.5431 USDC; 132,739 lamports (0.000132739 SOL) network fee. CoinGecko Pro exact RBLX/USDC minute candle closed at 2026-12-14 01:00:00 UTC, 23 seconds before the trade. Reference 94.9327938170312 USDC/RBLX; actual 74.827056368037337121 USDC/RBLX; estimated difference −21.179%.

CMG: 65.15905 CMG → 2,477.057156 USDC; 40,599 lamports (0.000040599 SOL) network fee. CoinGecko Pro exact CMG/USDC minute candle closed at 2026-12-14 14:30:00 UTC, 32 seconds before the trade. Reference 39.459576 USDC/CMG; actual 38.015550502961599348 USDC/CMG; estimated difference −3.660%.

Launch: 250,871.647245 Launch → 0.518449 USDC; 14,831 lamports network fee. A later 0.1 USDC transfer changes the signer's net balance, so the parsed Jupiter route output is used. No defensible historical benchmark was found. DOF: 27,544.090782 DOF → 6.168119 USDC; 22,310 lamports network fee; later transfers explain the lower net balance. No benchmark is asserted.

The RBLX and CMG differences were independently recalculated with authenticated CoinGecko Pro `currency=token` candles and Decimal; the previous −21.179% and −3.660% estimates were confirmed. They are not separately charged fees, guaranteed avoidable losses, or causal claims. Priority fees are included in Solana's metadata fee; rent and unattributed protocol fees are not added as trading costs. RBLX and CMG traders paid their transaction fees. Launch and DOF used different fee-payer accounts, so their observed transaction fees are excluded from personal statement totals. Statement output amounts and estimated differences are grouped by exact mint rather than mixed across assets. See [independent audit](../evidence/independent-financial-audit.json).

## Security and limits

API credentials are server-side and `.env.local` is Git-ignored. Signature and explorer inputs are validated; the server never fetches arbitrary user URLs. Wallet discovery is capped at 12 recent signatures and 10 results. Provider calls use 10–11-second timeouts. In-memory rate limits and caches protect individual instances but are not globally persistent. The product requests no wallet signatures, private keys, or automatic transactions. Public Solana RPC fallback is labeled on receipts if the configured endpoint fails. A market failure returns verified trade facts with an unavailable comparison.

## Visual evidence

See [desktop hero](screenshots/hero-1440.png), [mobile hero](screenshots/hero-390.png), [RBLX receipt](screenshots/digital-receipt.png), [historical chart](screenshots/historical-chart.png), [cost breakdown](screenshots/cost-breakdown.png), [trading history](screenshots/trading-history.png), and [Trading Expense Statement](screenshots/trading-statement.png). The latest signed-out production continuous internal scroll recording is `docs/screenshots/page@f895a6008927f0a710e413faaf11a6bf.webm` (not the official demo).
