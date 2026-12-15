const PUBLIC_RPC='https://api.mainnet-beta.solana.com';
const HELIUS_KEY=/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export function resolveRpcUrl(configured?:string):{url:string;source:'configured'|'public';configurationIssue?:boolean}{
 const value=configured?.trim();
 if(!value)return {url:PUBLIC_RPC,source:'public'};
 if(HELIUS_KEY.test(value))return {url:'https://mainnet.helius-rpc.com/?api-key='+encodeURIComponent(value),source:'configured'};
 try{const url=new URL(value);if(url.protocol==='https:'&&url.hostname)return {url:url.toString(),source:'configured'}}catch{}
 return {url:PUBLIC_RPC,source:'public',configurationIssue:true};
}

type RpcResult<T>={result:T|null;error?:{code?:number;message?:string}};
export async function requestSolanaRpc<T>(method:string,params:unknown[]):Promise<{data:RpcResult<T>;source:'configured'|'public';fallback:boolean;configurationIssue:boolean}>{
 const primary=resolveRpcUrl(process.env.SOLANA_RPC_URL);
 const endpoints=primary.source==='configured'?[primary.url,PUBLIC_RPC]:[PUBLIC_RPC];
 let lastError:unknown;
 for(let i=0;i<endpoints.length;i++){
  try{
   const response=await fetch(endpoints[i],{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(11000),cache:'no-store'});
   if(!response.ok)throw new Error('RPC_HTTP_'+response.status);
   const data=await response.json() as RpcResult<T>;
   if(!data||typeof data!=='object'||data.error)throw new Error('RPC_RESPONSE');
   return {data,source:i===0?primary.source:'public',fallback:i>0,configurationIssue:!!primary.configurationIssue};
  }catch(error){lastError=error}
 }
 throw lastError||new Error('RPC_UNAVAILABLE');
}
