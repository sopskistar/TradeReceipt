import {NextRequest,NextResponse} from 'next/server';
import {parseSignature,reconstruct,benchmarkFromCandles,Receipt,Tx} from '../../../lib/analysis';

export const runtime='nodejs';
const cache=new Map<string,{expires:number;value:unknown}>();
const recent=new Map<string,number[]>();
async function json(url:string,init?:RequestInit){const c=new AbortController(),timer=setTimeout(()=>c.abort(),11000);try{const res=await fetch(url,{...init,signal:c.signal,headers:{accept:'application/json',...init?.headers}});if(res.status===429)throw new Error('RATE_LIMIT');if(!res.ok)throw new Error('PROVIDER_'+res.status);const value=await res.json();if(!value||typeof value!=='object'||'errors'in value)throw new Error('PROVIDER_RESPONSE');return value}finally{clearTimeout(timer)}}
async function cached<T>(key:string,ttl:number,fn:()=>Promise<T>):Promise<T>{const c=cache.get(key);if(c&&c.expires>Date.now())return c.value as T;const value=await fn();cache.set(key,{expires:Date.now()+ttl,value});return value}
async function market(receipt:Receipt){
 if(!receipt.input||!receipt.output||!receipt.timestamp)return;
 const mint=receipt.input.mint,key=process.env.COINGECKO_API_KEY,pro=process.env.COINGECKO_API_TIER==='pro';
 const cgRoot=pro?'https://pro-api.coingecko.com/api/v3':'https://api.coingecko.com/api/v3';
 const gtRoot='https://api.geckoterminal.com/api/v2';
 const headers=key?{[pro?'x-cg-pro-api-key':'x-cg-demo-api-key']:key}:{};
 const poolPath='/onchain/networks/solana/tokens/'+mint+'/pools?page=1';
 type Pools={data?:Array<{attributes?:{address?:string}}>} ;
 let pools:Pools;
 try{pools=await cached(mint+':cg-pools',300000,()=>json(cgRoot+poolPath,{headers})) as Pools}
 catch{pools=await cached(mint+':gt-pools',300000,()=>json(gtRoot+'/networks/solana/tokens/'+mint+'/pools?page=1')) as Pools;receipt.limitations.push('CoinGecko API pool lookup was unavailable; CoinGecko GeckoTerminal supplied the exact-mint pool list.')}
 const candidates=(pools.data||[]).slice(0,8).map(x=>x.attributes?.address).filter((x):x is string=>!!x);
 for(const pool of candidates){
  const query='?before_timestamp='+receipt.timestamp+'&limit=6&currency=token';
  const path='/onchain/networks/solana/pools/'+pool+'/ohlcv/hour'+query;
  type Candles={data?:{attributes?:{ohlcv_list?:number[][]}};meta?:{base:{address:string;symbol:string};quote:{address:string;symbol:string}}};
  let data:Candles|undefined,provider='CoinGecko GeckoTerminal';
  if(key)try{data=await cached(pool+':cg:'+Math.floor(receipt.timestamp/3600),3600000,()=>json(cgRoot+path,{headers})) as Candles;provider='CoinGecko API'}catch{}
  if(!data)try{data=await cached(pool+':gt:'+Math.floor(receipt.timestamp/3600),3600000,()=>json(gtRoot+'/networks/solana/pools/'+pool+'/ohlcv/hour'+query)) as Candles}catch(e){if((e as Error).message==='RATE_LIMIT')throw e;continue}
  if(!data.meta||!data.data?.attributes?.ohlcv_list)continue;
  const benchmark=benchmarkFromCandles(receipt,pool,data.meta,data.data.attributes.ohlcv_list);
  if(benchmark){benchmark.provider=provider;receipt.benchmark=benchmark;receipt.input.symbol=data.meta.base.address===receipt.input.mint?data.meta.base.symbol:data.meta.quote.symbol;receipt.output.symbol=data.meta.base.address===receipt.output.mint?data.meta.base.symbol:data.meta.quote.symbol;return}
 }
 receipt.limitations.push('Historical price comparison unavailable for this trade. No recent, completed, exact-pair pool candle was found.')
}
export async function POST(request:NextRequest){const ip=request.headers.get('x-forwarded-for')?.split(',')[0]||'local',now=Date.now(),hits=(recent.get(ip)||[]).filter(t=>now-t<60000);if(hits.length>=12)return NextResponse.json({error:'Too many requests. Try again shortly.'},{status:429});hits.push(now);recent.set(ip,hits);let input:unknown;try{input=await request.json()}catch{return NextResponse.json({error:'Invalid request body.'},{status:400})}const signature=parseSignature(typeof input==='object'&&input!==null&&'signature'in input?String(input.signature).slice(0,300):'');if(!signature)return NextResponse.json({error:'Enter a valid Solana signature or supported explorer link.'},{status:400});try{const endpoint=process.env.SOLANA_RPC_URL||'https://api.mainnet-beta.solana.com';if(!/^https:\/\//.test(endpoint))throw new Error('RPC_CONFIG');const rpc=await cached(signature+':rpc',600000,()=>json(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getTransaction',params:[signature,{encoding:'jsonParsed',maxSupportedTransactionVersion:1}]})})) as {result:Tx|null;error?:unknown};if(rpc.error)throw new Error('RPC_RESPONSE');if(!rpc.result)return NextResponse.json({error:'Transaction not found on Solana mainnet.'},{status:404});const receipt=reconstruct(rpc.result,signature);if(receipt.status==='ready'){try{await market(receipt)}catch(e){receipt.limitations.push('Historical price comparison unavailable for this trade. Market provider temporarily unavailable.')}}return NextResponse.json({receipt})}catch(e){return NextResponse.json({error:(e as Error).message==='RATE_LIMIT'?'Data provider is rate limited. Try again shortly.':'A data provider is temporarily unavailable. Try again shortly.'},{status:503})}}
