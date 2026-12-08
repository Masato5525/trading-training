// Before building the update, copy the previous dist into .test-fixtures/previous-build.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

let root=resolve('.test-fixtures/previous-build');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try {
    const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403).end();return;}
    const file=path===root?resolve(root,'index.html'):path;
    res.setHeader('Content-Type',mime[extname(file)]??'application/octet-stream');
    res.setHeader('Cache-Control','no-store');res.end(await readFile(file));
  }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch();
try {
  const context=await browser.newContext();const page=await context.newPage();const url=`http://127.0.0.1:${server.address().port}/`;
  await page.goto(url);await page.getByRole('button',{name:'学習する',exact:true}).click();
  await page.getByRole('button',{name:'この条件で始める'}).click();
  await page.getByRole('radio').first().check();await page.getByRole('button',{name:'回答を確定する'}).click();
  await page.getByText('✓ 回答を保存しました',{exact:false}).waitFor();
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.reload();await page.getByRole('button',{name:'続きから再開',exact:true}).waitFor();
  const otherTab=await page.context().newPage();await otherTab.goto(url);await otherTab.evaluate(()=>navigator.serviceWorker.ready);
  root=resolve('dist');
  // Match a hard reload: fetch the new shell without deleting IndexedDB or caches.
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setBypassServiceWorker',{bypass:true});
  await Promise.all([page.waitForEvent('load'),cdp.send('Page.reload',{ignoreCache:true})]);
  await page.getByRole('button',{name:'最新版に更新',exact:true}).waitFor({timeout:10000}).catch(async(error)=>{
    console.log(await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return {scripts:[...document.scripts].map(s=>s.src),controller:navigator.serviceWorker.controller?.scriptURL,active:r?.active?.scriptURL,waiting:r?.waiting?.scriptURL,installing:r?.installing?.scriptURL,text:document.body.innerText.slice(0,300)}}));throw error;
  });
  await cdp.send('Network.setBypassServiceWorker',{bypass:false});
  await Promise.all([page.waitForEvent('load'),page.getByRole('button',{name:'最新版に更新',exact:true}).click()]);
  await page.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration())?.waiting);
  await page.getByRole('button',{name:'学習する',exact:true}).click();
  await page.getByRole('button',{name:'新たに始める',exact:true}).waitFor();
  await page.getByRole('button',{name:'成績・履歴',exact:true}).click();
  assert.equal(await page.locator('.metrics').getByText('1 回',{exact:true}).count(),1);
  console.log('PASS: previous PWA → hard reload → update banner → activate latest; session and 1 saved answer retained.');
} finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
