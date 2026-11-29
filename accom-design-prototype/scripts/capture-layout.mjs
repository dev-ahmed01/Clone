import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const output=new URL('../screenshots/',import.meta.url);
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:4173';
const results=[];
try {
 for(const [label,width,height] of [['wide',1920,1080],['desktop-large',1536,864],['desktop',1440,900],['laptop',1280,800],['short-desktop',1366,600],['very-short-desktop',1280,480],['tablet-wide',1024,768],['tablet',768,1024],['mobile-large',430,932],['mobile',390,844],['small-mobile',360,800]]){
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
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  const rail=page.locator('.cta-aside .booking-card');
  if(await rail.isVisible()){
   const galleryRect=await page.locator('#weGal').boundingBox(),railRect=await rail.boundingBox();
   assert.ok(railRect.y>=galleryRect.y+galleryRect.height+31,label+': rail touches gallery');
   const padding=await rail.evaluate(el=>{const s=getComputedStyle(el),aside=getComputedStyle(el.closest('.cta-aside'));return {top:s.paddingTop,bottom:s.paddingBottom,outerTop:aside.paddingTop,outerBottom:aside.paddingBottom,edge:aside.getPropertyValue('--rail-edge-gap').trim()};});
   assert.equal(padding.top,padding.bottom,label+': unequal card padding');
   assert.equal(padding.outerTop,padding.outerBottom,label+': unequal rail padding');
   assert.equal(padding.edge,'24px');
   await page.evaluate(()=>window.scrollTo({top:document.querySelector('#offers').getBoundingClientRect().top+scrollY+250,behavior:'instant'}));
   await page.waitForFunction(()=>document.querySelector('#scrollNav').classList.contains('shown'));
   await page.waitForTimeout(500);
   const geometry=await rail.evaluate(el=>{const r=el.getBoundingClientRect(),nav=document.querySelector('#scrollNav').getBoundingClientRect(),sticky=el.parentElement;return {position:getComputedStyle(sticky).position,topGap:r.top-nav.bottom,bottomGap:innerHeight-r.bottom};});
   assert.equal(geometry.position,'sticky',label+': rail lost sticky position');
   assert.ok(Math.abs(geometry.topGap-24)<3&&geometry.bottomGap>=21,label+': bad sticky edge clearance '+JSON.stringify(geometry));
   assert.equal(await rail.locator('.rail-title').textContent(),'Starting from');
   assert.equal(padding.top,'20px');assert.equal(padding.bottom,'20px');
   const oldY=(await rail.boundingBox()).y;
   await page.evaluate(()=>window.scrollBy({top:400,behavior:'instant'}));
   await page.waitForTimeout(200);
   assert.ok(Math.abs((await rail.boundingBox()).y-oldY)<3,label+': rail scrolled out of sticky position');
   const scrollable=await rail.evaluate(el=>({overflow:getComputedStyle(el).overflowY,client:el.clientHeight,scroll:el.scrollHeight}));
   assert.equal(scrollable.overflow,'auto');
   if(scrollable.scroll>scrollable.client+2){await rail.evaluate(el=>el.scrollTop=el.scrollHeight);assert.ok(await rail.evaluate(el=>el.scrollTop>0));await rail.evaluate(el=>el.scrollTop=0);}

   await page.screenshot({path:new URL('client-rail-spacing-'+label+'.png',output).pathname});
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  }
  const intro=page.locator('#overview.ae-unified-intro');
  assert.equal(await page.locator('.gallery-ribbon-tab').count(),0);
  assert.equal(await intro.locator('h1').textContent(),'iQ Kingston');
  assert.equal(await intro.locator('#about h2').count(),0);
  assert.equal(await intro.locator('.about-feature-pill').count(),6);
  assert.ok(await intro.locator('.about-editorial-lede').evaluate(el=>el.nextElementSibling.classList.contains('about-feature-pills')));
  const aboutSurface=await intro.locator('.about-editorial-surface').evaluate(el=>{const s=getComputedStyle(el);return {padding:s.padding,border:s.borderTopWidth,shadow:s.boxShadow};});
  assert.equal(aboutSurface.padding,'0px');assert.equal(aboutSurface.border,'0px');assert.equal(aboutSurface.shadow,'none');
  const opener=intro.locator('#aboutViewMore'),drawer=page.locator('#aboutDetailsDialog');
  await opener.click();
  await drawer.waitFor({state:'visible'});
  await page.waitForFunction(()=>document.querySelector('#aboutDetailsDialog').classList.contains('is-visible'));
  await page.waitForFunction(()=>{const r=document.querySelector('#aboutDetailsDialog').getBoundingClientRect();return Math.abs(r.right-innerWidth)<2&&Math.abs(r.top)<2;});
  assert.equal(await drawer.locator('.about-detail-room-grid,.about-detail-chip-row,.about-detail-landmarks').count(),0,label+': drawer cards or pills remain');
  assert.equal(await drawer.locator('.about-detail-section h3').count(),6);
  const drawerRect=await drawer.boundingBox();
  assert.ok(drawerRect.height>=height-2,label+': drawer not full height');
  if(width>550)assert.ok(drawerRect.x>0,label+': drawer not right aligned');
  assert.ok(await drawer.locator('.about-detail-content').evaluate(el=>el.scrollHeight>el.clientHeight&&getComputedStyle(el).overflowY==='auto'));
  await page.screenshot({path:new URL('client-about-drawer-'+label+'.png',output).pathname});
  await page.keyboard.press('Escape');
  await drawer.waitFor({state:'hidden'});
  assert.ok(await opener.evaluate(el=>el===document.activeElement));
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  const amenityDrawer=page.locator('#amenitiesDialog');
  assert.equal(await page.locator('#amenities [data-amx-open]').count(),3);
  for(const [category,title,count,subcount] of [['special','Special Amenities',9,4],['bills','Bills Included',5,3],['common','Common Amenities',8,3]]){
   const trigger=page.locator('#amenities [data-amx-open="'+category+'"]');
   await trigger.click();
   await amenityDrawer.waitFor({state:'visible'});
   await page.waitForFunction(()=>{const r=document.querySelector('#amenitiesDialog').getBoundingClientRect();return Math.abs(r.right-innerWidth)<2&&Math.abs(r.top)<2;});
   assert.equal(await amenityDrawer.locator('#amenitiesDialogTitle').textContent(),title);
   assert.equal(await amenityDrawer.locator('[data-amx-category]:visible').count(),1);
   assert.equal(await amenityDrawer.locator('[data-amx-category]:visible li').count(),count);
   assert.equal(await amenityDrawer.locator('[data-amx-category]:visible h3').count(),subcount);
   assert.ok(await amenityDrawer.evaluate(el=>Math.abs(el.getBoundingClientRect().height-innerHeight)<2));
   if(width>550)assert.ok((await amenityDrawer.boundingBox()).x>0);
   await page.screenshot({path:new URL('client-amenities-'+category+'-'+label+'.png',output).pathname});
   if(category==='bills')await amenityDrawer.locator('[data-amx-close]').click();else await page.keyboard.press('Escape');
   await amenityDrawer.waitFor({state:'hidden'});
   assert.ok(await trigger.evaluate(el=>el===document.activeElement));
  }
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  const offers=page.locator('#offers.ae-offers-ticket'),more=offers.locator('#aeOffersMore');
  assert.equal(await offers.locator('.ae-ticket-row:visible').count(),3);
  assert.equal(await offers.locator('.ae-ticket-saving').count(),0);
  assert.equal(await offers.locator('.offers-terms-note').count(),0);
  const iconChecks=await offers.locator('.ae-ticket-icon svg').evaluateAll(icons=>icons.filter(el=>el.getBoundingClientRect().width>0).map(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,path:el.querySelector('path').getTotalLength(),stroke:getComputedStyle(el).stroke,namespace:el.namespaceURI})));
  assert.equal(iconChecks.length,3);
  assert.ok(iconChecks.every(x=>x.width>0&&x.height>0&&x.path>0&&x.stroke!=='none'&&x.namespace==='http://www.w3.org/2000/svg'));

  const ticketSpacing=await offers.locator('.ae-ticket-offer').first().evaluate(el=>{const s=getComputedStyle(el);return {top:parseFloat(s.paddingTop),bottom:parseFloat(s.paddingBottom),minHeight:parseFloat(s.minHeight),height:el.getBoundingClientRect().height};});
  assert.equal(ticketSpacing.top,9);assert.equal(ticketSpacing.bottom,9);assert.equal(ticketSpacing.minHeight,44);
  if(width>=1440)assert.ok(ticketSpacing.height<=54,label+': offer row too tall');

  await more.click();assert.equal(await more.getAttribute('aria-expanded'),'true');
  assert.equal(await offers.locator('.ae-ticket-row:visible').count(),4);
  assert.equal(await offers.locator('.ae-ticket-title,.ae-ticket-description').count(),0);
  assert.deepEqual(await offers.locator('.ae-ticket-copy').allTextContents(),["Book any room and Accomm by Emlen will give assured Cashback of upto £100*","Book any room and Property will give assured Cashback of upto £0*","Increase benefit with friends & get additional Group Discount of £50*","AE students get internship opportunities to earn upto £500/month*"]);
  assert.equal(await offers.locator('.ae-ticket-copy strong').count(),4);

  for(const offer of await offers.locator('.ae-ticket-offer').all()){
   const name=await offer.getAttribute('data-offer');
   await offer.click();
   const enquiry=page.locator('#enquiryDialog');
   await enquiry.waitFor({state:'visible'});
   assert.ok((await enquiry.locator('.modal-context').textContent()).includes(name));
   await page.keyboard.press('Escape');await enquiry.waitFor({state:'hidden'});
  }
  await more.click();assert.equal(await offers.locator('.ae-ticket-row:visible').count(),3);
  await page.screenshot({path:new URL('client-offers-ticket-'+label+'.png',output).pathname});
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
