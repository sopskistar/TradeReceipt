# Verification

Final local production verification: 15 December 2026. The publicly hosted deployment remains unverified.

## Automated results

- npm test: 8 financial and parsing tests passed, 0 failed. Tests use saved genuine Solana RPC responses plus isolated synthetic error/candle cases.
- npm run build: passed on Next.js 15.5.29. Reported first-load JavaScript for the homepage: 117 kB. This is a build statistic, not a measured page-performance score.
- npm audit --omit=dev --audit-level=moderate: 0 reported vulnerabilities after the patched PostCSS override.
- node scripts/verify-browser.mjs: Chromium loaded the production build at 1920, 1440, 1280, 768, 430, 390, and 360 px. At each width, document scroll width equaled viewport width and no page errors were recorded. The 1440 and 390 px runs generated the genuine RBLX receipt; the 1440 px run downloaded a PNG. The script recorded continuous downward and upward scrolling at 1440 px.
- node scripts/smoke-browser.mjs: passed a genuine Launch Solscan link, output reconstruction (0.518449 USDC), missing-market state, duplicate history count, copied summary, hidden reference in image, 148,119-byte PNG download, native-share fallback, invalid input, reduced-motion CSS, and no page errors.

The final [desktop hero](screenshots/hero-1440.png), [mobile hero](screenshots/hero-390.png), [RBLX receipt](screenshots/digital-receipt.png), [mobile receipt](screenshots/mobile-receipt.png), [historical chart](screenshots/historical-chart.png), [cost section](screenshots/cost-breakdown.png), and [local history](screenshots/trading-history.png) were captured after the CoinGecko/GeckoTerminal fallback fix. The latest continuous internal recording is [the Chromium scroll recording](screenshots/page@688ae976c2ee3bcbbd1b82f2f91b4423.webm). This is not the official narrated hackathon demo.

## Financial audit

RBLX: Solana RPC returned 68.993 RBLX out, 5,162.5431 USDC to the recipient, and a 132,739-lamport network fee. CoinGecko GeckoTerminal returned the exact RBLX/USDC pool. The last completed hourly candle ended 2026-12-14 01:00:00 UTC; the transaction was 23 seconds later. Reference rate: 94.9327938170312 USDC/RBLX. Execution rate: 74.827056368037337121 USDC/RBLX. Difference: −21.179%. The current-hour candle is excluded. The difference is a historical estimate, not a separately charged fee or causal claim.

Launch: 250,871.647245 Launch → 0.518449 USDC; network fee 14,831 lamports. The gross output is read from a parsed Jupiter route transfer. A later 0.1 USDC transfer changes the signer's net balance but is not subtracted from the swap output. No defensible historical benchmark was found, so the comparison stays unavailable.

DOF: 27,544.090782 DOF → 6.168119 USDC; network fee 22,310 lamports. The output comes from a parsed Jupiter route transfer; later transfers totaling 0.99 USDC explain the lower net balance change. No historical benchmark is asserted.

Priority fees are included in Solana's total transaction fee. Rent is not classified as a permanent trading expense. No protocol fee or combined economic cost is invented. Failed and unsupported transaction handling is covered by deterministic tests; a genuine failed mainnet example was not captured.

## Security and limits

The route validates base58-like signatures and only three known HTTPS explorer hosts. It never fetches user-provided URLs. Upstream calls have 11-second timeouts and the API has a 12-request-per-minute in-memory per-IP limit. Private keys and wallet signing are not used. Environment files are Git-ignored; no secret values were found or recorded. CoinGecko API authentication is server-side but untested without a key. The public CoinGecko API returned 401 for RBLX pool lookup; the observed RBLX candle came from the labeled CoinGecko GeckoTerminal public fallback. This may be a hackathon sponsor-eligibility risk until an authorized CoinGecko API key is configured and the authenticated path is verified.

Only Jupiter v6 swaps with sufficiently attributable movements are supported. The rate limit is per server instance. The public Solana RPC and free market provider have availability and rate-limit constraints. No publicly hosted production smoke test has been completed.
