# TradeReceipt

**Every crypto trade deserves a receipt.**

Discover the hidden cost of crypto trading through evidence-backed Solana swap receipts, historical CoinGecko execution comparisons and downloadable trading expense statements.

**CoinGecko API × Superteam — Long Tail Solana Hackathon | Trading & Financial Markets**

[![Live application](https://img.shields.io/badge/Live_app-TradeReceipt-245743?style=flat-square)](https://tradereceipt.vercel.app/) [![Solana mainnet](https://img.shields.io/badge/Solana-Mainnet-7655CA?style=flat-square)](https://solscan.io/tx/5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2) [![CoinGecko](https://img.shields.io/badge/CoinGecko-Analyst_API-508B31?style=flat-square)](#coingecko-is-the-market-intelligence-engine) [![Verification](https://img.shields.io/badge/Recorded_tests-16_passed-245743?style=flat-square)](docs/verification.md)

[**Launch TradeReceipt**](https://tradereceipt.vercel.app/) · [**Watch the official demo**](https://youtu.be/1iO9Iq9jPGM?si=FJr-1fRqr3NkSEkz) · [**Try TradeReceipt Connect**](https://tradereceipt.vercel.app/connect-example.html) · [**Inspect transaction evidence**](evidence/verified-trades.json) · [**Technical architecture**](docs/architecture.md)

[![TradeReceipt's live financial intelligence interface](docs/screenshots/hero-1440.png)](https://tradereceipt.vercel.app/)

> **Read-only mainnet release:** No wallet connection, transaction signing or custody. Historical execution differences are estimates, not additional charged fees, exact slippage or guaranteed avoidable losses. Statements cover analyzed supported trades, not complete account history.

## The problem

When you make a bank transfer, you get a receipt. When you trade crypto, understanding the financial result often means interpreting transaction instructions, token transfers, network fees and historical market prices across multiple tools.

A transaction can be transparent on-chain without being understandable to its owner. Even a wallet's net balance change may conceal the actual swap output when a transaction contains separate transfers or a different recipient.

TradeReceipt brings the evidence and market context together in a financial record that can be read, downloaded and reused.

## What makes TradeReceipt different

- **Evidence, not balance guesses.** Reconstruct one attributable Jupiter v6 economic swap from on-chain instructions and token transfers.
- **Historical context, not today's price.** Compare the execution against an appropriate completed historical CoinGecko candle for the exact token pair.
- **Fee ownership, not just fee visibility.** Distinguish the transaction network fee from the amount personally paid by the trader.
- **Financial records, not just charts.** Download individual receipts and build date-filtered trading expense statements with CSV and print-to-PDF exports.
- **Read-only by design.** Discover recent supported trades from a public address without wallet permissions.
- **Portable by design.** TradeReceipt Connect demonstrates how another application could display the same evidence-backed receipt.

## Explore the product in 60 seconds

| Experience | What to try |
| --- | --- |
| [Analyze a trade](https://tradereceipt.vercel.app/) | Paste the [genuine RBLX transaction](https://solscan.io/tx/5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2). |
| Historical intelligence | Inspect execution price, completed candle, estimated difference and source attribution. |
| Digital receipt | Download a PNG, copy or share a summary; optionally hide the public reference in the exported image. |
| Wallet discovery | Try public address `2TARvnkoKF3YCaQKMjSzmRKV4xQG4PnTcwyEAmoU5apM`. Recent results change with activity. |
| Trading Expense Statement | Analyze RBLX and [CMG](https://solscan.io/tx/4KV5S1xhgqdvmAwpqYuiDNC9nkU51fmoSZ8CkGLRjwLm6yP2EpLRfLN5L7WdobsFMDendeoUyykKYVNcW8SWJSPi), filter history and export a statement. |
| [TradeReceipt Connect](https://tradereceipt.vercel.app/connect-example.html?signature=5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2) | Open a working embedded receipt preview using the same analysis engine. |

## From transaction to financial record

1. **Provide a public reference.** Paste a signature, supported Solscan, Solana Explorer or SolanaFM link, or discover a recent supported swap.
2. **Reconstruct the trade.** Read Solana mainnet transaction evidence, identify attributable swap input and output and inspect the actual fee payer.
3. **Find market context.** Resolve the exact token pair and obtain a suitable completed historical CoinGecko candle.
4. **Generate the receipt.** Present verified transaction facts separately from estimated market differences and unavailable costs.
5. **Keep the record.** Download or share the receipt, retain deduplicated history in the browser and export analyzed trades as a statement.

![TradeReceipt showing a genuine RBLX swap and historical comparison](docs/screenshots/receipt-and-analysis.png)

## CoinGecko is the market intelligence engine

CoinGecko is not merely a ticker or chart provider. Its historical long-tail on-chain coverage enables the execution-quality comparison that distinguishes TradeReceipt from a transaction receipt generator.

| Integration | Product purpose |
| --- | --- |
| Authenticated Analyst / Pro API | Historical market intelligence and current reference prices. |
| Exact-mint pool discovery | Resolve the actual traded token pair rather than assuming ticker symbols identify assets. |
| Historical minute OHLCV | Obtain a completed pre-trade market reference in the correct quote-token units. |
| Historical hourly fallback | Retain a labeled comparison when a suitable minute observation is unavailable. |
| Timestamped live market prices | Supply the homepage market ticker, separate from historical execution comparisons. |

**Method:** Execution price = swap output ÷ swap input. Estimated difference = (execution price ÷ benchmark − 1) × 100%. A completed minute candle within ten minutes is preferred, with a completed hourly fallback within two hours. No suitable observation means no asserted comparison. Reversed pairs are normalized to the correct units.

<details>
<summary>Authenticated endpoints and fallback</summary>

CoinGecko Pro uses `https://pro-api.coingecko.com` and the server-side `x-cg-pro-api-key` header.

- `GET /api/v3/onchain/networks/solana/tokens/{mint}/pools`
- `GET /api/v3/onchain/networks/solana/pools/{pool}/ohlcv/minute`
- `GET /api/v3/simple/price`

Without a key or when the lookup fails, the app can use CoinGecko’s public GeckoTerminal API for mapping and candles. The receipt labels the provider.

</details>

[Financial methodology](docs/financial-methodology.md) · [Independent benchmark recalculation](evidence/independent-financial-audit.json)

## Solana evidence and architecture

Solana supplies the independently inspectable facts behind each receipt. The application uses mainnet RPC through Helius, with a labeled public RPC fallback. It reads `getTransaction` for instructions, token transfers, balances, signers, status and metadata fees, and `getSignaturesForAddress` for bounded recent wallet discovery.

The receipt engine distinguishes actual swap movements from unrelated transfers and checks the transaction fee payer. Ambiguous economic routes return partial or unsupported results rather than invented complete receipts.

```mermaid
flowchart TD
    U[Public signature or wallet address] --> W[TradeReceipt web application]
    W --> A[Next.js read-only API]
    A --> S[Solana mainnet RPC]
    S --> R[Swap reconstruction and fee attribution]
    R --> B[Historical benchmark engine]
    C[CoinGecko exact-pair pool and OHLCV] --> B
    B --> D[Evidence-backed receipt]
    R --> D
    D --> H[Local analyzed trade history]
    D --> P[PNG and sharing]
    H --> T[Decimal expense statement]
    T --> E[CSV and print PDF]
    D --> I[TradeReceipt Connect preview]
```

| Component | Technology |
| --- | --- |
| Application | Next.js, React, TypeScript |
| Transaction evidence | Solana mainnet RPC / Helius |
| Supported swap reconstruction | Jupiter v6 instructions and attributable token transfers |
| Market intelligence | CoinGecko Analyst / Pro API; labeled GeckoTerminal fallback |
| Financial precision | decimal.js |
| History and exports | Browser-local history, PNG, CSV and print-to-PDF |
| Integration proof | Read-only receipt API and embedded preview |
| Hosting | Vercel |

[Technical architecture](docs/architecture.md) · [Financial methodology](docs/financial-methodology.md)

## Proof, not promises

### A real execution-quality discovery

A genuine RBLX swap exchanged **68.993 RBLX for 5,162.5431 USDC**. The output went to a different address within the transaction, illustrating why a trader's net balance alone is insufficient.

| Evidence | Recorded result |
| --- | --- |
| Actual execution price | 74.82705637 USDC/RBLX |
| Completed CoinGecko minute reference | 94.93279382 USDC/RBLX |
| Historical reference close | 14 December 2026, 01:00 UTC — 23 seconds before the trade |
| Estimated execution difference | **−21.179%** |
| Network fee paid by trader | 0.000132739 SOL |

The estimated difference measures execution against a volatile historical reference. It does not establish an additional fee, exact slippage or an avoidable loss.

[Inspect the original Solana transaction](https://solscan.io/tx/5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2) · [Audit evidence](evidence/independent-financial-audit.json)

### Genuine mainnet examples

| Historical transaction | Observed trade | Transaction network fee | Historical comparison |
| --- | --- | --- | --- |
| [RBLX → USDC](https://solscan.io/tx/5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2) | 68.993 RBLX → 5,162.5431 USDC | 0.000132739 SOL | −21.179% |
| [CMG → USDC](https://solscan.io/tx/4KV5S1xhgqdvmAwpqYuiDNC9nkU51fmoSZ8CkGLRjwLm6yP2EpLRfLN5L7WdobsFMDendeoUyykKYVNcW8SWJSPi) | 65.15905 CMG → 2,477.057156 USDC | 0.000040599 SOL | −3.660% |
| [Launch → USDC](https://solscan.io/tx/4GphvPQfn9wP3A5UtFE1kqQrJFQxipbV1jLz6wKMfZh8ow3wcVYSduBku4XhkE9hVbkxNUtDfd5QLg23MQJoR9XT) | 250,871.647245 Launch → 0.518449 USDC | 0.000014831 SOL | Unavailable |
| [DOF → USDC](https://solscan.io/tx/vgtcMExxu8J3DxRgWFJWX1q5X5nuB72mbv3F3dwEZQWbVW1BQmyECtjWbjFd32UsWpeRvuHy7EjnFwsPmrHbB3v) | 27,544.090782 DOF → 6.168119 USDC | 0.00002231 SOL | Unavailable |

These are public transactions. RBLX and CMG traders paid their network fees. A different account paid for Launch and DOF, so those fees are excluded from personal totals. Comparisons use the last completed CoinGecko Pro minute close when available.

The current scope is one attributable Jupiter v6 swap. Ambiguous transfers or multiple economic routes can produce partial or unsupported results. Independently unprovable protocol fees remain unavailable. Wallet discovery is bounded and does not reconstruct complete account history.

[Verified trades](evidence/verified-trades.json) · [Independent recalculation](evidence/independent-financial-audit.json)

## Trading Expense Statements

TradeReceipt turns individual receipts into a reusable record of analyzed trading activity. History stays in the current browser and duplicate signatures are replaced rather than counted twice.

The verified RBLX and CMG examples total **0.000173338 SOL** in trader-paid network fees. Historical differences are presented separately; amounts are grouped by exact token mint, not combined across incompatible units. Launch and DOF network fees were paid by other accounts and are excluded from personal totals.

![Trading Expense Statement with date filters and export controls](docs/screenshots/trading-statement.png)

## TradeReceipt Connect

[**Open the working integration preview**](https://tradereceipt.vercel.app/connect-example.html) · [Embed instructions](docs/connect.md)

Connect demonstrates how a wallet or exchange could display an evidence-backed receipt after a supported swap using the same read-only analysis API. It is an implemented iframe integration proof, not an established partnership or production SDK.

## Verification and release evidence

The [15 December 2026 verification record](docs/verification.md) distinguishes recorded tests, production browser checks and genuine blockchain examples.

| Verification | Recorded result |
| --- | --- |
| Final audited regression suite | 16 passed, 0 failed |
| Production build | Passed |
| Targeted production dependency audit | 0 vulnerabilities reported |
| Financial recalculation | RBLX and CMG estimates confirmed using authenticated token-denominated CoinGecko candles and Decimal |
| Responsive browser acceptance | Seven widths, 360–1920 px; no horizontal overflow or page errors in recorded checks |
| Mobile navigation | All six destinations and Escape dismissal verified at four widths |
| Wallet discovery | Genuine supported CMG swap discovered within a 12-signature window during production checks |
| Receipt and statement export | PNG, CSV and print-friendly PDF verified |
| Financial hardening | Route attribution, separate fee ownership, decimal totals, reversed chart units and CSV safety corrections |

[Verification record](docs/verification.md) · [Build log](docs/build-log.md) · [Visual evidence](docs/screenshots) · [Official demo video](https://youtu.be/1iO9Iq9jPGM?si=FJr-1fRqr3NkSEkz) · [Demo walkthrough storyboard](docs/demo-storyboard.md)

## Run locally

Requirements: Node.js 20 or later, npm and network access to Solana and CoinGecko.

```sh
git clone https://github.com/sopskistar/TradeReceipt.git
cd TradeReceipt
npm ci
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `SOLANA_RPC_URL` | Complete private HTTPS mainnet RPC URL. Public Solana RPC is the fallback. |
| `COINGECKO_API_KEY` | CoinGecko Analyst or Pro key for authenticated market data. No extra mode variable is required. |

Run `npm run dev`, open [localhost:3000](http://localhost:3000) and select **View a real example**.

## Reproduce the tests

```sh
npm test
npm run build
npm audit --omit=dev --audit-level=moderate
npx playwright install chromium
```

With a local application running, use the browser verification scripts:

```sh
node scripts/verify-browser.mjs
node scripts/test-mobile-nav.mjs
node scripts/test-workspace-extras.mjs
node scripts/smoke-browser.mjs
```

The verification record documents the hosted checks; scripts supporting the base URL override can be directed to the public application with `TRADERECEIPT_BASE_URL=https://tradereceipt.vercel.app`.

[Verification and reproduction details](docs/verification.md)

## Security and release boundaries

- No private keys, wallet signatures, custody, automatic trades or custom smart contracts are required.
- Public transaction references are validated and allowlisted; arbitrary pasted URLs are not fetched.
- Provider credentials remain server-side. Never commit `.env.local`.
- Provider calls have timeouts; in-memory rate limits and caches are per instance, not globally persistent.
- Discovery scans up to 12 recent signatures and returns at most 10 results; it is not a full wallet indexer.
- Current reconstruction supports one attributable Jupiter v6 swap. Ambiguous routes may be partial or unsupported.
- Independently unprovable protocol fees remain unavailable. Priority fees are included in the metadata fee, not counted again.
- Historical comparisons are estimates, not guaranteed executable prices or causal claims about financial loss.
- Local history is not a synchronized account or complete financial statement. Public blockchain data remains public even when an exported image hides its reference.
- Recorded regression and financial checks do not constitute a formal third-party security certification.

## What's next

The long-term vision is **financial records infrastructure for the crypto economy**: broader exchange coverage, comprehensive wallet statements, independently verifiable documents, accounting-ready exports and portable receipt integrations.

The individual receipt offers immediate utility. Statements provide a reason to return. Connect demonstrates a potential distribution channel through wallets and exchanges. API access, commercial integrations and subscription services are future business hypotheses, not demonstrated revenue or adoption.

[Product roadmap](docs/roadmap.md)

---

Built for the **CoinGecko API × Superteam Long Tail Solana Hackathon — Trading & Financial Markets**.

[Live application](https://tradereceipt.vercel.app/) · [**Official demo video**](https://youtu.be/1iO9Iq9jPGM?si=FJr-1fRqr3NkSEkz) · [TradeReceipt Connect](https://tradereceipt.vercel.app/connect-example.html) · [Source and evidence](evidence/verified-trades.json)
