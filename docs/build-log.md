# Build log

- 14 Dec 2026: inspected a nearly empty repository and verified the official track rules.
- Probed Solana public RPC and CoinGecko on-chain endpoints. No Analyst key was present. An initial unauthenticated CoinGecko pool lookup worked for SOL, but the exact RBLX lookup and OHLCV returned 401. Public CoinGecko GeckoTerminal pool lookup and OHLCV worked. The final browser pass exposed the RBLX lookup regression; a fallback for pool mapping was added.
- Verified three mainnet Jupiter transactions. Naive signer net balances understated gross output where later transfers occurred. Added parsed transfer handling and recipient attribution.
- Built the Next.js analysis API, receipt workspace, downloadable image, local history, historical chart, hero receipt composition, moving verified records, financial flow section, and responsive styles.
- Ran deterministic financial tests and Chromium checks at seven viewport widths. Captured reference sites, app screenshots, and a continuous scroll recording. The initial browser pass found no page errors or horizontal overflow.
- Significant user direction: build a premium receipt-centered product with genuine data and an approval checkpoint before official video production.
# Final continuation — 15 December 2026

- Independent financial audit: both input and output now come from one attributable Jupiter route; multiple transfer-bearing routes return partial. The first account key identifies fee payer. Launch and DOF have different fee payers and are excluded from personal fee aggregates. Statement sums use decimal.js; reversed benchmark chart values are inverted. Six new regression tests passed, bringing the total to 16.
- CoinGecko Pro's documented `currency=token` parameter returns quote-token prices; exact-pair RBLX and CMG completed minute candles were independently recalculated and confirmed. Added genuine CMG RPC fixture and audit evidence.
- Added a read-only static TradeReceipt Connect iframe proof using the existing analysis API. Verified genuine RBLX data rendered inside an iframe locally. The official video phase was canceled at the user's request; the demo storyboard remains a handoff document.

- Recovered uncommitted provider work after the interruption. The local `.env.local` Helius line lacked `SOLANA_RPC_URL=`; corrected the name without printing the endpoint. A subsequent provider diagnostic returned HTTP 200 from Helius for RBLX and from CoinGecko Pro for the exact RBLX/USDC pool and historical minute candles.
- Confirmed the existing production deployment recovered transaction analysis after the Vercel RPC variable correction. It still served the previous public hourly benchmark at that point, so the authenticated path was integrated into the updated application.
- Added server-side authenticated CoinGecko Pro exact-pair minute-candle lookup with labeled GeckoTerminal fallback, bounded RPC public fallback, wallet discovery, live market quotes, rolling counters, and a local Trading Expense Statement.
- Corrected the stale hardcoded Launch hero output to the verified 0.518449 USDC. Added the genuine CMG Pro minute-candle receipt. Preserved the site's established design.
- Added accessible mobile navigation and a compact transaction input placeholder. Verified every menu destination at 360, 390, 430, and 768 px.
- Prepared the official demo storyboard and narration draft. No official video or voiceover was created; frontend approval remains required.
- Pushed commit `a017b87` to `sopskistar/TradeReceipt` main. The existing public Vercel site updated automatically and passed signed-out production receipt, wallet, statement, ticker, mobile navigation, and export tests. The current Vercel CLI login is in another project scope and cannot inspect TradeReceipt's private deployment identifier; no duplicate project was created.
