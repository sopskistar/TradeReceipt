import {NextRequest,NextResponse} from 'next/server';
import {parseSignature,reconstruct,benchmarkFromCandles,Receipt,Tx} from '../../../lib/analysis';
import {requestSolanaRpc} from '../../../lib/server-providers';

export const runtime='nodejs';
const cache=new Map<string,{expires:number;value:unknown}>();
const recent=new Map<string,number[]>();
async function json(url:string,init?:RequestInit){const c=new AbortController(),timer=setTimeout(()=>c.abort(),11000);try{const res=await fetch(url,{...init,signal:c.signal,headers:{accept:'application/json',...init?.headers}});if(res.status===429)throw new Error('RATE_LIMIT');if(!res.ok)throw new Error('PROVIDER_'+res.status);const value=await res.json();if(!value||typeof value!=='object'||'errors'in value)throw new Error('PROVIDER_RESPONSE');return value}finally{clearTimeout(timer)}}
async function cached<T>(key:string,ttl:number,fn:()=>Promise<T>):Promise<T>{const c=cache.get(key);if(c&&c.expires>Date.now())return c.value as T;const value=await fn();cache.set(key,{expires:Date.now()+ttl,value});return value}
async function market(receipt:Receipt){
 if(!receipt.input||!receipt.output||!receipt.timestamp)return;
 const key=process.env.COINGECKO_API_KEY;
 const cgRoot='https://pro-api.coingecko.com/api/v3';
 const gtRoot='https://api.geckoterminal.com/api/v2';
 const headers:Record<string,string>=key?{'x-cg-pro-api-key':key}:{};
 const mint=receipt.input.mint,other=receipt.output.mint;
 const poolsPath='/onchain/networks/solana/tokens/'+mint+'/pools?page=1';
 type Pool={attributes?:{address?:string};relationships?:{base_token?:{data?:{id?:string}};quote_token?:{data?:{id?:string}}}};
 type Pools={data?:Pool[]};
 let pools:Pools,usedPublicPoolList=false;
 if(key)try{pools=await cached(mint+':pro-pools',300000,()=>json(cgRoot+poolsPath,{headers})) as Pools}
 catch{pools=await cached(mint+':gt-pools',300000,()=>json(gtRoot+'/networks/solana/tokens/'+mint+'/pools?page=1')) as Pools;usedPublicPoolList=true}
 else {pools=await cached(mint+':gt-pools',300000,()=>json(gtRoot+'/networks/solana/tokens/'+mint+'/pools?page=1')) as Pools;usedPublicPoolList=true}
 if(usedPublicPoolList&&key)receipt.limitations.push('Authenticated CoinGecko pool lookup was unavailable; public GeckoTerminal supplied the pool list.');
 const expected=new Set(['solana_'+mint,'solana_'+other]);
 const candidates=(pools.data||[]).filter(x=>{const a=x.relationships?.base_token?.data?.id,b=x.relationships?.quote_token?.data?.id;return a&&b&&expected.has(a)&&expected.has(b)&&a!==b}).slice(0,3).map(x=>x.attributes?.address).filter((x):x is string=>!!x);
 type Candles={data?:{attributes?:{ohlcv_list?:number[][]}};meta?:{base:{address:string;symbol:string};quote:{address:string;symbol:string}}};
 for(const pool of candidates)for(const [timeframe,interval] of [['minute',60],['hour',3600]] as const){
  const query='?before_timestamp='+receipt.timestamp+'&limit='+(interval===60?15:8)+'&currency=token';
  const path='/onchain/networks/solana/pools/'+pool+'/ohlcv/'+timeframe+query;
  let data:Candles|undefined,provider='CoinGecko GeckoTerminal';
  if(key)try{data=await cached('cg:'+pool+':'+timeframe+':'+Math.floor(receipt.timestamp/interval),3600000,()=>json(cgRoot+path,{headers})) as Candles;provider='CoinGecko Pro API'}catch{}
  if(!data)try{data=await cached('gt:'+pool+':'+timeframe+':'+Math.floor(receipt.timestamp/interval),3600000,()=>json(gtRoot+'/networks/solana/pools/'+pool+'/ohlcv/'+timeframe+query)) as Candles}catch{continue}
  if(!data.meta||!data.data?.attributes?.ohlcv_list)continue;
  const benchmark=benchmarkFromCandles(receipt,pool,data.meta,data.data.attributes.ohlcv_list,interval);
  if(benchmark){benchmark.provider=provider;receipt.benchmark=benchmark;receipt.input.symbol=data.meta.base.address===mint?data.meta.base.symbol:data.meta.quote.symbol;receipt.output.symbol=data.meta.base.address===other?data.meta.base.symbol:data.meta.quote.symbol;if(key&&provider!=='CoinGecko Pro API')receipt.limitations.push('Authenticated CoinGecko candles were unavailable; public GeckoTerminal supplied the historical observation.');return}
 }
 receipt.limitations.push('Historical price comparison unavailable for this trade. No recent, completed, exact-pair pool candle was found.');
}
export async function POST(request:NextRequest){
 const ip=request.headers.get('x-forwarded-for')?.split(',')[0]||'local',now=Date.now();
 const hits=(recent.get(ip)||[]).filter(t=>now-t<60000);
 if(hits.length>=12)return NextResponse.json({error:'Too many requests. Try again shortly.'},{status:429});
 hits.push(now);recent.set(ip,hits);
 let input:unknown;try{input=await request.json()}catch{return NextResponse.json({error:'Invalid request body.'},{status:400})}
 const value=typeof input==='object'&&input!==null&&'signature'in input?String(input.signature).slice(0,300):'';
 const signature=parseSignature(value);
 if(!signature)return NextResponse.json({error:'Enter a valid Solana signature or supported explorer link.'},{status:400});
 try{
  const result=await cached(signature+':rpc',600000,()=>requestSolanaRpc<Tx>('getTransaction',[signature,{encoding:'jsonParsed',maxSupportedTransactionVersion:1}]));
  if(!result.data.result)return NextResponse.json({error:'Transaction not found on Solana mainnet.'},{status:404});
  const receipt=reconstruct(result.data.result,signature);
  if(result.fallback||result.configurationIssue)receipt.limitations.push('The configured Solana RPC was unavailable; public Solana RPC supplied the transaction.');
  if(receipt.status==='ready')try{await market(receipt)}catch{receipt.limitations.push('Historical price comparison unavailable for this trade. Market provider temporarily unavailable.')}
  if(receipt.status==='ready'&&!receipt.benchmark)receipt.status='partial';
  return NextResponse.json({receipt});
 }catch{
  return NextResponse.json({error:'Solana transaction data is temporarily unavailable. Try again shortly.'},{status:503});
 }
}
