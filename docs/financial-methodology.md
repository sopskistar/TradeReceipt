# Financial methodology

**Observed:** Solana transaction status and timestamp, signer, token balances, mint, decimals, parsed transfers, and metadata network fee.

**Derived:** token amounts from integer units; actual execution rate = output amount / input amount.

**Historical estimate:** a completed CoinGecko Pro exact-pair minute pool candle where available, or a labeled public GeckoTerminal fallback. Estimated difference = (actual rate / reference rate − 1) × 100%. Output-token difference = actual output − input amount × reference rate. A negative value is unfavorable; positive is favorable.

**Unavailable:** an independently unprovable protocol fee, a benchmark without a suitable exact-pair completed candle, and dollar values without historical USD evidence.

The reference is the last completed minute close before the transaction where available, with hourly fallback. A candle that has not completed by the transaction timestamp is excluded because it may contain future trades. Minute observations more than ten minutes old and hourly observations more than two hours old are rejected. The pool, candle close time, transaction time, resolution, and provider remain attached to the receipt. This is a market reference, not a contemporaneous executable quote. An adverse result is not automatically slippage, a hidden fee, manipulation, or realized loss.

The server requires one transfer-bearing Jupiter v6 route. It uses signed wallet balance changes to identify a candidate trader and input mint, then calculates the actual input from parsed token transfers inside that route, net of attributable refunds. The output comes from attributable route transfers. Unrelated transfers outside the route cannot inflate either amount. Two transfer-bearing Jupiter routes, multiple candidate traders, unmapped token accounts, or an ambiguous recipient produce a partial receipt rather than a combined trade. A Jupiter setup instruction without token transfers does not count as a second swap.

The **transaction** network fee = metadata fee in lamports / 1,000,000,000 SOL. The first Solana account key is the on-chain fee payer. The receipt records both the trader and fee payer. Only when they match does the Trading Expense Statement count the fee as personally paid by that trader. Launch and DOF have a different fee payer; their observed transaction fees remain visible but are excluded from personal fee totals. A priority fee is part of the metadata total and is never added again. Rent deposits and refunds are not classified as trading expenses. Protocol fees are not invented or double counted against the execution difference.

The RBLX example's minute market was volatile. Its estimated −21.179% difference is not proof of a hidden fee; a precise contemporaneous executable reference is unavailable.

CoinGecko OHLCV requests use `currency=token`, which its [official documentation](https://docs.coingecko.com/reference/pool-ohlcv-contract-address) defines as quote-token pricing; the default `token=base` means the candle is quote tokens per base token. The engine verifies the exact base and quote mint addresses. For a reverse trade, it inverts both the benchmark and every displayed chart candle, so all values use output tokens per input token. It excludes any candle not complete before the transaction; a prior close is never presented as a guaranteed executable price. Independent Decimal recalculations are saved in `evidence/independent-financial-audit.json`.

The Trading Expense Statement uses decimal.js to sum personally paid network fees and output-token amounts across unique analyzed receipts. Estimated output-token differences are grouped by exact output mint and split into favorable and adverse amounts; they are never added to SOL network fees or described as charged expenses. CSV rows keep original decimal strings. Older saved receipts without verified fee-payer data are excluded from the personally paid fee total until reanalyzed. A date filter applies only to local analyzed trades, not a complete wallet history.
