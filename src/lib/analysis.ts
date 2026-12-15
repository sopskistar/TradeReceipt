import Decimal from 'decimal.js';

export const WSOL='So11111111111111111111111111111111111111112';
export const USDC='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const JUPITER='JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4';
export type Asset={mint:string;symbol:string;amount:string;decimals:number};
export type Benchmark={provider:string;pool:string;observedAt:number;transactionAt:number;resolution:string;referenceRate:string;actualRate:string;differencePercent:string;differenceOutput:string;direction:'favorable'|'unfavorable';candles:number[][];url:string;method:string};
export type Receipt={signature:string;status:'ready'|'partial'|'unsupported'|'failed';reason?:string;timestamp:number;network:'Solana mainnet';signer:string;feePayer:string;networkFeePaidByTrader:boolean;recipient?:string;input?:Asset;output?:Asset;networkFeeSol:string;benchmark?:Benchmark;limitations:string[];explorer:string};
type Balance={accountIndex:number;mint:string;owner?:string;uiTokenAmount:{amount:string;decimals:number}};
export type Tx={blockTime:number|null;meta:{err:unknown;fee:number;preTokenBalances?:Balance[];postTokenBalances?:Balance[];innerInstructions?:Array<{index:number;instructions:Array<{programId?:string;parsed?:{type?:string;info?:Record<string,unknown>}}>}>};transaction:{message:{accountKeys:Array<string|{pubkey:string;signer?:boolean}>;instructions:Array<{programId?:string;parsed?:{type?:string;info?:Record<string,unknown>}}>};signatures:string[]}};
const D=(v:string|number|bigint)=>new Decimal(String(v));
export function parseSignature(value:string):string|null {let s=value.trim();if(s.startsWith('https://')){try{const u=new URL(s);if(!['solscan.io','explorer.solana.com','solana.fm'].includes(u.hostname)||(u.searchParams.get('cluster')&&u.searchParams.get('cluster')!=='mainnet-beta'))return null;s=u.pathname.match(/^\/(?:tx|transaction)\/([1-9A-HJ-NP-Za-km-z]{80,90})\/?$/)?.[1]||'';}catch{return null}}return /^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(s)?s:null;}
const amt=(raw:string,decimals:number)=>D(raw).div(D(10).pow(decimals)).toFixed();
const sym=(mint:string)=>mint===WSOL?'SOL':mint===USDC?'USDC':mint==='7Wms5Quk6ZFe8aETjA1yKXz4WwjiH1sm9qWBt6SKpump'?'Launch':mint==='RBLXDGRD64AtRamHMFVcjqne3Ar7NLWtFtYNtsrf1cE'?'RBLX':mint==='8HeKAKqyCHXvQMZnAiV56sS3wDp5Pqi7RuYqYs4Apump'?'DOF':mint.slice(0,4)+'…'+mint.slice(-4);
function changes(tx:Tx,owner:string){const pre=tx.meta.preTokenBalances||[],post=tx.meta.postTokenBalances||[];return [...new Set([...pre,...post].filter(x=>x.owner===owner).map(x=>x.mint))].map(mint=>{const a=pre.filter(x=>x.owner===owner&&x.mint===mint),b=post.filter(x=>x.owner===owner&&x.mint===mint),decimals=(a[0]||b[0]).uiTokenAmount.decimals;const sum=(rows:Balance[])=>rows.reduce((s,x)=>s.plus(x.uiTokenAmount.amount),D(0));return {mint,decimals,delta:sum(b).minus(sum(a))};}).filter(x=>!x.delta.isZero());}
export function reconstruct(tx:Tx,signature:string):Receipt{
 const signers=tx.transaction.message.accountKeys.filter(x=>typeof x==='object'&&x.signer).map(x=>(x as {pubkey:string}).pubkey);
 const fallback=tx.transaction.message.accountKeys[0],first=signers[0]||(typeof fallback==='string'?fallback:fallback.pubkey);
 const feePayer=typeof fallback==='string'?fallback:fallback.pubkey;
 const r:Receipt={signature,status:'unsupported',timestamp:tx.blockTime||0,network:'Solana mainnet',signer:first,feePayer,networkFeePaidByTrader:feePayer===first,networkFeeSol:amt(String(tx.meta.fee),9),limitations:[],explorer:'https://solscan.io/tx/'+signature};
 if(tx.meta.err){r.status='failed';r.reason='This transaction failed. The network fee may still have been charged.';return r}
 const ix=[...tx.transaction.message.instructions,...(tx.meta.innerInstructions||[]).flatMap(x=>x.instructions)];
 if(!ix.some(x=>x.programId===JUPITER)){r.reason='No supported Jupiter swap instruction was found.';return r}
 const accounts=tx.transaction.message.accountKeys.map(k=>typeof k==='string'?k:k.pubkey),balances=[...(tx.meta.preTokenBalances||[]),...(tx.meta.postTokenBalances||[])];
 const account=(address:unknown)=>balances.find(b=>accounts[b.accountIndex]===address);
 const routeIndexes=tx.transaction.message.instructions.map((x,i)=>x.programId===JUPITER?i:-1).filter(i=>i>=0);
 const routeGroups=(tx.meta.innerInstructions||[]).filter(group=>routeIndexes.includes(group.index)).filter(group=>group.instructions.some(ix=>ix.parsed&&['transfer','transferChecked'].includes(ix.parsed.type||'')&&('tokenAmount'in (ix.parsed.info||{})||'amount'in (ix.parsed.info||{}))));
 if(routeGroups.length!==1){r.status='partial';r.reason='Multiple or untraceable Jupiter routes prevent a reliable single-trade receipt.';return r}
 const routeTransfers=routeGroups[0].instructions.map(ix=>ix.parsed).filter(x=>x&&['transfer','transferChecked'].includes(x.type||'')).map(x=>x!.info||{});
 const routeInput=(owner:string,mint:string)=>routeTransfers.filter(info=>account(info.source)?.owner===owner&&account(info.source)?.mint===mint&&!!account(info.destination)&&account(info.destination)?.owner!==owner).reduce((sum,info)=>sum.plus(String((info.tokenAmount as {amount?:string}|undefined)?.amount||info.amount||0)),D(0)).minus(routeTransfers.filter(info=>account(info.destination)?.owner===owner&&account(info.destination)?.mint===mint&&!!account(info.source)&&account(info.source)?.owner!==owner).reduce((sum,info)=>sum.plus(String((info.tokenAmount as {amount?:string}|undefined)?.amount||info.amount||0)),D(0)));
 const eligible=signers.map(owner=>({owner,c:changes(tx,owner)})).filter(x=>x.c.filter(y=>y.delta.isNegative()).length===1);
 const attributable=eligible.map(x=>({...x,rawInput:routeInput(x.owner,x.c.find(y=>y.delta.isNegative())!.mint)})).filter(x=>x.rawInput.greaterThan(0));
 if(attributable.length!==1){r.status='partial';r.reason='A single Jupiter route input could not be attributed to one trader.';return r}
 const chosen=attributable[0];r.signer=chosen.owner;r.networkFeePaidByTrader=r.feePayer===chosen.owner;const neg=chosen.c.filter(x=>x.delta.isNegative()),pos=chosen.c.filter(x=>x.delta.isPositive());
 r.input={mint:neg[0].mint,symbol:sym(neg[0].mint),amount:amt(chosen.rawInput.toFixed(0),neg[0].decimals),decimals:neg[0].decimals};
 if(!chosen.rawInput.equals(neg[0].delta.abs()))r.limitations.push('The trader’s net input balance includes separate movements or refunds. Swap input comes from attributable Jupiter route transfers.');
 if(!r.networkFeePaidByTrader)r.limitations.push('The transaction network fee was paid by a different fee-payer account. It is not included in this trader’s personal fee total.');
 const routeOutput=(mint:string)=>routeTransfers.filter(info=>account(info.destination)?.owner===chosen.owner&&account(info.destination)?.mint===mint&&!!account(info.source)&&account(info.source)?.owner!==chosen.owner).reduce((sum,info)=>sum.plus(String((info.tokenAmount as {amount?:string}|undefined)?.amount||info.amount||0)),D(0));
 if(pos.length===1){
  const x=pos[0],gross=routeOutput(x.mint);
  if(gross.greaterThan(0)){r.output={mint:x.mint,symbol:sym(x.mint),amount:amt(gross.toFixed(0),x.decimals),decimals:x.decimals};if(!gross.equals(x.delta))r.limitations.push('The signer’s net balance also includes separate transfers. The swap output comes from parsed Jupiter route transfers, not the net balance change.')}
 }
 if(!r.output){
  const transfers=ix.filter(x=>['transfer','transferChecked'].includes((x as {parsed?:{type?:string}}).parsed?.type||'')).map(x=>(x as {parsed?:{info?:Record<string,unknown>}}).parsed?.info||{});
  const recipients=transfers.map(info=>{const source=balances.find(b=>accounts[b.accountIndex]===info.source&&b.owner===chosen.owner),dest=balances.find(b=>accounts[b.accountIndex]===info.destination&&b.owner!==chosen.owner&&b.mint!==r.input?.mint);if(!source||!dest||source.mint!==dest.mint)return null;const delta=changes(tx,dest.owner||'').find(x=>x.mint===dest.mint&&x.delta.isPositive());return delta?{owner:dest.owner||'',mint:dest.mint,decimals:dest.uiTokenAmount.decimals,delta:delta.delta}:null}).filter((x):x is NonNullable<typeof x>=>!!x);
  if(recipients.length===1){const x=recipients[0],gross=routeOutput(x.mint);if(gross.greaterThan(0)&&gross.equals(x.delta)){r.output={mint:x.mint,symbol:sym(x.mint),amount:amt(gross.toFixed(0),x.decimals),decimals:x.decimals};r.recipient=x.owner;r.limitations.push('The swap output was transferred to a different address in the same transaction; the recipient is recorded separately from the signer.')}}
 }
 if(!r.output){r.status='partial';r.reason='The output cannot be reliably attributed to a recipient.';r.limitations.push('Multiple movements or an output sent to another address prevent reliable trade attribution.');return r}
 r.status='ready';r.limitations.push('Priority fees are included in network fees. Protocol fees are not separately attributed without independent evidence.');return r
}
export function benchmarkFromCandles(receipt:Receipt,pool:string,meta:{base:{address:string;symbol:string};quote:{address:string;symbol:string}},candles:number[][],interval=3600):Benchmark|null{
 if(!receipt.input||!receipt.output||!receipt.timestamp||![60,3600].includes(interval))return null;
 const input=receipt.input,output=receipt.output,base=meta.base.address,quote=meta.quote.address;
 if(!([base,quote].includes(input.mint)&&[base,quote].includes(output.mint)))return null;
 const historical=candles.filter(c=>Number.isFinite(c[4])&&c[4]>0&&c[0]+interval<=receipt.timestamp).sort((a,b)=>a[0]-b[0]);
 const completed=historical.at(-1);
 if(!completed||receipt.timestamp-(completed[0]+interval)>(interval===60?600:7200))return null;
 const reference=input.mint===base?D(completed[4]):D(1).div(completed[4]);
 const actual=D(output.amount).div(input.amount),diff=actual.minus(reference).div(reference).mul(100);
 const diffOutput=D(output.amount).minus(D(input.amount).mul(reference)),resolution=interval===60?'1 minute':'1 hour';
 const oriented=input.mint===base?historical:historical.map(c=>[c[0],1/c[1],1/c[3],1/c[2],1/c[4],c[5]]);
 return {provider:'CoinGecko GeckoTerminal',pool,observedAt:completed[0]+interval,transactionAt:receipt.timestamp,resolution,referenceRate:reference.toFixed(),actualRate:actual.toFixed(),differencePercent:diff.toDecimalPlaces(3).toFixed(3),differenceOutput:diffOutput.toDecimalPlaces(6).toFixed(6),direction:diff.isNegative()?'unfavorable':'favorable',candles:oriented,url:'https://www.geckoterminal.com/solana/pools/'+pool,method:'Last completed '+resolution+' pool close before the transaction, priced in output tokens per input token; rate is inverted when needed.'}
}
