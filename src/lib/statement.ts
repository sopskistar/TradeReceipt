import Decimal from 'decimal.js';
import type {Receipt} from './analysis';

export type StatementSummary={count:number;networkFeeSol:string;benchmarkCount:number;volumes:Array<{mint:string;symbol:string;amount:string}>;differences:Array<{mint:string;symbol:string;favorable:string;adverse:string;count:number}>};

export function summarizeReceipts(receipts:Receipt[]):StatementSummary{
 const unique=[...new Map(receipts.filter(r=>r.input&&r.output&&['ready','partial'].includes(r.status)).map(r=>[r.signature,r])).values()];
 let network=new Decimal(0),benchmarkCount=0;
 const volumes=new Map<string,{symbol:string;amount:Decimal}>(),differences=new Map<string,{symbol:string;favorable:Decimal;adverse:Decimal;count:number}>();
 for(const r of unique){
  if(r.networkFeePaidByTrader===true)network=network.plus(r.networkFeeSol);
  const output=r.output!;const volume=volumes.get(output.mint)||{symbol:output.symbol,amount:new Decimal(0)};volume.amount=volume.amount.plus(output.amount);volumes.set(output.mint,volume);
  if(!r.benchmark)continue;const diff=new Decimal(r.benchmark.differenceOutput);if(!diff.isFinite())continue;benchmarkCount++;
  const group=differences.get(output.mint)||{symbol:output.symbol,favorable:new Decimal(0),adverse:new Decimal(0),count:0};
  if(diff.isNegative())group.adverse=group.adverse.plus(diff.abs());else group.favorable=group.favorable.plus(diff);group.count++;differences.set(output.mint,group);
 }
 return {count:unique.length,networkFeeSol:network.toFixed(9),benchmarkCount,volumes:[...volumes].map(([mint,v])=>({mint,symbol:v.symbol,amount:v.amount.toFixed()})),differences:[...differences].map(([mint,v])=>({mint,symbol:v.symbol,favorable:v.favorable.toFixed(),adverse:v.adverse.toFixed(),count:v.count}))};
}
