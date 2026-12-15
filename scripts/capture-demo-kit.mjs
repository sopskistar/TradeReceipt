// Run from the repository root. Uses only the public deployment and an empty browser context.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const root = 'TradeReceipt-Demo-Kit';
const base = 'https://tradereceipt.vercel.app/';
const shots = root + '/screenshots';
const samples = root + '/samples';
for (const dir of [shots, samples, root + '/brand']) mkdirSync(dir, { recursive: true });
const cases = JSON.parse(readFileSync('evidence/verified-trades.json')).cases;
const [rblx, cmg, launch] = ['RBLX','CMG','Launch'].map(s => cases.find(t => t.input.symbol === s));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2,
    reducedMotion: 'reduce', timezoneId: 'UTC', locale: 'en-US'
  });
  const loc = selector => page.locator(selector);
  const shot = async (name, selector) => {
    const target = selector ? loc(selector) : page;
    if (selector) await target.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await target.screenshot({ path: shots + '/' + name + '.png', animations: 'disabled' });
    console.log(name);
  };
  const download = async (name, file) => {
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name }).click();
    await (await pending).saveAs(file);
  };
  const check = (r, t) => {
    assert.equal(r.signature, t.signature);
    assert.equal(r.input.amount, t.input.amount);
    assert.equal(r.output.amount, t.output.amount);
    assert.equal(r.networkFeePaidByTrader, t.networkFeePaidByTrader);
    assert.equal(r.benchmark?.differencePercent, t.market?.estimatedDifferencePercent);
    console.log(t.input.symbol, r.status, r.output.amount, r.benchmark?.differencePercent, r.networkFeePaidByTrader);
  };
  const analyze = async (t, button) => {
    const response = page.waitForResponse(base + 'api/analyze');
    await button.click();
    check((await (await response).json()).receipt, t);
    await loc('.result-intro').filter({ hasText: t.input.symbol }).waitFor();
  };
  assert.equal((await page.goto(base, { waitUntil: 'networkidle' })).status(), 200);
  await loc('.demo-row').filter({hasText:'another payer'}).waitFor();
  await shot('01-desktop');
  await loc('header .brand').screenshot({ path: root + '/brand/wordmark.png' });
  await page.setViewportSize({ width: 390, height: 900 });
  await shot('02-mobile');
  await page.getByRole('button', {name:'Open navigation'}).click();
  await loc('#mobile-menu').waitFor();
  await shot('03-navigation');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 900 });
  await loc('#hero-signature').fill(rblx.signature);
  await analyze(rblx, loc('.hero-form button').first());
  await shot('04-analysis', '.result');
  await shot('05-rblx', '.receipt-paper');
  await shot('06-coingecko', '.analysis-chart');
  await shot('07-costs', '.cost-section');
  await loc('#method summary').click();
  await shot('14-evidence', '.result-left');
  await download(/Download receipt/, samples + '/RBLX.png');
  copyFileSync(samples + '/RBLX.png', shots + '/11-downloaded-receipt.png');
  await page.getByRole('textbox', {name:'Public Solana wallet address'}).fill(cmg.trader);
  const wallet = page.waitForResponse(base + 'api/wallet');
  await page.getByRole('button', {name:'Find trades'}).click();
  const { scanned, discovered } = await (await wallet).json();
  const index = discovered.findIndex(t => t.signature === cmg.signature);
  console.log('wallet', scanned, discovered.length, index);
  assert.ok(index >= 0, 'CMG has left the discovery window. Review the demo wallet.');
  await loc('.wallet-results button').first().waitFor();
  await shot('08-wallet', '.wallet-import');
  await analyze(cmg, loc('.wallet-results button').nth(index));
  await shot('08b-cmg', '.receipt-paper');
  await loc('.statement-totals').filter({hasText:'0.000173338'}).waitFor();
  await shot('09-history', '.history-section');
  await shot('10-statement', '.trading-statement');
  await download('Download CSV', samples + '/statement.csv');
  const pdf = samples + '/statement.pdf';
  await page.pdf({ path: pdf, format: 'A4', printBackground: true });
  await page.setViewportSize({width: 466, height: 550});
  assert.equal((await page.goto(base + 'connect-example.html')).status(), 200);
  await loc('#details').waitFor();
  assert.match(await loc('#difference').innerText(), /-21\.179%/);
  await page.screenshot({ path: shots + '/13-connect.png', fullPage: true });
  const res = await page.request.post(base + 'api/analyze', { data: {signature: launch.signature} });
  const {receipt} = await res.json();
  check(receipt, launch);
  assert.equal(receipt.status, 'partial');
  assert.notEqual(receipt.feePayer, receipt.signer);
  // Rasterize the actual print export for the editor using system Ghostscript.
  execFileSync('gs', ['-q','-dSAFER','-dBATCH','-dNOPAUSE','-sDEVICE=png16m','-r180',
    '-dTextAlphaBits=4','-dGraphicsAlphaBits=4','-sOutputFile=' + shots + '/12-pdf-%d.png', pdf]);
} finally {
  await browser.close();
}
