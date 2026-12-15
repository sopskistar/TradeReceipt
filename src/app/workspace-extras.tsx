'use client';
import {useEffect,useRef,useState} from 'react';
import type {Receipt} from '../lib/analysis';

const links=[['#home','Home'],['#analyze','Analyze a trade'],['#history','Trading history'],['#how','How it works'],['#statement','Trading statements'],['#analyze','Open workspace']] as const;
export function MobileNav(){const [open,setOpen]=useState(false),[active,setActive]=useState('#home'),first=useRef<HTMLAnchorElement>(null);
 useEffect(()=>{const update=()=>setActive(window.location.hash||'#home');update();window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);
 useEffect(()=>{if(!open)return;first.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[open]);
 return <div className="mobile-nav"><button className="mobile-menu-button" aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="mobile-menu" onClick={()=>setOpen(x=>!x)}><span/><span/><span/></button><nav id="mobile-menu" className={open?'mobile-menu open':'mobile-menu'} aria-label="Mobile navigation" inert={!open}>{links.map(([href,label],i)=><a ref={i===0?first:undefined} key={label} href={href} aria-current={active===href?'page':undefined} onClick={()=>{setActive(href);setOpen(false)}}>{label}<span aria-hidden="true">↗</span></a>)}</nav></div>;
}

const fmt=(n:number,d=6)=>n.toLocaleString('en-US',{maximumFractionDigits:d});
const when=(n:number)=>new Date(n*1000).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'})+' UTC';

export function RollingNumber({value,decimals=0}:{value:number;decimals?:number}){
 const [shown,setShown]=useState(value),previous=useRef(value);
 useEffect(()=>{
  const start=previous.current;previous.current=value;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setShown(value);return}
  let frame=0,begin=0;const duration=650;
  const tick=(time:number)=>{if(!begin)begin=time;const t=Math.min(1,(time-begin)/duration);setShown(start+(value-start)*(1-Math.pow(1-t,3)));if(t<1)frame=requestAnimationFrame(tick)};
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
 },[value]);
 return <span className="rolling-number">{shown.toLocaleString('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals})}</span>;
}

type Quote={id:string;symbol:string;usd:number;change24h:number|null;updatedAt:number};
export function MarketTicker(){const [state,setState]=useState<{quotes:Quote[];stale:boolean;message?:string}>({quotes:[],stale:true});
 useEffect(()=>{let live=true;async function update(){try{const response=await fetch('/api/market');const body=await response.json();if(live)setState({quotes:body.quotes||[],stale:!!body.stale,message:body.message})}catch{if(live)setState(x=>({...x,stale:true,message:'Market prices unavailable.'}))}}update();const timer=setInterval(update,60000);return()=>{live=false;clearInterval(timer)}},[]);
 return <div className="market-ticker" aria-label="CoinGecko market prices"><span className="market-source">CoinGecko market · {state.stale?'Stale or unavailable':'Updated '+(state.quotes[0]?when(state.quotes[0].updatedAt):'')}</span>{state.quotes.length?state.quotes.map(q=><span className="market-quote" key={q.id}><strong>{q.symbol}</strong> ${fmt(q.usd,2)} <small className={q.change24h!==null&&q.change24h<0?'negative':'positive'}>{q.change24h===null?'Change unavailable':(q.change24h>=0?'+':'')+fmt(q.change24h,2)+'%'} / 24h</small></span>):<span>{state.message||'Loading market prices…'}</span>}</div>;
}

type WalletResult={address:string;scanned:number;discovered:Receipt[];hasMore:boolean;scope:string};
export function WalletImport({history,onAnalyze}:{history:Receipt[];onAnalyze:(signature:string)=>void}){
 const [address,setAddress]=useState(''),[result,setResult]=useState<WalletResult|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 async function search(e:React.FormEvent){e.preventDefault();setLoading(true);setError('');setResult(null);try{const response=await fetch('/api/wallet',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({address:address.trim()})});const body=await response.json();if(!response.ok)throw new Error(body.error||'Wallet search unavailable.');setResult(body)}catch(e){setError((e as Error).message)}finally{setLoading(false)}}
 return <div className="wallet-import"><div><span className="extras-kicker">Read-only wallet discovery</span><h3>Find recent trades in a public wallet.</h3><p>Paste an address to scan a bounded set of recent transactions. Select a supported swap to create its receipt.</p></div><form onSubmit={search}><input aria-label="Public Solana wallet address" placeholder="Paste a public Solana wallet address" value={address} onChange={e=>setAddress(e.target.value)}/><button disabled={loading}>{loading?'Finding trades…':'Find trades'}</button></form>{error&&<p className="extras-error" role="alert">{error}</p>}{result&&<div className="wallet-results"><p>Scanned {result.scanned} recent public transactions. {result.discovered.length} supported trades found. {result.hasMore?'Older activity was not scanned.':''}</p>{result.discovered.map(r=><button key={r.signature} onClick={()=>onAnalyze(r.signature)}><span>{when(r.timestamp)}</span><strong>{r.input?.symbol} → {r.output?.symbol}</strong><span>{history.some(h=>h.signature===r.signature)?'Already analyzed':'Generate receipt'}</span></button>)}{!result.discovered.length&&<p>No supported Jupiter swaps were found in this bounded scan.</p>}<small>{result.scope}</small></div>}</div>;
}

const csv=(s:unknown)=>'"'+String(s??'').replaceAll('"','""')+'"';
export function TradingStatement({history}:{history:Receipt[]}){
 const dates=history.filter(r=>r.timestamp>0).map(r=>new Date(r.timestamp*1000).toISOString().slice(0,10)).sort();
 const [from,setFrom]=useState(''),[to,setTo]=useState('');
 const rows=history.filter(r=>{const d=new Date(r.timestamp*1000).toISOString().slice(0,10);return (!from||d>=from)&&(!to||d<=to)});
 const network=rows.reduce((s,r)=>s+Number(r.networkFeeSol||0),0);
 const volumes=new Map<string,{symbol:string;amount:number}>();for(const r of rows){if(!r.output)continue;const v=volumes.get(r.output.mint)||{symbol:r.output.symbol,amount:0};v.amount+=Number(r.output.amount);volumes.set(r.output.mint,v)}
 const groups=new Map<string,{symbol:string;favorable:number;adverse:number;count:number}>();
 for(const r of rows){if(!r.benchmark||!r.output)continue;const k=r.output.mint,g=groups.get(k)||{symbol:r.output.symbol,favorable:0,adverse:0,count:0};const difference=Number(r.benchmark.differenceOutput);if(Number.isFinite(difference)){if(difference>=0)g.favorable+=difference;else g.adverse+=-difference;g.count++;groups.set(k,g)}}
 function downloadCsv(){const headers=['UTC date','Signature','Status','Input amount','Input mint','Output amount','Output mint','Network fee SOL','Benchmark source','Benchmark resolution','Estimated difference in output token'];const lines=[headers.map(csv).join(','),...rows.map(r=>[when(r.timestamp),r.signature,r.status,r.input?.amount,r.input?.mint,r.output?.amount,r.output?.mint,r.networkFeeSol,r.benchmark?.provider,r.benchmark?.resolution,r.benchmark?.differenceOutput].map(csv).join(','))];const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='tradereceipt-statement.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
 return <div className="trading-statement" id="statement"><span className="extras-kicker">Trading Expense Statement</span><h3>Your analyzed trades, in one place.</h3><p>Only supported trades analyzed on this device. This is not a complete wallet, accounting or tax statement.</p><div className="statement-controls"><label>From <input type="date" min={dates[0]} max={dates.at(-1)} value={from} onChange={e=>setFrom(e.target.value)}/></label><label>To <input type="date" min={dates[0]} max={dates.at(-1)} value={to} onChange={e=>setTo(e.target.value)}/></label><button onClick={downloadCsv} disabled={!rows.length}>Download CSV</button><button onClick={()=>window.print()} disabled={!rows.length}>Print / save PDF</button></div><div className="statement-totals"><div><span>Analyzed trades</span><strong><RollingNumber value={rows.length}/></strong></div><div><span>Verified network fees</span><strong><RollingNumber value={network} decimals={9}/> SOL</strong></div><div><span>Market comparisons</span><strong><RollingNumber value={rows.filter(r=>!!r.benchmark).length}/> / {rows.length}</strong></div></div><div className="statement-group"><strong>Other identified fees</strong><span>Unavailable — none independently attributed</span></div>{[...volumes.entries()].map(([mint,v])=><div className="statement-group" key={mint}><strong>Received volume · {v.symbol}</strong><span>{fmt(v.amount)} {v.symbol}</span><small>Output amounts grouped by exact mint; no cross-asset total.</small></div>)}{[...groups.entries()].map(([mint,g])=><div className="statement-group" key={mint}><strong>{g.symbol} estimates</strong><span>Favorable {fmt(g.favorable)} {g.symbol}</span><span>Adverse {fmt(g.adverse)} {g.symbol}</span><small>Historical benchmark differences across {g.count} trades; these are estimates, not charged fees.</small></div>)}<div className="statement-rows">{rows.map(r=><div key={r.signature}><span>{when(r.timestamp)}</span><strong>{r.input?.symbol||'Unknown'} → {r.output?.symbol||'Unknown'}</strong><span>{r.networkFeeSol} SOL network fee</span><small>{r.benchmark?r.benchmark.differencePercent+'% estimated difference':'No historical comparison'}</small></div>)}</div></div>;
}
