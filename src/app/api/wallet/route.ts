import {NextRequest,NextResponse} from 'next/server';
import {reconstruct,Tx,Receipt} from '../../../lib/analysis';
import {requestSolanaRpc} from '../../../lib/server-providers';

export const runtime='nodejs';
const walletPattern=/^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
function validPublicKey(value:string){if(!walletPattern.test(value))return false;const alphabet='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';let n=BigInt(0);for(const char of value)n=n*BigInt(58)+BigInt(alphabet.indexOf(char));let bytes=0;while(n>BigInt(0)){bytes++;n>>=BigInt(8)}return bytes+(value.match(/^1*/)?.[0].length||0)===32}
const cache=new Map<string,{until:number;value:unknown}>();
const rate=new Map<string,number[]>();
type SignatureInfo={signature:string;blockTime:number|null;err:unknown};
export async function POST(request:NextRequest){
 const ip=request.headers.get('x-forwarded-for')?.split(',')[0]||'local',now=Date.now();
 const hits=(rate.get(ip)||[]).filter(t=>now-t<60000);if(hits.length>=4)return NextResponse.json({error:'Too many wallet searches. Try again shortly.'},{status:429});hits.push(now);rate.set(ip,hits);
 let body:unknown;try{body=await request.json()}catch{return NextResponse.json({error:'Invalid request body.'},{status:400})}
 const address=typeof body==='object'&&body!==null&&'address'in body?String(body.address).trim():'';
 if(!validPublicKey(address))return NextResponse.json({error:'Enter a valid public Solana wallet address.'},{status:400});
 const saved=cache.get(address);if(saved&&saved.until>now)return NextResponse.json(saved.value);
 try{
  const signatures=await requestSolanaRpc<SignatureInfo[]>('getSignaturesForAddress',[address,{limit:16}]);
  const rows=(signatures.data.result||[]).slice(0,12);
  const discovered:Receipt[]=[];
  for(let i=0;i<rows.length;i+=3){
   const group=await Promise.allSettled(rows.slice(i,i+3).map(async row=>{
    if(row.err)return null;
    const tx=await requestSolanaRpc<Tx>('getTransaction',[row.signature,{encoding:'jsonParsed',maxSupportedTransactionVersion:1}]);
    if(!tx.data.result)return null;
    const receipt=reconstruct(tx.data.result,row.signature);
    return receipt.status==='ready'&&(receipt.signer===address||receipt.recipient===address)?receipt:null;
   }));
   for(const item of group)if(item.status==='fulfilled'&&item.value)discovered.push(item.value);
  }
  const result={address,scanned:rows.length,discovered:discovered.slice(0,10),hasMore:(signatures.data.result||[]).length>rows.length,scope:'Recent public signatures only; select a discovered trade to run full historical analysis.'};
  cache.set(address,{until:now+300000,value:result});
  return NextResponse.json(result);
 }catch{return NextResponse.json({error:'Wallet history is temporarily unavailable. Try again shortly.'},{status:503})}
}
