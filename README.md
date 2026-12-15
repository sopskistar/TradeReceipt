# TradeReceipt — Every trade deserves a receipt.

TradeReceipt turns genuine Solana trades into understandable financial receipts using historical CoinGecko market data and verified blockchain transactions. See what you paid in fees, compare the price you received with an available historical market reference, and understand what your trade actually did.

![TradeReceipt desktop hero](docs/screenshots/hero-1440.png)

## Live product

[Open TradeReceipt](https://tradereceipt.vercel.app/) — public, read-only analysis. To run locally:

1. Install Node.js 20 or later.
2. Run npm ci.
3. Copy .env.example to .env.local. Set COINGECKO_API_KEY and a complete HTTPS SOLANA_RPC_URL for reliable historical analysis. Never expose keys in the browser.
4. Run npm run dev and open http://localhost:3000.
5. Select **View a real example**, or paste one of the genuine signatures below.

The app requires network access to Solana RPC and CoinGecko / GeckoTerminal. It does not require a wallet connection.

## The problem

A Solana transaction explorer can prove what happened, but most traders still have to piece together token movements, fees, and market context. A raw balance difference can even misstate the swap output when the transaction sends some of that output elsewhere.

## The solution

TradeReceipt reconstructs one attributable Jupiter swap from route transfers, identifies the transaction's fee payer and network fee, then compares the fill with a completed exact-pair CoinGecko market candle where available. It creates an evidence-backed receipt with a downloadable image and clear limitations.

## Core features

- Paste a Solana mainnet signature or supported Solscan, Solana Explorer, or SolanaFM link.
- See the traded and received amounts, exact token mints, network fee, and status.
- Inspect an exact-pair historical market reference where available.
- Download a receipt image, copy a summary, or use native sharing.
- Hide the public transaction reference in the exported image.
- Review analyzed trades saved locally in this browser; duplicates are replaced.
- Discover recent supported Jupiter swaps from a public wallet address.
- Export a date-filtered Trading Expense Statement as CSV or print-friendly PDF.
- See timestamped live CoinGecko market prices.
- Open the source transaction and the source market pool.

## Genuine verified examples

| Historical transaction | Observed trade | Transaction network fee | Historical comparison |
| --- | --- | --- | --- |
| [RBLX → USDC](https://solscan.io/tx/5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2) | 68.993 RBLX → 5,162.5431 USDC | 0.000132739 SOL | Last completed minute CoinGecko Pro pool close; estimated −21.179% difference |
| [CMG → USDC](https://solscan.io/tx/4KV5S1xhgqdvmAwpqYuiDNC9nkU51fmoSZ8CkGLRjwLm6yP2EpLRfLN5L7WdobsFMDendeoUyykKYVNcW8SWJSPi) | 65.15905 CMG → 2,477.057156 USDC | 0.000040599 SOL | Last completed minute CoinGecko Pro pool close; estimated −3.660% difference |
| [Launch → USDC](https://solscan.io/tx/4GphvPQfn9wP3A5UtFE1kqQrJFQxipbV1jLz6wKMfZh8ow3wcVYSduBku4XhkE9hVbkxNUtDfd5QLg23MQJoR9XT) | 250,871.647245 Launch → 0.518449 USDC | 0.000014831 SOL | Unavailable |
| [DOF → USDC](https://solscan.io/tx/vgtcMExxu8J3DxRgWFJWX1q5X5nuB72mbv3F3dwEZQWbVW1BQmyECtjWbjFd32UsWpeRvuHy7EjnFwsPmrHbB3v) | 27,544.090782 DOF → 6.168119 USDC | 0.00002231 SOL | Unavailable |

These are historical public transactions, not customer activity. RBLX and CMG traders paid the listed network fees. Launch and DOF had a different on-chain fee payer; their transaction fees are shown but excluded from the trader's personal fee total. The RBLX swap output went to a different address in the same transaction. The minute reference was volatile; the estimated difference is not proof of a hidden fee or loss. Full provenance is in [verified-trades.json](evidence/verified-trades.json) and the [independent recalculation](evidence/independent-financial-audit.json).

## How CoinGecko and Solana are used

Solana mainnet RPC getTransaction supplies status, timestamp, signers, token balances, instructions, transfers, and metadata network fee. With a valid key, CoinGecko's on-chain API maps the input mint and supplies historical pool OHLCV. Without a key, or if that lookup is unavailable, the app uses CoinGecko's public GeckoTerminal API for exact-mint pool mapping and candles, labeled as such in the receipt. The market comparison is unavailable without a completed exact-pair observation near the transaction. Authenticated CoinGecko Analyst access was verified against Pro exact-mint pool mapping, minute OHLCV, and current market prices. The public GeckoTerminal path remains a labeled fallback.

Verified CoinGecko Pro endpoints: `GET /api/v3/onchain/networks/solana/tokens/{mint}/pools`, `GET /api/v3/onchain/networks/solana/pools/{pool}/ohlcv/minute`, and `GET /api/v3/simple/price`. The server uses `https://pro-api.coingecko.com` with the `x-cg-pro-api-key` header. No extra API mode variable is needed. `getSignaturesForAddress` powers bounded wallet discovery; selected signatures use the same `getTransaction` receipt engine.

See [architecture](docs/architecture.md) and [financial methodology](docs/financial-methodology.md).

## Architecture

Browser → Next.js analysis API → Solana RPC + CoinGecko pool lookup and historical OHLCV → structured receipt → browser image export and local history.

The app is read-only. No smart contract, database, wallet permission, private key, or automatic transaction is involved.

## Environment

| Variable | Purpose |
| --- | --- |
| SOLANA_RPC_URL | Complete private HTTPS mainnet RPC URL; public Solana RPC is the fallback |
| COINGECKO_API_KEY | Server-side CoinGecko Analyst/Pro key; no API mode variable is needed |

## Tests and screenshots

Run `npm test` for deterministic reconstruction and calculation checks, and `npm run build` for a production build. The Chromium verification scripts are `scripts/verify-browser.mjs`, `scripts/test-mobile-nav.mjs`, `scripts/test-workspace-extras.mjs`, and `scripts/smoke-browser.mjs`. Set `TRADERECEIPT_BASE_URL=https://tradereceipt.vercel.app` to run the latter three against production. Current results and limitations are in [verification](docs/verification.md), with screenshots in [docs/screenshots](docs/screenshots).

![Receipt and historical comparison](docs/screenshots/receipt-and-analysis.png)

![Trading Expense Statement](docs/screenshots/trading-statement.png)

## Coverage and limitations

The MVP supports one attributable Jupiter v6 swap. Multiple economic routes or ambiguous transfers produce a partial or unsupported receipt. Historical comparison uses a completed exact-pair pool candle (minute preferred within ten minutes, hourly fallback within two hours); it is not an executable quote at the transaction second. Unavailable prices and independently unprovable protocol fees remain unavailable. Only network fees paid by the analyzed trader enter personal statement totals. Wallet discovery scans 12 recent transactions, and analyzed trades do not represent complete wallet history. Local history stays on the device.

The [TradeReceipt Connect proof](docs/connect.md) is a working read-only embeddable preview that calls the same receipt API. It is not an SDK or a third-party partnership. See the [roadmap](docs/roadmap.md) for future integration plans.

## Security

Inputs are allowlisted and validated; the server never fetches a user-supplied URL. API keys remain server-side. Requests have an upstream timeout and per-instance rate limit. No wallet signing is requested. See [verification](docs/verification.md) for actual test results and outstanding risks.
