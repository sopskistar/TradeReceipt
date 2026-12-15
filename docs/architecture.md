# Architecture

The browser sends an allowlisted explorer link or signature to the Next.js POST /api/analyze route. The server fetches Solana mainnet getTransaction using jsonParsed and transaction version 1 support. It reconstructs one transfer-bearing Jupiter route from parsed input and output transfers, then reads the exact metadata network fee and first-account fee payer. The route returns partial when trade attribution is ambiguous.

For supported swaps, the server tries the CoinGecko on-chain token-pools endpoint to map the exact input mint. If that lookup fails, the public GeckoTerminal exact-mint pool endpoint supplies the list. With a key it tries CoinGecko Pro minute OHLCV; the public GeckoTerminal OHLCV remains a fallback. Each receipt labels the actual candle provider. It accepts only an exact input/output mint pair and a completed minute candle no more than ten minutes old, with hourly fallback within two hours. Server responses are cached in memory. Client history is deduplicated by signature in localStorage.

Browser → Next.js API → Solana RPC + CoinGecko pool lookup + historical pool candle → structured receipt → browser image download.

No account, signing, transfer, or database is involved. Current coverage is Jupiter v6 swaps with an attributable input and output. Arbitrary DEX routes, unbounded wallet import, complete protocol-fee decoding, and stablecoin USD assumptions are outside the MVP. The API uses an in-memory per-instance request limit and an 11-second upstream timeout.

The read-only POST /api/wallet endpoint scans at most 12 recent signatures from a public address and returns attributable Jupiter swaps. Selecting one calls the same /api/analyze engine. GET /api/market fetches SOL, BTC, and ETH quotes from CoinGecko Pro with a 60-second process-local cache and a labeled stale response. Trading history and the date-filtered statement remain in browser localStorage.

The small static `/connect-example.html?signature=…` preview uses the same analysis API inside an iframe. It is a proof of concept, with no separate receipt engine, partner integration, wallet permission, or SDK. The statement calls the shared Decimal aggregation module and counts only on-chain network fees paid by the analyzed trader.
