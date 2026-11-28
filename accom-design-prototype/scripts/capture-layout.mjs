import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const output=new URL('../screenshots/',import.meta.url);
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:4173';
const results=[];
try {
 for(const [label,width,height] of [['desktop',1440,900],['laptop',1280,800],['mobile',390,844],['small-mobile',360,800]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(base+'/listing-page-2.html',{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200);
  await page.locator('#property-identity').waitFor();
  for(const id of ['weGal','rooms','amenities','location','rules','payments','faqs','similar-properties']) assert.equal(await page.locator('#'+id).count(),1,label+': missing '+id);
  await page.evaluate(()=>document.fonts.ready);
  const dimensions=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));
  assert.ok(dimensions.scroll<=dimensions.viewport+2,label+': horizontal overflow');
  assert.deepEqual(errors,[],label+': page error');
  await page.screenshot({path:new URL('listing-page-2-'+label+'.png',output).pathname,fullPage:true});
  for(const old of ['/listing.html','/listing-page-3.html']){
   await page.goto(base+old+'?qa=1#rooms');
   await page.waitForURL('**/listing-page-2.html?qa=1#rooms');
   assert.equal(await page.locator('#rooms').count(),1);
  }
  results.push({label,width,height,dimensions});
  await page.close();
 }
}finally{await browser.close();await writeFile(new URL('layout-results.json',output),JSON.stringify(results,null,2));}
