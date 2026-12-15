import {chromium} from 'playwright';
import fs from 'node:fs';
fs.mkdirSync('docs/screenshots',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base=process.env.TRADERECEIPT_BASE_URL||'http://localhost:3000';
const sizes=[1920,1440,1280,768,430,390,360];
const results=[];
for(const width of sizes){
 const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,acceptDownloads:true,recordVideo:width===1440?{dir:'docs/screenshots',size:{width:1440,height:900}}:undefined});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base,{waitUntil:'networkidle',timeout:30000});
 await page.waitForTimeout(1700);
 await page.screenshot({path:`docs/screenshots/hero-${width}.png`});
 const metrics=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,height:document.documentElement.scrollHeight,title:document.title}));
 if(width===1440){for(let y=0;y<metrics.height;y+=650){await page.evaluate(y=>window.scrollTo(0,y),y);await page.waitForTimeout(120)}await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(300);await page.getByRole('button',{name:/RBLX → USDC/}).click();await page.locator('.result').waitFor({timeout:20000});await page.locator('.result').screenshot({path:'docs/screenshots/receipt-and-analysis.png'});await page.locator('.receipt-paper').screenshot({path:'docs/screenshots/digital-receipt.png'});await page.locator('.analysis-chart').screenshot({path:'docs/screenshots/historical-chart.png'});await page.locator('.cost-section').screenshot({path:'docs/screenshots/cost-breakdown.png'});await page.locator('.history-section').screenshot({path:'docs/screenshots/trading-history.png'});const [download]=await Promise.all([page.waitForEvent('download',{timeout:15000}),page.getByRole('button',{name:/Download receipt/}).click()]);results.push({width,...metrics,errors,receipt:await page.locator('.result-kicker').textContent(),download:download.suggestedFilename(),historyCount:await page.locator('.history-list button').count()});}
 else if(width===390){await page.getByRole('button',{name:/RBLX → USDC/}).click();await page.locator('.result').waitFor({timeout:20000});await page.locator('.receipt-paper').screenshot({path:'docs/screenshots/mobile-receipt.png'});results.push({width,...metrics,errors,receipt:await page.locator('.result-kicker').textContent()});}
 else results.push({width,...metrics,errors});
 await context.close();
}
for(const [name,url] of [['openrail','https://openrail.incepture.dev/'],['tailswipe','https://tailswipe.vercel.app/'],['kinshield','https://kinshield.vercel.app/'],['assetrights','https://assetrights.vercel.app/']]){try{const p=await browser.newPage({viewport:{width:1440,height:900}});await p.goto(url,{waitUntil:'domcontentloaded',timeout:15000});await p.screenshot({path:`docs/screenshots/reference-${name}.png`});results.push({reference:name,title:await p.title(),url:p.url()});await p.close()}catch(e){results.push({reference:name,error:String(e).slice(0,160)})}}
fs.writeFileSync('docs/browser-results.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
await browser.close();
