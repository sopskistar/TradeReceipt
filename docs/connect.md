# TradeReceipt Connect — working integration proof

The standalone site provides a small, read-only embeddable receipt preview. It calls the same `/api/analyze` receipt engine as the main application. Provider credentials remain on the TradeReceipt server.

```html
<iframe
  src="https://tradereceipt.vercel.app/connect-example.html?signature=YOUR_PUBLIC_SOLANA_SIGNATURE"
  title="TradeReceipt for a completed Solana trade"
  width="430"
  height="550"
  loading="lazy"
  referrerpolicy="no-referrer"
></iframe>
```

Replace `YOUR_PUBLIC_SOLANA_SIGNATURE` with the signature returned after a completed, supported swap. The preview validates the signature, fetches genuine transaction evidence on demand, and labels a historical comparison as an estimate when available. The page's default signature is a labeled historical RBLX example for testing.

This is an integration proof, not a production SDK or a claim of a wallet or exchange partnership. The public analysis API has per-instance request limits, and the preview does not certify every transaction type or every fee. External applications should obtain user consent before displaying or sharing a public transaction reference.
