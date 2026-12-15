# TradeReceipt — Every trade deserves a receipt.

TradeReceipt turns genuine Solana trades into understandable financial receipts using historical CoinGecko market data and verified blockchain transactions. See what you paid in fees, compare the price you received with an available historical market reference, and understand what your trade actually did.

![TradeReceipt desktop hero](docs/screenshots/hero-1440.png)

## Run the verified preview

No public deployment has been linked to this repository yet. Run the app locally:

1. Install Node.js 20 or later.
2. Run npm ci.
3. Copy .env.example to .env.local. Both credentials are optional; a private Solana RPC endpoint improves reliability. Never expose keys in the browser.
4. Run npm run dev and open http://localhost:3000.
5. Select **View a real example**, or paste one of the genuine signatures below.

The app requires network access to Solana RPC and CoinGecko / GeckoTerminal. It does not require a wallet connection.

## The problem

A Solana transaction explorer can prove what happened, but most traders still have to piece together token movements, fees, and market context. A raw balance difference can even misstate the swap output when the transaction sends some of that output elsewhere.

## The solution

TradeReceipt reconstructs supported Jupiter swaps from the transaction, identifies the actual network fee, looks up the exact token pair in CoinGecko's on-chain data, and compares the fill with the last completed hourly market candle where available. It creates an evidence-backed receipt with a downloadable image and clear limitations.

## Core features

- Paste a Solana mainnet signature or supported Solscan, Solana Explorer, or SolanaFM link.
- See the traded and received amounts, exact token mints, network fee, and status.
- Inspect an exact-pair historical market reference where available.
- Download a receipt image, copy a summary, or use native sharing.
- Hide the public transaction reference in the exported image.
- Review analyzed trades saved locally in this browser; duplicates are replaced.
- Open the source transaction and the source market pool.

## Genuine verified examples

| Historical transaction | Observed trade | Network fee | Historical comparison |
| --- | --- | --- | --- |
| [RBLX → USDC](https://solscan.io/tx/5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2) | 68.993 RBLX → 5,162.5431 USDC | 0.000132739 SOL | Last completed hourly CoinGecko GeckoTerminal pool close; estimated −21.179% difference |
| [Launch → USDC](https://solscan.io/tx/4GphvPQfn9wP3A5UtFE1kqQrJFQxipbV1jLz6wKMfZh8ow3wcVYSduBku4XhkE9hVbkxNUtDfd5QLg23MQJoR9XT) | 250,871.647245 Launch → 0.518449 USDC | 0.000014831 SOL | Unavailable |
| [DOF → USDC](https://solscan.io/tx/vgtcMExxu8J3DxRgWFJWX1q5X5nuB72mbv3F3dwEZQWbVW1BQmyECtjWbjFd32UsWpeRvuHy7EjnFwsPmrHbB3v) | 27,544.090782 DOF → 6.168119 USDC | 0.00002231 SOL | Unavailable |

These are historical public transactions, not customer activity. The RBLX swap output went to a different address in the same transaction. The hourly reference was volatile; the estimated difference is not proof of a hidden fee or loss. Full provenance is in [verified-trades.json](evidence/verified-trades.json).

## How CoinGecko and Solana are used

Solana mainnet RPC getTransaction supplies status, timestamp, signers, token balances, instructions, transfers, and metadata network fee. With a valid key, CoinGecko's on-chain API maps the input mint and supplies historical pool OHLCV. Without a key, or if that lookup is unavailable, the app uses CoinGecko's public GeckoTerminal API for exact-mint pool mapping and candles, labeled as such in the receipt. The market comparison is unavailable without a completed exact-pair observation near the transaction. Direct authenticated CoinGecko API access has not been verified in this environment and may be important for hackathon eligibility.

See [architecture](docs/architecture.md) and [financial methodology](docs/financial-methodology.md).

## Architecture

Browser → Next.js analysis API → Solana RPC + CoinGecko pool lookup and historical OHLCV → structured receipt → browser image export and local history.

The app is read-only. No smart contract, database, wallet permission, private key, or automatic transaction is involved.

## Environment

| Variable | Purpose |
| --- | --- |
| SOLANA_RPC_URL | Optional private HTTPS mainnet RPC; public Solana RPC is the fallback |
| COINGECKO_API_KEY | Optional server-side Demo or Pro/Analyst key |
| COINGECKO_API_TIER | Set to pro for Pro/Analyst; leave blank for Demo |

## Tests and screenshots

Run npm test for deterministic reconstruction and calculation checks, and npm run build for a production build. The Chromium verification script is at scripts/verify-browser.mjs and expects the local server on port 3000. Browser results are in [browser-results.json](docs/browser-results.json), with screenshots in [docs/screenshots](docs/screenshots).

![Receipt and historical comparison](docs/screenshots/receipt-and-analysis.png)

## Coverage and limitations

The MVP supports attributable Jupiter v6 swaps. Complex or ambiguous flows produce a partial or unsupported receipt. Historical comparison is based on the last completed hourly exact-pair pool candle no more than two hours before the trade; it is not an executable quote at the exact transaction second. Unavailable prices and independently unprovable protocol fees remain unavailable. Network fees are not added to the price difference, avoiding double counting. Manually analyzed trades do not represent complete wallet history. Local history stays on the device.

Current follow-up work: broader DEX coverage, independently attributable protocol fees, more robust multi-hop accounting, a dedicated RPC for production traffic, and additional historical market resolution with a CoinGecko Analyst key.

## Security

Inputs are allowlisted and validated; the server never fetches a user-supplied URL. API keys remain server-side. Requests have an upstream timeout and per-instance rate limit. No wallet signing is requested. See [verification](docs/verification.md) for actual test results and outstanding risks.
