# Architecture

The browser sends an allowlisted explorer link or signature to the Next.js POST /api/analyze route. The server fetches Solana mainnet getTransaction using jsonParsed and transaction version 1 support. It reconstructs a Jupiter swap from token balances and parsed transfers, then reads the exact metadata network fee.

For supported swaps, the server tries the CoinGecko on-chain token-pools endpoint to map the exact input mint. If that lookup fails, the public GeckoTerminal exact-mint pool endpoint supplies the list. With a key it tries CoinGecko Demo or Pro OHLCV; the public GeckoTerminal OHLCV remains a fallback. Each receipt labels the actual candle provider. It accepts only an exact input/output mint pair and a completed hourly candle no more than two hours old. Server responses are cached in memory. Client history is deduplicated by signature in localStorage.

Browser → Next.js API → Solana RPC + CoinGecko pool lookup + historical pool candle → structured receipt → browser image download.

No account, signing, transfer, or database is involved. Current coverage is Jupiter v6 swaps with an attributable input and output. Arbitrary DEX routes, wallet-wide import, complete protocol-fee decoding, and stablecoin USD assumptions are outside the MVP. The API uses an in-memory per-instance request limit and an 11-second upstream timeout.
