# Research and validation

Checked 14 December 2026. Verified findings cite an accessible source; assumptions remain untested with users.

## Hackathon

The [official Trading & Financial Markets listing](https://superteam.fun/earn/listing/long-tail-trading-and-financial-markets-with-coingecko-data) says the deadline is 15 December 2026. Projects must be built during the hackathon, CoinGecko API data must be core, and Solana use must be meaningful. The suggested ideas include an execution-quality report. Judges consider usefulness, data use, execution, integration, design, and a clear story. They require a live app or demo, public GitHub repository, an accessible video of no more than three minutes, setup instructions, an environment example, sponsor integration explanations, and two to four screenshots or GIFs. Eligibility is global subject to regional terms. The complimentary Analyst key claim deadline was 12 December; no key was available in this workspace. No additional prize eligibility is claimed.

## Product questions

1. **Who has the problem?** Solana traders wanting to understand the outcome and cost of a swap. This audience is a product assumption. [Jupiter Academy](https://academy.jup.ag/lessons/jupiter-swap) confirms post-trade history and price impact are concepts traders inspect.
2. **What evidence supports it?** [Jupiter documentation](https://github.com/jup-ag/docs/blob/main/swap/order-and-execute.mdx) describes complex routing and fees. [Solscan's fee tracker](https://info.solscan.io/solscan-fee-tracker-dashboard/) explains total and priority fees. [Transaction-reading guidance](https://soltidy.com/blog/how-to-read-a-solana-transaction) shows how many fields a user must inspect. These establish complexity, not the size of user frustration.
3. **What is missing?** Jupiter provides swaps and price impact; Solscan and SolanaFM expose transactions; [SolanaDEX's decoder](https://txdecoder.solanadex.io/) presents balance changes. TradeReceipt's specific addition is an exportable plain-language artifact that puts reconstructed swap facts beside a timestamped, inspectable historical pool reference. There is substantial overlap; no first-of-kind claim is made.
4. **What distinguishes TradeReceipt?** It visibly separates observed fees, derived rates, estimated differences, and unavailable values. One verified example traces output transferred to a different address in the same transaction.
5. **Why return?** To inspect another trade and review receipts analyzed on the same device. Retention is an assumption.
6. **What can genuine transactions prove?** Status, timestamp, signers, mints, decimals, balance movements, parsed transfers, and network fee. The three saved examples are reproducible from public RPC. The RBLX example has an exact-pair historical pool observation.
7. **Why both sponsors?** Solana provides transaction facts. CoinGecko's on-chain API is integrated for keyed pool mapping and OHLCV; its GeckoTerminal service supplies the public fallback used for the verified RBLX comparison. Direct authenticated API access remains unverified because no key was available. [CoinGecko's candle documentation](https://docs.coingecko.com/reference/pool-ohlcv-contract-address) specifies timestamps and plan access.
8. **Five-second benefit?** The hero states the input, the fees and market comparison, and shows the receipt. This is a design hypothesis; no timed user study has been run.

## Competitor and reference notes

- [Jupiter](https://jup.ag/) overlaps on trading history and price impact. TradeReceipt does not execute trades.
- [Solscan](https://solscan.io/) and [SolanaFM](https://solana.fm/) are explorers. TradeReceipt links back to the original evidence.
- [CoinGecko GeckoTerminal](https://www.coingecko.com/learn/api-onchain-dex-data) provides the market data, but not this transaction-specific receipt.
- [SolanaDEX's decoder](https://txdecoder.solanadex.io/) already interprets public transactions. The receipt and historical comparison are the specific additional work.
- [Solana Mobile's CLOCK IN winners](https://solanamobile.com/blog/clock-in-hackathon-winners) show working, specific products; the applicable lesson is to demonstrate a real workflow. The article does not prove a visual style caused a win.

OpenRail, Tailswipe, KinShield, and AssetRights rendered in Chromium and were captured in docs/screenshots. Revora could not be identified from the supplied name without a URL. Reliable statistics quantifying trader complaints were not found within the focused research window.
