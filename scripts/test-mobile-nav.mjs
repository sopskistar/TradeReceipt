import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const destinations=[['Home','#home'],['Analyze a trade','#analyze'],['Trading history','#history'],['How it works','#how'],['Trading statements','#statement'],['Open workspace','#analyze']];
const results=[];
for(const width of [360,390,430,768]){
 const page=await browser.newPage({viewport:{width,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.TRADERECEIPT_BASE_URL||'http://localhost:3000',{waitUntil:'networkidle'});
 const menu=page.getByRole('button',{name:'Open navigation'});assert.equal(await menu.isVisible(),true);
 for(const [label,hash] of destinations){await menu.click();const link=page.locator('#mobile-menu').getByRole('link',{name:label});await link.waitFor({state:'visible'});await link.click();assert.equal(new URL(page.url()).hash,hash);await page.locator('.mobile-menu.open').waitFor({state:'detached'})}
 await menu.click();await page.keyboard.press('Escape');assert.equal(await page.locator('.mobile-menu.open').count(),0);
 if(width<=430)assert.equal(await page.locator('#hero-signature').getAttribute('placeholder'),'Paste transaction ID');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);assert.equal(overflow,0);assert.deepEqual(errors,[]);
 results.push({width,destinations:destinations.length,escape:true,overflow,errors});await page.close();
}
console.log(JSON.stringify(results,null,2));await browser.close();
