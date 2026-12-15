import nextEnv from '@next/env';
const {loadEnvConfig}=nextEnv;
loadEnvConfig(process.cwd());
const key=process.env.COINGECKO_API_KEY,rpc=process.env.SOLANA_RPC_URL;
if(!key||!rpc){console.log(JSON.stringify({coingeckoKey:!!key,solanaRpc:!!rpc}));process.exitCode=1}else{
 const mint='RBLXDGRD64AtRamHMFVcjqne3Ar7NLWtFtYNtsrf1cE';
 const sig='5VBDBfbPBnKPMReT4xuL4MqCmhdw2VYQ43F6czfnScdYcWBjN6VqjhYq8vvkH96fudh2eUcoSXhkeGbn1xzvatP2';
 const headers={'x-cg-pro-api-key':key};
 const root='https://pro-api.coingecko.com/api/v3/onchain/networks/solana';
 const out={};
 async function request(label,url,init){try{const res=await fetch(url,{...init,signal:AbortSignal.timeout(12000)});const body=await res.json();out[label]={http:res.status,items:body.data?.length??body.data?.attributes?.ohlcv_list?.length??null,errorCode:body.status?.error_code??body.error?.code??null};return body}catch(e){out[label]={error:e.name||'request_failed',cause:e.cause?.code||null};return null}}
 const pools=await request('coinGeckoProPools',root+'/tokens/'+mint+'/pools?page=1',{headers});
 out.poolRelations=pools?.data?.slice(0,2).map(x=>({name:x.attributes?.name,base:x.relationships?.base_token?.data?.id,quote:x.relationships?.quote_token?.data?.id}))||[];
 const pool=pools?.data?.find(x=>x.attributes?.address==='9uSc8XrFbKJBcFpcsNXaWJ4vu6YYDUVf8cQTsJJ8u5Wd')?.attributes?.address;
 out.exactPoolFound=!!pool;
 if(pool){const d=await request('coinGeckoProMinute',root+'/pools/'+pool+'/ohlcv/minute?before_timestamp=1797210023&limit=10&currency=token',{headers});out.minuteMeta=d?.meta?{base:d.meta.base?.address,quote:d.meta.quote?.address}:null;out.minuteCandles=d?.data?.attributes?.ohlcv_list?.map(c=>[c[0],c[4]])||[]}
 const rpcUrl=/^[0-9a-fA-F]{8}-[0-9a-fA-F-]{27}$/.test(rpc)?'https://mainnet.helius-rpc.com/?api-key='+encodeURIComponent(rpc):rpc;
 try{const u=new URL(rpcUrl);out.rpcConfig={protocol:u.protocol,hostname:u.hostname,hasQuery:!!u.search,normalizedBareKey:rpcUrl!==rpc}}catch{out.rpcConfig={invalidUrl:true}}
 const tx=await request('solanaRpc',rpcUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getTransaction',params:[sig,{encoding:'jsonParsed',maxSupportedTransactionVersion:1}]})});
 out.transactionVerified=tx?.result?.transaction?.signatures?.[0]===sig;
 console.log(JSON.stringify(out,null,2));
}
