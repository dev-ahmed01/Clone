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
  assert.deepEqual(await sectionNav.locator('a').evaluateAll(els=>els.map(el=>el.getAttribute('href'))),['#overview','#offers','#amenities','#location','#rooms','#rules','#payments','#faqs','#reviews']);
  assert.equal(await sectionNav.locator('.section-nav-actions').count(),0);
  assert.equal(await page.locator('#ambassadorsHeading').textContent(),'Book here and meet us there!');
  assert.equal(await page.locator('.ae-ambassador-eligibility').textContent(),'After booking iQ Kingston with us, you will become eligible to apply as an Ambassador!');
  assert.equal(await page.locator('.ae-ambassador-note').count(),0);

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
   assert.equal(padding.edge,height<=550?'16px':'24px');
   await page.evaluate(()=>window.scrollTo({top:document.querySelector('#offers').getBoundingClientRect().top+scrollY+250,behavior:'instant'}));
   await page.waitForFunction(()=>document.querySelector('#scrollNav').classList.contains('shown'));
   await page.waitForTimeout(500);
   const geometry=await rail.evaluate(el=>{const r=el.getBoundingClientRect(),nav=document.querySelector('#scrollNav').getBoundingClientRect(),header=document.querySelector('.site-header').getBoundingClientRect(),col=document.querySelector('.content-column').getBoundingClientRect(),sticky=el.parentElement;return {position:getComputedStyle(sticky).position,topGap:r.top-header.bottom,bottomGap:innerHeight-r.bottom,navRight:nav.right,navLeft:nav.left,colRight:col.right,colLeft:col.left,railLeft:r.left};});
   assert.equal(geometry.position,'sticky',label+': rail lost sticky position');
   assert.ok(Math.abs(geometry.topGap-Number.parseFloat(padding.edge))<3&&Math.abs(geometry.bottomGap-Number.parseFloat(padding.edge))<3,label+': bad sticky edge clearance '+JSON.stringify(geometry));
   assert.ok(Math.abs(geometry.navRight-geometry.colRight)<2&&Math.abs(geometry.navLeft-geometry.colLeft)<2&&geometry.navRight<geometry.railLeft,label+': nav overlaps rail '+JSON.stringify(geometry));
   assert.equal(await rail.locator('.rail-title').textContent(),'Starting from');
   assert.equal(padding.top,height<=550?'12px':height<=700?'16px':'20px');
   const oldY=(await rail.boundingBox()).y;
   await page.evaluate(()=>window.scrollBy({top:400,behavior:'instant'}));
   await page.waitForTimeout(200);
   assert.ok(Math.abs((await rail.boundingBox()).y-oldY)<3,label+': rail scrolled out of sticky position');
   const railGaps=await rail.evaluate(el=>{const children=[...el.children].map(c=>c.getBoundingClientRect());return children.slice(1).map((c,i)=>c.top-children[i].bottom)});
   assert.ok(railGaps.every(g=>g<=24&&g>=0),label+': excessive empty spacing '+JSON.stringify(railGaps));
   const scrollable=await rail.evaluate(el=>({overflow:getComputedStyle(el).overflowY,client:el.clientHeight,scroll:el.scrollHeight}));
   assert.equal(scrollable.overflow,'visible');
   assert.ok(scrollable.scroll<=scrollable.client+2,label+': rail clips content');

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
  const location=page.locator('#location'),landmarks=page.locator('#aeLandmarksDialog');
  assert.equal(await location.locator('#aeLocationTitle,.ae-location-map-foot').count(),0);
  assert.equal(await location.locator('.ae-location-map-head h3').textContent(),'iQ Kingston');
  assert.deepEqual(await location.locator('.ae-location-landmark-text strong').allTextContents(),['Kingston University','Kingston College','Kingston Railway Station']);
  assert.ok((await location.locator('.ae-location-frame').boundingBox()).height>=319);
  const landmarkTrigger=location.locator('#aeLocationViewAll');
  await landmarkTrigger.click();
  await landmarks.waitFor({state:'visible'});
  await landmarks.evaluate(async el=>{await Promise.allSettled(el.getAnimations().map(a=>a.finished))});
  const landmarkGeometry=await landmarks.evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,height:r.height,w:innerWidth,h:innerHeight}});
  assert.ok(Math.abs(landmarkGeometry.right-landmarkGeometry.w)<2&&Math.abs(landmarkGeometry.top)<2&&Math.abs(landmarkGeometry.height-landmarkGeometry.h)<2,label+': landmark drawer geometry '+JSON.stringify(landmarkGeometry));
  if(width>760)assert.ok(landmarkGeometry.left>0,label+': landmark drawer should be right aligned');

  assert.equal(await landmarks.locator('.ae-landmarks-map-head strong').textContent(),'iQ Kingston');
  assert.equal(await landmarks.locator('.ae-landmarks-map-foot').count(),0);
  assert.equal(await landmarks.locator('.ae-landmark-category h3').first().textContent(),'Universities & colleges');
  assert.equal(await landmarks.locator('.ae-landmark-category h3').nth(1).textContent(),'Stations & transport');
  assert.equal(await landmarks.locator('[data-point]').count(),13);
  assert.equal(await landmarks.locator('[data-point="2-0"]').count(),0);
  assert.deepEqual(await landmarks.locator('.ae-landmark-number').allTextContents(),Array.from({length:13},(_,i)=>String(i+1)));
  assert.ok((await landmarks.locator('.ae-landmarks-map-stage').boundingBox()).height>100);
  await landmarks.locator('[data-point="1-0"]').click();
  assert.equal(await landmarks.locator('[data-point="1-0"]').getAttribute('aria-pressed'),'true');
  await page.screenshot({path:new URL('client-location-dialog-'+label+'.png',output).pathname});
  await page.keyboard.press('Escape');await landmarks.waitFor({state:'hidden'});
  assert.ok(await landmarkTrigger.evaluate(el=>el===document.activeElement));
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
  const roomSection=page.locator('#rooms');
  const tabs=roomSection.locator('[data-room-filter]');
  const cards=roomSection.locator('.room-card');
  assert.ok(await cards.count()>1,label+': no room cards');
  const initialCount=await roomSection.locator('.room-card:visible').count();
  assert.equal(await roomSection.locator('.room-filter').evaluate(el=>getComputedStyle(el).borderRadius),'999px');
  assert.equal(await tabs.first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(237, 32, 36)');
  for(const type of ['ensuite','studio']){
   await roomSection.locator('[data-room-filter="'+type+'"]').click();
   assert.equal(await roomSection.locator('[data-room-filter="'+type+'"]').getAttribute('aria-pressed'),'true');
   const visible=roomSection.locator('.room-card:visible');
   assert.ok(await visible.count()>0 && await visible.count()<initialCount,label+': category filter failed');
  }
  await roomSection.locator('[data-room-filter="all"]').click();
  assert.equal(await roomSection.locator('.room-card:visible').count(),initialCount);
  const card=cards.first();
  assert.equal(await card.locator('.room-description').count(),1);
  const compact=await card.evaluate(el=>({width:el.clientWidth,height:el.clientHeight,titleMargin:parseFloat(getComputedStyle(el.querySelector('.room-title-line')).marginBottom)}));
  assert.equal(compact.titleMargin,0,label+': legacy room title gap');
  if(compact.width>=760)assert.ok(compact.height<=260,label+': room card too tall '+JSON.stringify(compact));

  assert.equal(await card.locator('.room-facts svg path[d="m5 12 4 4L19 6"]').count(),3);
  assert.ok(await card.evaluate(el=>{const r=el.getBoundingClientRect();return el.scrollWidth<=el.clientWidth+2 && r.right<=innerWidth+1;}),label+': room card overflow');
  assert.ok(await card.locator('.room-media').evaluate(el=>el.getBoundingClientRect().height>80),label+': room image collapsed');
  await card.locator('[data-room-details]').click();
  await page.locator('#roomDetailsDialog').waitFor({state:'visible'});
  await page.keyboard.press('Escape');
  await page.locator('#roomDetailsDialog').waitFor({state:'hidden'});
  await roomSection.scrollIntoViewIfNeeded();
  await page.screenshot({path:new URL('client-room-cards-'+label+'.png',output).pathname});
  assert.equal(await roomSection.locator('[data-compare]').count(),0);
  for(const sectionId of ['rules','payments']){
   const section=page.locator('#'+sectionId);
   assert.equal(await section.locator('.rule-card-trigger,.rule-icon,.rule-toggle').count(),0);
   const openers=section.locator('[data-policy-open]');
   const isRules=sectionId==='rules';
   assert.equal(await openers.count(),1);
   assert.equal(await section.locator('.policy-item').count(),2);assert.equal(await section.locator('.policy-view-all svg').count(),1);
   for(const [index,opener] of [openers.first()].entries()){
    const heading=isRules?'House rules & cancellation':'Payments & fees';
    await opener.click();
    const drawer=page.locator('#policyDetailsDialog');
    await drawer.waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('#policyDetailsDialog').classList.contains('is-visible'));
    await drawer.evaluate(async el=>{await Promise.allSettled(el.getAnimations().map(animation=>animation.finished));});
    assert.equal(await drawer.locator('h2').textContent(),heading);
    assert.ok(await drawer.locator('li').count()>0);
    assert.equal(await drawer.locator('.policy-drawer-topic').count(),4);
    const policyGeometry=await drawer.evaluate(el=>{const r=el.getBoundingClientRect();return {right:r.right,height:r.height,viewportWidth:innerWidth,viewportHeight:innerHeight,overflow:getComputedStyle(document.documentElement).overflowY,transform:getComputedStyle(el).transform}});
    assert.ok(Math.abs(policyGeometry.right-policyGeometry.viewportWidth)<2&&Math.abs(policyGeometry.height-policyGeometry.viewportHeight)<2&&policyGeometry.overflow==='hidden',label+': policy drawer geometry/scroll lock '+JSON.stringify(policyGeometry));
    if(width>550)assert.ok((await drawer.boundingBox()).x>0);
    if(isRules)await page.keyboard.press('Escape');else await drawer.locator('.policy-dialog-done').click();
    await drawer.waitFor({state:'hidden'});
    assert.ok(await opener.evaluate(el=>el===document.activeElement));
   }
   if(await rail.isVisible()){
    await page.evaluate(id=>window.scrollTo({top:document.getElementById(id).getBoundingClientRect().top+scrollY-200,behavior:'instant'}),sectionId);
    await page.waitForTimeout(300);
    const edge=await rail.evaluate(el=>{const r=el.getBoundingClientRect(),h=document.querySelector('.site-header').getBoundingClientRect();return {top:r.top-h.bottom,bottom:innerHeight-r.bottom,gap:parseFloat(getComputedStyle(el.closest('.cta-aside')).getPropertyValue('--rail-edge-gap'))};});
    assert.ok(Math.abs(edge.top-edge.gap)<3&&Math.abs(edge.bottom-edge.gap)<3,label+': sticky rail lost equal edges at '+sectionId+' '+JSON.stringify(edge));
   }
  }
  const faqTrigger=page.locator('#aeFaqViewAll'),faqDrawer=page.locator('#aeFaqDialog');
  await faqTrigger.click();
  await faqDrawer.waitFor({state:'visible'});
  await faqDrawer.evaluate(async el=>{await Promise.allSettled(el.getAnimations().map(a=>a.finished));});
  const faqGeometry=await faqDrawer.evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,height:r.height,w:innerWidth,h:innerHeight}});
  assert.ok(Math.abs(faqGeometry.right-faqGeometry.w)<2&&Math.abs(faqGeometry.top)<2&&Math.abs(faqGeometry.height-faqGeometry.h)<2,label+': FAQ drawer geometry '+JSON.stringify(faqGeometry));
  if(width>550)assert.ok(faqGeometry.left>0);
  const faqQuestion=faqDrawer.locator('details summary').first();
  await faqQuestion.click();
  assert.ok(await faqQuestion.evaluate(el=>el.parentElement.open));
  await page.keyboard.press('Escape');
  await faqDrawer.waitFor({state:'hidden'});
  assert.ok(await faqTrigger.evaluate(el=>el===document.activeElement));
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
