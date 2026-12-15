# Financial methodology

**Observed:** Solana transaction status and timestamp, signer, token balances, mint, decimals, parsed transfers, and metadata network fee.

**Derived:** token amounts from integer units; actual execution rate = output amount / input amount.

**Historical estimate:** a completed CoinGecko Pro exact-pair minute pool candle where available, or a labeled public GeckoTerminal fallback. Estimated difference = (actual rate / reference rate − 1) × 100%. Output-token difference = actual output − input amount × reference rate. A negative value is unfavorable; positive is favorable.

**Unavailable:** an independently unprovable protocol fee, a benchmark without a suitable exact-pair completed candle, and dollar values without historical USD evidence.

The reference is the last completed minute close before the transaction where available, with hourly fallback. A candle that has not completed by the transaction timestamp is excluded because it may contain future trades. Minute observations more than ten minutes old and hourly observations more than two hours old are rejected. The pool, candle close time, transaction time, resolution, and provider remain attached to the receipt. This is a market reference, not a contemporaneous executable quote. An adverse result is not automatically slippage, a hidden fee, manipulation, or realized loss.

The server requires a Jupiter v6 instruction. It finds a signer with one negative input mint, and a positive output mint or one unique attributed recipient transfer. Gross output is read from parsed token transfers inside the Jupiter route. This avoids mistaking later unrelated transfers for reduced swap output. A separate recipient is accepted only when its balance change matches the route output; otherwise the receipt is partial.

Network fee = metadata fee in lamports / 1,000,000,000 SOL. A priority fee is part of the total and is never added again. Rent deposits and refunds are not classified as trading expenses. Protocol fees are not invented or double counted against the execution difference. The current MVP keeps known fees and estimated differences separate.

The RBLX example's minute market was volatile. Its estimated −21.179% difference is not proof of a hidden fee; a precise contemporaneous executable reference is unavailable.

The Trading Expense Statement sums verified network fees in SOL across unique analyzed receipts. Estimated output-token differences are grouped by exact output mint and split into favorable and adverse amounts; they are never added to SOL network fees or described as charged expenses. A date filter applies only to local analyzed trades, not a complete wallet history.
