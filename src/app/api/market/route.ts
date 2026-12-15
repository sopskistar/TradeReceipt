import {NextResponse} from 'next/server';
export const runtime='nodejs';
type Quote={id:string;symbol:string;usd:number;change24h:number|null;updatedAt:number};
let cache:{until:number;quotes:Quote[]}|undefined;
const ids=[['solana','SOL'],['bitcoin','BTC'],['ethereum','ETH']] as const;
const reply=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'public, s-maxage=60, stale-while-revalidate=300'}});
export async function GET(){
 if(cache&&cache.until>Date.now())return reply({quotes:cache.quotes,stale:false,source:'CoinGecko Pro API'});
 const key=process.env.COINGECKO_API_KEY;
 if(!key)return reply({quotes:[],stale:true,source:'CoinGecko Pro API',message:'Market prices unavailable.'},503);
 try{
  const url='https://pro-api.coingecko.com/api/v3/simple/price?ids=solana,bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true&precision=2';
  const response=await fetch(url,{headers:{'x-cg-pro-api-key':key},signal:AbortSignal.timeout(10000),cache:'no-store'});
  if(!response.ok)throw new Error('MARKET_PROVIDER');
  const data=await response.json() as Record<string,Record<string,unknown>>;
  const quotes=ids.map(([id,symbol])=>{const row=data[id];const usd=Number(row?.usd),rawChange=row?.usd_24h_change,change=rawChange===null||rawChange===undefined?NaN:Number(rawChange),updatedAt=Number(row?.last_updated_at);return {id,symbol,usd,change24h:Number.isFinite(change)?change:null,updatedAt}}).filter(x=>Number.isFinite(x.usd)&&x.usd>0&&Number.isFinite(x.updatedAt)&&x.updatedAt>0);
  if(!quotes.length)throw new Error('MARKET_RESPONSE');
  cache={until:Date.now()+60000,quotes};
  return reply({quotes,stale:quotes.some(q=>Date.now()/1000-q.updatedAt>300),source:'CoinGecko Pro API'});
 }catch{
  if(cache)return reply({quotes:cache.quotes,stale:true,source:'CoinGecko Pro API',message:'Showing the last available market update.'});
  return reply({quotes:[],stale:true,source:'CoinGecko Pro API',message:'Market prices temporarily unavailable.'},503);
 }
}
