# TradeReceipt

**Discover the hidden cost of every crypto trade.**

Paste a supported Solana swap to see what changed hands, who paid the network fee and how the execution price compared with the market at the time.

[Open TradeReceipt](https://tradereceipt.vercel.app/) · [Try the embedded receipt](https://tradereceipt.vercel.app/connect-example.html?signature=5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2) · [Inspect the transaction](https://solscan.io/tx/5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2)

![TradeReceipt showing the RBLX swap, historical market comparison and downloadable receipt](docs/screenshots/receipt-and-analysis.png)

## Try one trade

Copy the [RBLX transaction link](https://solscan.io/tx/5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2) into **Analyze a trade**. No wallet connection or signature is required.

| Question | What the receipt shows |
| --- | --- |
| What did the swap produce? | 68.993 RBLX exchanged for 5,162.5431 USDC. The output went to a different address within the transaction, so the trader’s net balance alone would miss it. |
| Who paid the fee? | The trader paid **0.000132739 SOL** in network fees. |
| How did the price compare? | The fill was 74.82705637 USDC per RBLX. The last completed one-minute close was 94.93279382 USDC per RBLX. |

The **−21.179%** estimate measures the difference from that volatile historical reference. It does not establish an additional fee, exact slippage or an avoidable loss.

## From one receipt to a statement

- **Receipt.** Paste a mainnet signature or a supported Solscan, Solana Explorer or SolanaFM link. Inspect token mints, open the source pool, download an image, copy a summary or share it. You can hide the public reference in the exported image.
- **Public wallet discovery.** Search up to 12 recent signatures for supported Jupiter swaps. Open a result to analyze it. History stays in this browser and repeat analyses replace duplicates.
- **Trading Expense Statement.** Filter analyzed trades by date and export CSV or print to PDF. The RBLX and CMG examples total **0.000173338 SOL** in trader-paid fees. Historical comparisons stay separate. The statement covers analyzed supported trades only.

![Two-trade Trading Expense Statement with date filters and export controls](docs/screenshots/trading-statement.png)

## How the receipt works

| Source | Role |
| --- | --- |
| Solana mainnet RPC | `getSignaturesForAddress` discovers recent signatures. `getTransaction` supplies status, time, signers, instructions, transfers, balances and the network fee. TradeReceipt follows the Jupiter route and checks the fee payer. |
| CoinGecko | The on-chain API maps token mints to an exact-pair pool and returns historical OHLCV. TradeReceipt compares the fill with a completed candle in the same units. Live ticker prices are separate. |

The browser sends a public reference to the Next.js `/api/analyze` endpoint. The server reconstructs the swap and enriches it with available market data. The resulting receipt powers the main view, image export, local history and embedded preview.

**Method.** Execution price = swap output ÷ swap input. Estimated difference = (execution price ÷ benchmark − 1) × 100%. A completed minute candle within ten minutes is preferred, with an hourly fallback within two hours. Without a suitable observation the comparison stays unavailable. Verified trade facts remain visible.

<details>
<summary>Provider endpoints and fallback</summary>

CoinGecko Pro uses `https://pro-api.coingecko.com` and the server-side `x-cg-pro-api-key` header.

- `GET /api/v3/onchain/networks/solana/tokens/{mint}/pools`
- `GET /api/v3/onchain/networks/solana/pools/{pool}/ohlcv/minute`
- `GET /api/v3/simple/price`

Without a key or when the lookup fails, the app can use CoinGecko’s public GeckoTerminal API for mapping and candles. The receipt labels the provider.

</details>

[Architecture](docs/architecture.md) · [Financial methodology](docs/financial-methodology.md)

## TradeReceipt Connect

[Open the working preview](https://tradereceipt.vercel.app/connect-example.html) · [Embed instructions](docs/connect.md)

Connect shows how a wallet or exchange could display a receipt immediately after a swap using the same read-only API. The iframe is an integration proof. No third-party partnership or production SDK is claimed. The [roadmap](docs/roadmap.md) covers broader wallet statements and verifiable records.

## Historical examples and coverage

| Historical transaction | Observed trade | Transaction network fee | Historical comparison |
| --- | --- | --- | --- |
| [RBLX → USDC](https://solscan.io/tx/5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2) | 68.993 RBLX → 5,162.5431 USDC | 0.000132739 SOL | −21.179% |
| [CMG → USDC](https://solscan.io/tx/4KV5S1xhgqdvmAwpqYuiDNC9nkU51fmoSZ8CkGLRjwLm6yP2EpLRfLN5L7WdobsFMDendeoUyykKYVNcW8SWJSPi) | 65.15905 CMG → 2,477.057156 USDC | 0.000040599 SOL | −3.660% |
| [Launch → USDC](https://solscan.io/tx/4GphvPQfn9wP3A5UtFE1kqQrJFQxipbV1jLz6wKMfZh8ow3wcVYSduBku4XhkE9hVbkxNUtDfd5QLg23MQJoR9XT) | 250,871.647245 Launch → 0.518449 USDC | 0.000014831 SOL | Unavailable |
| [DOF → USDC](https://solscan.io/tx/vgtcMExxu8J3DxRgWFJWX1q5X5nuB72mbv3F3dwEZQWbVW1BQmyECtjWbjFd32UsWpeRvuHy7EjnFwsPmrHbB3v) | 27,544.090782 DOF → 6.168119 USDC | 0.00002231 SOL | Unavailable |

These are public transactions. RBLX and CMG traders paid their network fees. A different account paid for Launch and DOF, so those fees are excluded from personal totals. Comparisons use the last completed CoinGecko Pro minute close when available.

The current scope is one attributable Jupiter v6 swap. Ambiguous transfers or multiple economic routes can produce partial or unsupported results. Independently unprovable protocol fees remain unavailable. Wallet discovery is bounded and does not reconstruct complete account history.

[Verified trades](evidence/verified-trades.json) · [Independent recalculation](evidence/independent-financial-audit.json)

## Run locally

Use Node.js 20 or later and network access to Solana and CoinGecko.

```sh
npm ci
cp .env.example .env.local
```

Set server-side values in `.env.local` before starting the app.

| Variable | Purpose |
| --- | --- |
| `SOLANA_RPC_URL` | Complete private HTTPS mainnet RPC URL. Public Solana RPC is the fallback. |
| `COINGECKO_API_KEY` | CoinGecko Analyst or Pro key for authenticated market data. No extra mode variable is required. |

Run `npm run dev`, open [localhost:3000](http://localhost:3000) and select **View a real example**.

## Verification and security

The [15 December 2026 verification record](docs/verification.md) reports 16 passing tests, a successful production build and zero reported production dependency vulnerabilities in that audit. Reproduce the checks with `npm test`, `npm run build` and `npm audit --omit=dev --audit-level=moderate`.

Inputs are allowlisted. The server never fetches arbitrary pasted URLs. Provider credentials stay server-side. Requests have timeouts and per-instance rate limits. The app requires no private key, smart contract, database or transaction signing.

The Chromium verification scripts are `scripts/verify-browser.mjs`, `scripts/test-mobile-nav.mjs`, `scripts/test-workspace-extras.mjs`, and `scripts/smoke-browser.mjs`. Set `TRADERECEIPT_BASE_URL=https://tradereceipt.vercel.app` to run the latter three against production. Current results and limitations are in [verification](docs/verification.md), with screenshots in [docs/screenshots](docs/screenshots).

[Homepage screenshot](docs/screenshots/hero-1440.png) · [All screenshots](docs/screenshots)
