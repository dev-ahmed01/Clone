import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const output=new URL('../screenshots/',import.meta.url);
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:4173';
const results=[];
try {
 for(const [label,width,height] of [['wide',1920,1080],['desktop-large',1536,864],['desktop',1440,900],['laptop',1280,800],['tablet-wide',1024,768],['tablet',768,1024],['mobile-large',430,932],['mobile',390,844],['small-mobile',360,800]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(base+'/listing-page-2.html',{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200);
  await page.locator('#property-identity').waitFor();
  for(const id of ['weGal','rooms','amenities','location','rules','payments','faqs','similar-properties']) assert.equal(await page.locator('#'+id).count(),1,label+': missing '+id);
  await page.evaluate(()=>document.fonts.ready);
  const dimensions=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));
  assert.ok(dimensions.scroll<=dimensions.viewport+2,label+': horizontal overflow');
  const header=page.locator('#top.ae-glass-header');
  const navStyle=await header.evaluate(el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return {top:r.top,left:r.left,right:r.right,width:r.width,radius:parseFloat(s.borderTopLeftRadius),blur:s.backdropFilter,position:s.position,shadow:s.boxShadow};});
  assert.ok(navStyle.top>=8&&navStyle.left>=9&&navStyle.right<=width-9,label+': navbar not floating');
  assert.ok(navStyle.radius>=30&&navStyle.blur.includes('blur(28px)')&&navStyle.shadow!=='none'&&navStyle.position==='sticky',label+': glass style missing');
  const toggle=header.locator('.ae-header-toggle');
  if(width<=900){
   await toggle.click();
   assert.equal(await toggle.getAttribute('aria-expanded'),'true');
   assert.equal(await header.locator('.header-links a:visible').count(),5);
   await page.keyboard.press('Escape');
   assert.equal(await toggle.getAttribute('aria-expanded'),'false');
   assert.ok(await toggle.evaluate(el=>el===document.activeElement));
  }else assert.equal(await header.locator('.header-links a:visible').count(),5);
  const save=header.locator('.save-toggle'),previous=await save.getAttribute('aria-pressed');
  await save.click();assert.notEqual(await save.getAttribute('aria-pressed'),previous);
  await save.click();assert.equal(await save.getAttribute('aria-pressed'),previous);
  await header.locator('.header-contact').click();
  await page.locator('#enquiryDialog').waitFor({state:'visible'});
  await page.keyboard.press('Escape');
  await page.locator('#enquiryDialog').waitFor({state:'hidden'});
  await page.evaluate(()=>window.scrollTo({top:900,behavior:'instant'}));
  const sectionNav=page.locator('#scrollNav');
  await sectionNav.waitFor({state:'visible'});
  const [hdr,sub]=await Promise.all([header.boundingBox(),sectionNav.boundingBox()]);
  assert.ok(hdr.y>=8&&sub.y>=hdr.y+hdr.height,label+': overlapping sticky navigation');
  await page.screenshot({path:new URL('client-sticky-nav-'+label+'.png',output).pathname});
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  const gallery=page.locator('#weGalGrid .we-tile');
  await page.locator('#gDock button').first().waitFor({state:'visible'});
  assert.equal(await gallery.count(),5);
  const images=await gallery.locator('img').evaluateAll(imgs=>imgs.map(im=>im.getAttribute('src')));
  assert.ok(images.every(Boolean),label+': missing preview image');
  const lightbox=page.locator('#lightbox');
  const catCounts={'All Photos':7,'En suites':2,'Studios':2,'Shared spaces':2,'Exterior':1};
  for(const [cat,count] of Object.entries(catCounts)){
   const trigger=page.locator('#gDock button[data-cat="'+cat+'"]');
   await trigger.click();
   await lightbox.waitFor({state:'visible'});
   assert.equal(await page.locator('#lbDock button[data-cat="'+cat+'"]').getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('#lbThumbs button').count(),count);
   assert.equal(await page.locator('#lbCount').textContent(),'01 / '+String(count).padStart(2,'0'));
   await page.locator('#lbNext').click();
   assert.equal(await page.locator('#lbCount').textContent(),(count===1?'01':'02')+' / '+String(count).padStart(2,'0'));
   await page.keyboard.press('ArrowLeft');
   assert.equal(await page.locator('#lbCount').textContent(),'01 / '+String(count).padStart(2,'0'));
   await page.keyboard.press('Escape');
   await lightbox.waitFor({state:'hidden'});
   assert.ok(await trigger.evaluate(el=>el===document.activeElement),label+': focus not restored');
   await trigger.click();
   await lightbox.waitFor({state:'visible'});
   assert.equal(await page.locator('#lbDock button[data-cat="'+cat+'"]').getAttribute('aria-pressed'),'true');
   await page.locator('#lbClose').click();
   await lightbox.waitFor({state:'hidden'});
  }
  await gallery.nth(2).click();
  await lightbox.waitFor({state:'visible'});
  assert.equal(await page.locator('#lbCount').textContent(),'03 / 07');
  await page.locator('#lbDock button[data-cat="Studios"]').click();
  assert.equal(await page.locator('#lbCount').textContent(),'01 / 02');
  await page.locator('#lbThumbs button').nth(1).click();
  assert.equal(await page.locator('#lbCount').textContent(),'02 / 02');
  await page.screenshot({path:new URL('client-gallery-lightbox-'+label+'.png',output).pathname});
  await page.keyboard.press('Escape');
  await lightbox.waitFor({state:'hidden'});
  assert.deepEqual(await gallery.locator('img').evaluateAll(imgs=>imgs.map(im=>im.getAttribute('src'))),images);
  await page.screenshot({path:new URL('client-gallery-grid-'+label+'.png',output).pathname});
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
