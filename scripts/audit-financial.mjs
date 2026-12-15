import fs from 'node:fs';
import Decimal from 'decimal.js';
import nextEnv from '@next/env';
nextEnv.loadEnvConfig(process.cwd());
const key=process.env.COINGECKO_API_KEY;
if(!key)throw Error('COINGECKO_API_KEY is required for the historical audit');
const examples=[
 {name:'RBLX',pool:'9uSc8XrFbKJBcFpcsNXaWJ4vu6YYDUVf8cQTsJJ8u5Wd',inputMint:'RBLXDGRD64AtRamHMFVcjqne3Ar7NLWtFtYNtsrf1cE',outputMint:'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',input:'68.993',output:'5162.5431',transactionAt:1797210023},
 {name:'CMG',pool:'AqGzLQmy12d4XPJrrnKFhEhHm2XGAcbzsRNWXUQCCFqU',inputMint:'CMGi497VQA9RiHVWpQi5B847vN8RLaEwcMhB5kEUhkAQ',outputMint:'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',input:'65.15905',output:'2477.057156',transactionAt:1797258632}
];
const results=[];
for(const e of examples){
 const path=`/api/v3/onchain/networks/solana/pools/${e.pool}/ohlcv/minute?before_timestamp=${e.transactionAt}&limit=15&currency=token&token=base`;
 const response=await fetch('https://pro-api.coingecko.com'+path,{headers:{'x-cg-pro-api-key':key},signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error(`${e.name}: CoinGecko HTTP ${response.status}`);
 const data=await response.json();const base=data.meta?.base?.address,quote=data.meta?.quote?.address;
 if(base!==e.inputMint||quote!==e.outputMint)throw Error(`${e.name}: pool identity mismatch`);
 const candle=data.data?.attributes?.ohlcv_list?.filter(c=>c[0]+60<=e.transactionAt).sort((a,b)=>b[0]-a[0])[0];
 if(!candle||e.transactionAt-(candle[0]+60)>600)throw Error(`${e.name}: no recent completed candle`);
 const reference=new Decimal(String(candle[4])),actual=new Decimal(e.output).div(e.input);
 const percent=actual.div(reference).minus(1).mul(100),difference=new Decimal(e.output).minus(new Decimal(e.input).mul(reference));
 results.push({name:e.name,provider:'CoinGecko Pro API',requestPath:path,baseMint:base,quoteMint:quote,transactionAt:e.transactionAt,candleStart:candle[0],candleClose:candle[0]+60,referenceQuotePerBase:reference.toFixed(),actualOutputPerInput:actual.toFixed(),differencePercent:percent.toDecimalPlaces(3).toFixed(3),differenceOutputTokens:difference.toDecimalPlaces(6).toFixed(6)});
}
fs.writeFileSync('evidence/independent-financial-audit.json',JSON.stringify({auditedAt:new Date().toISOString(),method:'Independent Decimal calculation from verified transaction amounts and authenticated CoinGecko completed minute candles. The reference is not an executable quote.',results},null,2)+'\n');
console.log(JSON.stringify(results.map(({name,referenceQuotePerBase,actualOutputPerInput,differencePercent,differenceOutputTokens,candleClose})=>({name,referenceQuotePerBase,actualOutputPerInput,differencePercent,differenceOutputTokens,candleClose})),null,2));
