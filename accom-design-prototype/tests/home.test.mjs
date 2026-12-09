import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import vm from 'node:vm';
const read=f=>readFile(new URL('../public/'+f,import.meta.url),'utf8');

/** Pull the inline `properties` array out of the archive without evaluating the page. */
function archiveProperties(html){
 const start=html.indexOf('const properties=')+'const properties='.length;
 let depth=0,inStr=false,esc=false,i=start;
 for(;i<html.length;i++){
  const c=html[i];
  if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;}
  else if(c==='"')inStr=true;
  else if(c==='[')depth++;
  else if(c===']'&&--depth===0)break;
 }
 return JSON.parse(html.slice(start,i+1));
}
async function homeCatalogue(){
 const ctx={window:{}};vm.createContext(ctx);vm.runInContext(await read('assets/home-catalogue.js'),ctx);
 return JSON.parse(JSON.stringify(ctx.window.ACCOM_HOME_CATALOGUE));
}

test('homepage has the nine blueprint sections in order',async()=>{
 const home=await read('index.html');
 const ids=['difference','cities','offers','find','consult','how','benefits','enquiry'];
 let last=home.indexOf('class="uk-hero"');assert.ok(last>0,'approved hero is kept first');
 for(const id of ids){const at=home.indexOf('id="'+id+'"');assert.ok(at>last,id+' follows the previous section');last=at;}
 assert.doesNotMatch(home.slice(home.indexOf('class="uk-hero"'),home.indexOf('id="home-sections"')),/UNITED KINGDOM/i); // hero only: no giant place-name text
 assert.match(home,/accom-home\.css/);assert.match(home,/accom-home\.js/);assert.match(home,/home-catalogue\.js/);
});

test('homepage catalogue mirrors the archive catalogue',async()=>{
 const [archive,home]=[archiveProperties(await read('listing-archive.html')),await homeCatalogue()];
 assert.equal(home.length,archive.length);
 for(const a of archive){
  const h=home.find(x=>x.id===a.id);assert.ok(h,'missing '+a.id);
  assert.equal(h.name,a.name);assert.equal(h.price,a.price);assert.deepEqual(h.types,a.types);
  assert.equal(h.bills,a.bills);assert.equal(h.url,a.url);
  for(const k of ['cashback','groupDiscount','propertyCashback','instalmentNote']) assert.equal(h.booking?.[k],a.booking?.[k],a.id+' booking.'+k);
 }
});

test('homepage images, links and archive handoff resolve to real things',async()=>{
 const home=await homeCatalogue(),html=await read('index.html'),css=await read('assets/accom-home.css');
 for(const p of home) if(!/^https:/.test(p.image)) await access(new URL('../public/'+p.image,import.meta.url));
 for(const m of html.matchAll(/(?:src|href)="(assets\/[^"?]+)/g)) await access(new URL('../public/'+m[1],import.meta.url));
 assert.match(css,/\.hm-/);
 // every filter parameter the homepage sends is read by the archive
 const [js,archive]=[await read('assets/accom-home.js'),await read('listing-archive.html')];
 for(const param of ['type','bills','budget','university','city','q']) assert.ok(archive.includes("params.get('"+param+"')"),'archive reads '+param);
 for(const param of ['type','bills','budget','university']) assert.ok(js.includes("key: '"+param+"'"),param);
 assert.match(js,/query.set\(d.key, d.key === 'bills' \? 'yes' : d.value\)/);
 assert.ok(js.includes('listing-archive.html?city='));
});

test('enquiry form never fakes a successful send',async()=>{
 const js=await read('assets/accom-home.js'),html=await read('index.html');
 assert.match(js,/AE_ENQUIRY_ENDPOINT/);
 assert.match(js,/if \(!res\.ok\) throw/);
 assert.match(js,/Nothing has been sent yet/);
 assert.doesNotMatch(js,/localStorage/);
 for(const f of ['firstName','lastName','phone','phoneCountry','email','city','occupyingIn','connectIn','source','consent']) assert.ok(html.includes('name="'+f+'"'),f);
 for(const f of ['weeklyBudget','budget','message','roomType','university']) assert.ok(!html.slice(html.indexOf('id="hm-enquiry"')).includes('name="'+f+'"'),'removed field '+f);
 assert.ok(html.includes('<span>Request assistance</span>'));
});

test('homepage floating glass navigation and mobile controls',async()=>{
 const html=await read('index.html'),css=await read('assets/accom-home-top.css'),js=await read('assets/accom-home-top.js');
 assert.match(html,/id="hn"/);assert.match(html,/Book Accommodation/);assert.match(html,/Book Assistance/);
 assert.match(html,/class="hn__link site-nav-login" href="login.html"/);
 assert.match(html,/aria-controls="hn-nav" aria-expanded="false"/);
 assert.match(css,/border-radius:999px/);assert.ok(css.includes('blur(9px) saturate(145%) contrast(1.04)'));assert.ok(css.includes('width:min(1360px,calc(100% - 40px))'));assert.ok(css.includes('--hn-h:60px'));
 assert.ok(css.includes('.uk-hero__media{-webkit-mask-image:linear-gradient'));assert.ok(css.includes('rgba(10,20,34,.68)'));
 assert.match(js,/aria-expanded/);assert.match(js,/Escape/);
});

test('five Accom differentiators are a static grid with the real promises and no unsupported claims',async()=>{
 const html=await read('index.html'),css=await read('assets/accom-home.css');
 const sec=html.slice(html.indexOf('id="difference"'),html.indexOf('id="cities"'));
 assert.equal((sec.match(/class="dif__card"/g)||[]).length,5);
 for(const h of ['Pay directly to accommodation','Right selection guidance','Post-occupancy</span> support','Clear cashback process','Intern &amp; Earn opportunities']) assert.ok(sec.includes(h),h);
 assert.match(sec,/We do not collect accommodation payments/);
 assert.equal((sec.match(/class="dif__marker"/g)||[]).length,5); // Workspace two-tone markers
 assert.doesNotMatch(sec,/dif__sym|dfx/);
 assert.match(sec,/work-right conditions/);
 assert.doesNotMatch(sec,/guarantee/i);
 const block=css.slice(css.indexOf('02 The Accom difference'),css.indexOf('03 City discovery'));
 assert.match(block,/repeat\(5,minmax\(0,1fr\)\)/);
 assert.doesNotMatch(block,/scroll-snap|overflow-x|min-width:\s*[1-9]\d*px/); // no carousel, no fixed minimum widths
 await assert.rejects(access(new URL('../public/_proto-dif.html',import.meta.url)),'temporary prototype removed');
});

test('city discovery is a static photographic grid with real, existing routes and local licensed photos',async()=>{
 const html=await read('index.html'),js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css');
 const sec=html.slice(html.indexOf('id="cities"'),html.indexOf('id="offers"'));
 assert.match(sec,/Explore student accommodation across the/);
 assert.match(sec,/From ensuite rooms to private studios/);
 assert.doesNotMatch(sec,/scroll-snap|carousel/i);
 const block=css.slice(css.indexOf('03 City discovery'),css.indexOf('04 Accommodation on offer'));
 assert.match(block,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(block,/\.cty__card--wide\{grid-column:span 2\}/);
 assert.doesNotMatch(block,/scroll-snap|overflow-x/);
 for(const c of ['coventry','nottingham','birmingham','leeds','glasgow']) await access(new URL('../public/assets/city-'+c+'.webp',import.meta.url));
 assert.doesNotMatch(js,/upload\.wikimedia|images\.unsplash/); // city photos are stored locally, not hot-linked
 assert.match(js,/listing-archive\.html\?city=/);               // cities with published homes open the archive pre-filtered
 assert.match(js,/accombyemlen\.com/);                           // other destinations use the real city pages
 assert.match(js,/Explore all cities/);assert.doesNotMatch(js,/Which city are you going to\?/);
 assert.match(js,/rel="noopener noreferrer"/);
});

test('property cards are built from the catalogue and only show genuine offers and instalment notes',async()=>{
 const js=await read('assets/accom-home.js');
 const fn=js.slice(js.indexOf('function renderProperties'),js.indexOf('function setupPropRail'));
 assert.match(fn,/offersOf\(b\)\.length - offersOf\(a\)\.length/); // genuine offers first, followed by other homes
 assert.match(fn,/p\.isDemo/);assert.doesNotMatch(fn,/Sample rent|Sample listing/);assert.match(fn,/pcard__glass/);
 assert.doesNotMatch(fn,/instalmentNote|pcard__hl|View property/); // clean price-only photo overlay
 assert.doesNotMatch(fn,/in [0-9] instalments|3 instalments|4 instalments/i);
 for(const field of ['p.name','p.address','p.image','weekly(p)','linkAttrs(p)','Starting from']) assert.ok(fn.includes(field),field);
 assert.doesNotMatch(fn,/rating|heart|favourite|compare/i);
});

test('quick filters use premium Workspace-style glass, one-shot shine and accessible selection',async()=>{
 const css=await read('assets/accom-home.css'),html=await read('index.html');
 const b=css.slice(css.indexOf('05 Quick filters'),css.indexOf('06 Consultation'));
 assert.match(b,/linear-gradient\(120deg,#ee151e 0%,#ed2024 55%,#e9232a 100%\)/);
 assert.match(b,/border-radius:30px/);
 assert.match(b,/linear-gradient\(165deg,rgba\(255,255,255,\.27\)/);
 assert.match(b,/blur\(18px\) saturate\(1\.35\)/);
 assert.match(b,/top:-45%;left:-65%;width:52%;height:190%;transform:skewX\(-20deg\)/);
 assert.match(b,/@keyframes accom-filter-shine\{/);
 assert.match(b,/\.hm-pill:hover::after,\.hm-pill:focus-visible::after\{animation:accom-filter-shine \.85s ease-out 1\}/);
 assert.doesNotMatch(b,/infinite/);
 assert.match(b,/width:30px;height:30px;border-radius:9px;background:#fff/);
 assert.match(b,/\.hm-pill:hover/);
 assert.doesNotMatch(html,/Explore matching homes/);
});

test('consultation ticket reproduces the Workspace two-layer construction with Accom copy',async()=>{
 const css=await read('assets/accom-home.css'),html=await read('index.html');
 const b=css.slice(css.indexOf('06 Consultation'),css.indexOf('07 How to book'));
 assert.match(b,/minmax\(0,1fr\) minmax\(0,1fr\);gap:var\(--hm-split-gap\)/);
 assert.match(b,/aspect-ratio:510\/280/);
 assert.match(b,/rotate\(2\.5deg\) translate\(5px,5px\)/);
 assert.match(b,/rotate\(-1\.2deg\)/);
 assert.match(b,/linear-gradient\(150deg,#ffd04d,#ffb900 55%,#f5a800\)/);
 assert.match(b,/--stub:70px/);
 assert.match(b,/accom-consult-sheen 6s ease-in-out 1\.8s infinite/);
 assert.match(b,/@keyframes accom-consult-sheen\{0%,56%\{left:-55%;opacity:0\}62%\{opacity:1\}82%,100%\{left:130%;opacity:0\}\}/);
 assert.match(b,/dashed/);
 const sec=html.slice(html.indexOf('id="consult"'),html.indexOf('id="how"'));
 for(const t of ['ACCOMMODATION CONSULTATION','Talk to us before','Room options','Weekly budget','Move-in plans','Your next home.','Made easy.','Start with a conversation.']) assert.ok(sec.includes(t),t);
 assert.match(sec,/data-intent="consultation"/);
 assert.doesNotMatch(sec,/30% ?OFF|tel:|wa\.me|whatsapp/i);                          // no Workspace offer, phone or WhatsApp
});

test('how-to-book illustration uses the Workspace timing architecture, with every path individually timed',async()=>{
 const html=await read('index.html'),js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css');
 const sec=html.slice(html.indexOf('id="how"'),html.indexOf('id="benefits"'));
 const paths=[...sec.matchAll(/<path class="hs-draw[^"]*"[^>]*>/g)].map(m=>m[0]);
 assert.ok(paths.length>=150,'detailed scene: '+paths.length);
 const starts=new Set();
 for(const p of paths){
  assert.match(p,/pathLength="1"/);
  const s=+p.match(/data-s="([\d.]+)"/)[1],e=+p.match(/data-e="([\d.]+)"/)[1];
  assert.ok(s>=0&&e>s&&e<=0.95,'timing '+p.slice(0,60));starts.add(s);
 }
 assert.ok(starts.size>=80,'timings are not identical: '+starts.size);
 assert.ok(paths.filter(p=>/data-f="/.test(p)).length>=15);                           // selective fills
 assert.match(sec,/class="hs-ground"/);assert.match(sec,/class="hs-tip"/);assert.match(sec,/viewBox="0 0 1800 244"/);
 assert.match(css,/\.hs-draw\{[^}]*stroke-width:2\.6/);assert.match(css,/\.hs-fine\{stroke-width:1\.5\}/);assert.match(css,/\.hs-ground\{[^}]*stroke-width:3\.4/);
 assert.match(css,/mask-image:linear-gradient\(180deg,transparent 0%,#000 30%\)/);assert.match(css,/-webkit-mask-image/);
 assert.match(js,/TH = \[0\.01, 0\.13, 0\.25\]/);assert.match(js,/END = 0\.95/);assert.match(js,/D = 1400/);
 assert.match(js,/strokeDashoffset = 1 - tr/);assert.match(js,/\(p - o\.e\) \/ 0\.05/);   // fill reveals over .05 after the stroke
 assert.doesNotMatch(js,/gsap|ScrollTrigger/);                                          // no new dependency
 assert.doesNotMatch(js.slice(js.indexOf('/* ---------- 07 How to book'),js.indexOf('/* ---------- 08 Benefits')),/setInterval/); // one playback for the illustration, independent review timer allowed
 assert.match(css,/--rise:30px/);assert.match(css,/margin-top:calc\(var\(--rise\)\*2\)/);
 assert.doesNotMatch(css,/\.hs-step:nth-child\(3\) \.hs-step-num\{background:var\(--hm-ink\)\}/); // third badge is red
 for(const t of ['Tell us your requirements','Find the right accommodation','Select and book','HOW TO GET STARTED','Talk with us']) assert.ok(sec.includes(t),t);
 assert.doesNotMatch(sec,/collect.{0,30}payment/i);
});

test('benefits retain all four original Accom benefits in the managed-office stack',async()=>{
 const html=await read('index.html'),css=await read('assets/accom-home.css');
 const sec=html.slice(html.indexOf('id="benefits"'),html.indexOf('id="enquiry"'));
 const rows=[...sec.matchAll(/<article class="we-bn-card[^>]*>[\s\S]*?<\/article>/g)].map(m=>m[0]);
 assert.equal(rows.length,4);
 assert.deepEqual(rows.map(r=>r.match(/data-accent="(\w+)"/)[1]),['red','yellow','red','yellow']);
 for(const r of rows) assert.equal((r.match(/<li>/g)||[]).length,4);
 const imgs=rows.map(r=>r.match(/<img src="([^"]+)"/)[1]);assert.equal(new Set(imgs).size,4);
 for(const h of ['Guidance by a dedicated consultant, not by a sales agent','Book here, meet us there','Earn cashback &amp; offers','Work opportunities for international students']) assert.ok(sec.includes(h),h);
 assert.doesNotMatch(sec,/Make informed decisions|Illustrative image/);
 assert.doesNotMatch(sec,/£\d/);                                                          // unverified cashback / stipend figures are not published
 assert.doesNotMatch(sec,/we-bn-note|Earnings and employment are not guaranteed/);assert.match(sec,/subject to eligibility/);
 const b=css.slice(css.indexOf('08 Benefits'),css.indexOf('09 Why us'));
 const stack=await read('assets/accom-benefits-workspace.css');assert.ok(stack.includes('position:sticky'));assert.ok(stack.includes('overflow:visible'));
 assert.ok((await read('assets/accom-benefits-workspace.js')).includes('prefers-reduced-motion: no-preference'));
 assert.match(css,/\.hm-ticks li::before\{[^}]*background:var\(--hm-red\)/);
 for(const f of ['benefit-consultant','benefit-ambassadors','benefit-cashback','benefit-careers']) assert.ok(sec.includes(f+'.webp'),f);
 assert.match(sec,/Consult an expert/);
});

test('why us: original punchline, three statistics, founder note beside a simple eight-field form',async()=>{
 const html=await read('index.html'),js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css');
 const sec=html.slice(html.indexOf('id="enquiry"'),html.indexOf('</main>'));
 assert.match(sec,/More than just<\/span> an accommodation booking platform!/);
 for(const s of ['4.9','Rated on Google','4200+','Rooms listed','100+','Students supported']) assert.ok(sec.includes('>'+s+'<'),s);
 assert.match(sec,/every 3rd student I spoke to was facing the same issues/);assert.match(sec,/M\. Amaan Mirza/);assert.match(sec,/Founder, Emlen Group/);assert.match(sec,/founder-amaan-mirza\.webp/);
 assert.doesNotMatch(sec,/id="reviews"|Anonymous student feedback/);
 assert.doesNotMatch(sec,/★|rating-stars|<cite/);                                       // no invented names or star ratings
 const fields=[...sec.matchAll(/<(?:input|select)[^>]*name="(\w+)"/g)].map(m=>m[1]).filter(n=>!['intent','consent','promotions'].includes(n));
 assert.deepEqual(fields,['firstName','lastName','phoneCountry','phone','email','city','occupyingIn','connectIn','source']);
 for(const m of ['January','December']) assert.ok(js.includes(m));
 for(const o of ['Morning (10am-12pm)','Afternoon (12pm-3pm)','Evening (3pm-6pm)','Night (6pm-9pm)','Google Search','Facebook/Instagram Ads','Agent','Referral']) assert.ok(sec.includes(o),o);
 for(const id of ['f-first','f-last','f-phone','f-email','f-city','f-month','f-connect','f-source']) assert.match(sec,new RegExp('<label class="hm-form-label" for="'+id+'">'));
 assert.match(sec,/aria-label="Country calling code"/);
 assert.doesNotMatch(sec,/checked/);                                                    // consent never preselected
 assert.match(sec,/name="consent" required/);assert.doesNotMatch(sec,/name="promotions"/);assert.match(js,/promotions: false/);
 assert.match(js,/name: \(v\('firstName'\) \+ ' ' \+ v\('lastName'\)\)\.trim\(\)/);   // backend `name` stays first + last
 assert.match(js,/phone: dial\(\) \+/);assert.match(js,/AE_ENQUIRY_ENDPOINT/);assert.match(js,/Nothing has been sent yet/);
 assert.doesNotMatch(js,/localStorage|sessionStorage/);
 assert.match(css,/\.hm-stat\{[^}]*linear-gradient\(180deg,#ed2024 0%,#c4141d 100%\)/);
 assert.match(css,/\.hm-why\{[^}]*grid-template-columns:minmax\(0,1\.16fr\) minmax\(0,\.9fr\)/);
 assert.match(css,/\.hm-fld :is\(input:not\(\[type=checkbox\]\),select\)\{[^}]*height:46px;padding:0 14px;[^}]*border-radius:10px/);
 assert.match(css,/\.hm-submit\{display:inline-flex;[^}]*background:#ed2024/);
 const codes=await read('assets/country-codes.js');assert.ok((codes.match(/\|/g)||[]).length>300);assert.match(codes,/GB\|United Kingdom\|44/);assert.match(codes,/IN\|India\|91/);
});

test('hero image dissolves beneath the cards into a shared white canvas',async()=>{
 const top=await read('assets/accom-home-top.css'),css=await read('assets/accom-home.css');
 assert.ok(top.includes('mask-image:linear-gradient(to bottom,#000 0%,#000 54%'));
 assert.ok(top.includes('transparent 100%)'));
 assert.ok(top.includes('--hero-overlap:86px'));assert.ok(top.includes('--hero-overlap:56px'));
 assert.ok(css.includes('margin-top:calc(-1 * var(--hero-overlap,84px))'));
 assert.ok(css.includes('background:transparent'));
});

test('city tiles show only the destination and share one right-facing chevron component',async()=>{
 const js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css');
 const fn=js.slice(js.indexOf('function renderCities'),js.indexOf('function setupRail')>0?js.indexOf('function setupRail'):js.indexOf('04 Properties'));
 assert.match(js,/const cityArrow = \(\) =>/);
 assert.equal((fn.match(/cityArrow\(\)/g)||[]).length,2);                                    // city tiles + the "See all covered cities" tile
 assert.doesNotMatch(js,/M7 17 17 7/);                                                       // no diagonal north-east arrow anywhere
 assert.doesNotMatch(fn,/<small>|£|weekly\(|' student home/);                                  // no prices or counts on city tiles
 assert.doesNotMatch(css,/\.cty__txt small/);
});

test('offers rail has no statistic filler, aligned price rows and an isolated local-only design preview',async()=>{
 const js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css'),html=await read('index.html'),ignore=await readFile(new URL('../.gitignore',import.meta.url),'utf8');
 assert.doesNotMatch(js,/pcard--all/);assert.doesNotMatch(css,/pcard--all/);
 const head=html.slice(html.indexOf('id="offers"'),html.indexOf('id="hm-props"'));
 assert.match(head,/View all accommodation/);assert.doesNotMatch(head,/id="hm-pprev"|id="hm-pnext"/);
 assert.match(css,/\.pcard__link\{[^}]*display:flex/);assert.match(css,/\.pcard__img\{[^}]*aspect-ratio:4\/3/);
 // preview mode: only on a local hostname AND an explicit query, loaded from a git-ignored file that index.html never references
 assert.match(js,/\['localhost', '127\.0\.0\.1', '\[::1\]'\]\.includes\(location\.hostname\)/);
 assert.match(js,/design-preview=offers/);
 assert.doesNotMatch(html,/home-preview|design-preview|ACCOM_PREVIEW/);
 assert.match(ignore,/public\/assets\/dev\//);
});

test('quick filters fill the panel in balanced rows and retain the archive handoff',async()=>{
 const css=await read('assets/accom-home.css'),js=await read('assets/accom-home.js'),html=await read('index.html');
 const b=css.slice(css.indexOf('05 Quick filters'),css.indexOf('06 Consultation'));
 assert.match(b,/\.hm-find::before\{[^}]*border-radius:50%[^}]*box-shadow/);
 assert.doesNotMatch(b,/text-decoration/);
 assert.match(b,/repeat\(var\(--cols,4\),minmax\(0,1fr\)\)/);
 assert.match(b,/grid-template-areas:'title' 'filters'/);
 assert.match(css,/grid-template-areas:'title' 'filters'/);
 assert.match(js,/defs\.length <= 6 \? 3 : defs\.length <= 8 \? 4 : 5/);
 assert.match(js,/query.set\(d.key, d.key === 'bills' \? 'yes' : d.value\)/);
 assert.match(js,/listing-archive\.html\?' \+ esc\(query.toString\(\)\)/);
 assert.match(html,/id="hm-filters" aria-labelledby="find-title"/);
});

test('booking section is compact, lighter and gradient-carded with a mask-faded, quarter-opacity illustration',async()=>{
 const css=await read('assets/accom-home.css');
 const b=css.slice(css.indexOf('07 How to book'),css.indexOf('08 Benefits'));
 assert.match(b,/--rise:30px/);
 assert.match(b,/\.hs-card\{[^}]*min-height:150px[^}]*linear-gradient\(180deg,#fde7e7 0%,#fff7f7 35%,#fff 85%\)/);
 assert.match(b,/\.hs-step:nth-child\(2\) \.hs-card\{background:linear-gradient\(180deg,#fff0bd 0%,#fffaed 35%,#fff 85%\)\}/);
 assert.match(b,/\.hs-stage\{[^}]*opacity:\.25[^}]*-webkit-mask-image:linear-gradient\(180deg,transparent 0%,#000 30%\)[^}]*mask-image:linear-gradient\(180deg,transparent 0%,#000 30%\)/);
 assert.doesNotMatch(b,/\.hs-step:nth-child\(3\) \.hs-step-num/);                         // badge 3 has no override: red like badge 1 (yellow only for 2)
 assert.doesNotMatch(b,/\.hs-card\{[^}]*opacity/);                                          // only the illustration is faded
});

test('homepage property rail has photo-overlay details, genuine offers first and no blanket offer disclaimer',async()=>{
 const html=await read('index.html'),js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css');
 assert.doesNotMatch(html,/Offers are shown only where they are listed/);
 assert.match(js,/catalogue\.filter\(\(p\) => p\.name && p\.url\)/);
 assert.match(js,/if \(p\.isDemo && !p\.preview\) return \[\]/);
 assert.match(js,/pcard__glass/);assert.match(css,/\.pcard__glass\{[^}]*background:transparent[^}]*border:0/);
 assert.match(html,/hm-shell__head/);
});

test('every homepage property is a single clickable card with price in the image and no separate CTA',async()=>{
 const js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css');
 const fn=js.slice(js.indexOf('function renderProperties'),js.indexOf('function setupPropRail'));
 assert.match(fn,/<a class="pcard__link"/);
 assert.equal((fn.match(/<a class=/g)||[]).length,1);
 assert.match(fn,/pcard__glass"><div class="pcard__price"/);
 assert.doesNotMatch(fn,/Price on request/);assert.doesNotMatch(fn,/Sample rent|Sample listing/);
 assert.doesNotMatch(fn,/pcard__hl|pcard__foot|View property|pcard__inst/);
 assert.match(css,/\.pcard__link:focus-visible/);
});

test('property card price is directly over the photo with genuine offer badges and indicative rates identified',async()=>{
 const js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css');
 const fn=js.slice(js.indexOf('function renderProperties'),js.indexOf('function setupPropRail'));
 // markup: label + price + unit only; no arrow button anywhere
 assert.doesNotMatch(fn,/pcard__arrow/);assert.doesNotMatch(css,/pcard__arrow/);
 assert.match(fn,/Starting from/);assert.match(fn,/<i>\/week/);
 assert.doesNotMatch(fn,/Sample listing|Sample rent/);assert.match(fn,/offers\[0\]\.replace/);assert.match(fn,/price = weekly\(p\)/);assert.doesNotMatch(fn,/Starting from · guide price/);assert.match(fn,/priceNote\.hidden/); // estimate disclosure moved outside card images
 // the glass hugs its content (no full-width left/right stretch) and is anchored bottom-left
 const glass=css.match(/\.pcard__glass\{[^}]*\}/g).join('');
 assert.match(glass,/width:fit-content/);assert.match(glass,/left:12px/);assert.match(glass,/bottom:12px/);
 assert.doesNotMatch(glass,/right:10px/);assert.match(glass,/background:transparent;border:0;box-shadow:none;backdrop-filter:none/);
 // typography hierarchy: Bricolage price, Poppins label and unit
 assert.match(css,/\.pcard__price b\{[^}]*var\(--hm-head\)/);assert.match(css,/\.pcard__price small\{[^}]*var\(--hm-body\)/);
 // badge: small blurred glass with navy text; hover feedback on the name and photo; motion and backdrop-filter fallbacks
 assert.match(css,/#offers \.pcard__offer\{background:linear-gradient/);assert.doesNotMatch(css,/\.pcard__offer:not\(\.pcard__offer--neutral\)::before/);
 assert.match(css,/\.pcard__link:hover \.pcard__name/);assert.match(css,/\.pcard__link:hover \.pcard__img img[^{]*\{transform:scale\(1\.035\)\}/);
 assert.match(css,/@supports not \(\(-webkit-backdrop-filter:blur\(1px\)\) or \(backdrop-filter:blur\(1px\)\)\)/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.pcard__img img,\.pcard__name/);
});

test('five formerly duplicated room images use distinct property-specific source references',async()=>{
 const home=await homeCatalogue();
 const ids=['melrose','arbury','bright','tribu','rex'];
 const rows=ids.map(id=>home.find(p=>p.id===id));
 assert.ok(rows.every(p=>p && p.isDemo && /^https:\/\//.test(p.image) && /^https:\/\//.test(p.photoSource) && p.photoCredit && p.photoAlt));
 assert.equal(new Set(rows.map(p=>p.image)).size,ids.length);
 const js=await read('assets/accom-home.js');
 assert.match(js,/data-photo-source/);assert.match(js,/Photo unavailable/);
 assert.match(js,/if \(p\.isDemo && !p\.preview\) return \[\]/);
});

test('Why Us removes the review carousel and retains founder and enquiry',async()=>{
 const html=await read('index.html'),js=await read('assets/accom-home.js');
 assert.doesNotMatch(html,/id="reviews"/);assert.ok(html.includes('hm-founder'));assert.ok(html.includes('Request assistance'));assert.doesNotMatch(js,/showReview|hm-review__next/);
});

test('enquiry form is minimal with accessible labels, unified phone control and preserved fields',async()=>{
 const html=await read('index.html'),css=await read('assets/accom-home.css');
 const form=html.slice(html.indexOf('<form class="hm-form hm-form--simple"'),html.indexOf('</form>',html.indexOf('<form class="hm-form hm-form--simple"')));
 assert.equal((form.match(/class="hm-form-label"/g)||[]).length,8);
 assert.match(form,/placeholder="First name"/);assert.match(form,/placeholder="Mobile number"/);
 assert.match(form,/>Preferred contact time<\/option>/);assert.match(form,/>How did you hear about us\?<\/option>/);
 assert.match(form,/name="consent" required/);assert.doesNotMatch(form,/name="promotions"/);
 assert.match(css,/\.hm-form--simple \.hm-fld>\.hm-form-label\{[^}]*clip-path:inset\(50%\)/);
 assert.match(css,/\.hm-form--simple \.hm-phone\{[^}]*border:1px solid/);
 assert.match(css,/\.hm-form--simple \.hm-err\[hidden\]/);
});

test('homepage uses shared section spacing and heading tokens without legacy section overrides',async()=>{
 const css=await read('assets/accom-home.css');
 assert.match(css,/--hm-section-space:40px;--hm-section-title:36px;--hm-title-gap:32px/);
 assert.match(css,/\.hm-sec\{padding:var\(--hm-section-space\) 0/);
 assert.match(css,/\.hm h2\{margin:0;font:700 var\(--hm-section-title\)/);
 assert.match(css,/\.hm-head\{margin-bottom:var\(--hm-title-gap\)/);
 assert.match(css,/#enquiry\{background:#fff;padding-block:var\(--hm-section-space\)/);
 assert.match(css,/\.hm \.hm-why__left h2\{[^}]*font-size:var\(--hm-section-title\)/);
 assert.match(css,/#offers \.pcard__glass\{right:auto;width:fit-content/);
 assert.match(css,/#offers \.pcard__price\{display:flex;flex-direction:column/);
});

test('enquiry defaults to India, mirrors original dropdown choices and validates without blur-driven layout shifts',async()=>{
 const html=await read('index.html'),js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css');
 const cities=JSON.parse(js.match(/const FORM_CITIES = (\[[^\n]+\]);/)[1]);
 assert.equal(cities.length,78);assert.equal(new Set(cities).size,cities.length);
 for(const city of ['Aberdeen','Brighton & Hove','Kingston-upon-Hull','Newcastle-upon-Tyne','York']) assert.ok(cities.includes(city));
 assert.match(js,/const defaultCountry = countries.some\(\(c\) => c.iso === 'IN'\) \? 'IN'/);
 assert.match(js,/cc.value = defaultCountry/);assert.doesNotMatch(js,/navigator.language/);
 assert.match(js,/let attempted = false/);assert.match(js,/if \(attempted\) setErr/);
 assert.match(js,/form.elements\[first\].focus\(\{ preventScroll: true \}\)/);
 assert.match(css,/\.hm-fld>\.hm-err\[hidden\]\{visibility:hidden\}/);
 assert.match(css,/select\.hm-form-select\{[^}]*background-image:url/);
 assert.match(html,/class="hm-err" aria-live="polite"/);
});

test('homepage footer matches property-page wordmark layout and indicative rate stays with the price',async()=>{
 const html=await read('index.html'),css=await read('assets/accom-home.css'),js=await read('assets/accom-home.js');
 assert.match(html,/<footer class="hm-footer page-footer-shell">/);
 assert.match(html,/src="\/assets\/accom-approved-logo\.svg"/);assert.match(html,/aria-label="Student accommodation locations"/);
 assert.match(css,/\.hm-footer\.page-footer-shell\{[^}]*border:0;background:#101d33/);
 assert.doesNotMatch(html,/hm-rate-note|Indicative rates for illustrative listings/);
 assert.ok(js.includes('<small>Starting from</small>'));assert.ok(!js.includes('Price on request'));assert.ok(!html.includes('id="hm-price-note"'));assert.doesNotMatch(js,/>Estimated rate<|pcard__rate-status/);assert.doesNotMatch(js,/>Indicative<\/span>/);
 assert.doesNotMatch(html,/id="hm-go"|id="hm-pprev"|id="hm-pnext"/);
});

test('homepage uses clean section wrappers, hidden rail scrollbar and aligned enquiry columns',async()=>{
 const css=await read('assets/accom-home.css');
 assert.ok(css.includes('scrollbar-width:none;padding:5px 5px 12px'));
 assert.match(css,/#offers \.prail::-webkit-scrollbar\{display:none\}/);
 assert.match(css,/#home-sections>\.hm-sec>\.hm-w\{margin-block:0\}/);
 assert.match(css,/#enquiry \.hm-shell\{justify-content:flex-start/);
 assert.match(css,/\.hm-why\{grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\);gap:var\(--hm-split-gap\);align-items:start/);
});

test('homepage has 80px section rhythm, sticky desktop enquiry, glass offers and separate image attribution',async()=>{
 const html=await read('index.html'),css=await read('assets/accom-home.css'),js=await read('assets/accom-home.js');
 assert.doesNotMatch(html,/Photo credits|Image credits:|id="hm-credits-text"/);
 assert.match(html,/href="image-sources.html"/);
 assert.doesNotMatch(js,/Indicative rate|hm-credits-text/);
 assert.match(css,/#enquiry \.hm-why__right\{position:sticky;top:96px/);
 assert.match(css,/#offers \.pcard__offer\{[^}]*backdrop-filter:blur\(22px\) saturate\(1\.55\)/);
 assert.ok([...css.matchAll(/--hm-section-space:(\d+)px/g)].every(m=>m[1]==='40'));
 const sources=await read('image-sources.html');assert.match(sources,/Colin Smith/);assert.match(sources,/Stinglehammer/);
});

 test('refined home cards retain pointer hover, shared city size and integrated property details',async()=>{
 const css=await read('assets/accom-home.css'),js=await read('assets/accom-home.js'),top=await read('assets/accom-home-top.js');
 assert.ok(css.includes('left:var(--mx,50%)'));assert.match(top,/pointerenter/);assert.match(top,/pointerleave/);
 assert.ok(css.includes('#offers .pcard__details{flex:1;min-width:0;border-top:'));assert.ok(js.includes('class="pcard__details"'));
 assert.ok(css.includes('#cities .cty__more{grid-column:auto;height:300px'));assert.ok((await read('assets/accom-benefits-workspace.css')).includes('#benefits{overflow:visible}'));
 assert.doesNotMatch(await read('assets/accom-benefits-workspace.js'),/ScrollTrigger\.create|gsap\.ticker/);assert.match(js,/More cities to explore/);
});

test('benefits use a native sticky stack without scroll interception',async()=>{const html=await read('index.html'),js=await read('assets/accom-benefits-workspace.js'),css=await read('assets/accom-benefits-workspace.css');assert.match(html,/More than a platform<\/span> <span[^>]*>to book\./);assert.equal((html.match(/class="we-bn-face we-bn-back"/g)||[]).length,4);assert.match(css,/position:sticky/);assert.doesNotMatch(js,/ScrollTrigger\.create|gsap\.ticker|scrollTo\(/);});

test('hero reveals highlight headings before body copy and navbar lettering stays crisp',async()=>{const css=await read('assets/accom-home-top.css');assert.ok(css.includes('min-height:max(580px,calc(100svh - 4px))'));assert.ok(css.includes('text-shadow:none;filter:none'));assert.ok(css.includes('.hn .hn__logo img{filter:none;text-shadow:none}'));});

test('searchable destination pill filters offers while original quick filters remain independent',async()=>{const html=await read('index.html'),js=await read('assets/accom-home.js'),css=await read('assets/accom-home.css'),archive=await read('listing-archive.html');assert.match(html,/id="offer-university"/);assert.ok(js.includes('.filter(universityMatches)'));assert.ok(!js.includes("query.set('university',chosenUniversity())"));assert.ok(js.includes('catalogue.map(universityOf).filter(Boolean)'));assert.ok(js.includes("'?university='+encodeURIComponent(city)"));assert.match(html,/role="combobox"/);assert.ok(js.includes('universityEmpty.hidden=!!ranked.length'));assert.ok(css.includes('@keyframes offer-university-shake'));assert.ok(css.includes('prefers-reduced-motion:reduce'));assert.ok(archive.includes("if(requestedCity)$('city').value=requestedCity"));});

test('benefit stack falls back to normal flow when content does not fit',async()=>{const js=await read('assets/accom-benefits-workspace.js'),css=await read('assets/accom-benefits-workspace.css');assert.ok(js.includes('copy.scrollHeight>copy.clientHeight+3'));assert.ok(js.includes("sec.classList.remove('we-bn-native')"));assert.match(css,/prefers-reduced-motion:reduce/);});

test('public pages share approved footer and location links',async()=>{const pages=await Promise.all(['index.html','listing-archive.html','property-listing.html','listing-page.html','login.html','image-sources.html'].map(read));const nav=pages[0].match(/<nav aria-label="Student accommodation locations">[\s\S]*?<\/nav>/)[0];for(const page of pages){assert.ok(page.includes(nav));assert.match(page,/accom-universal-footer\.css/);assert.match(page,/class="ae-footer-brand"/);assert.match(page,/href="\/listing-archive\.html\?city=Kingston"/);}});

test('archive pagination follows filtered and sorted results',async()=>{const html=await read('listing-archive.html');assert.match(html,/id="archivePagination"/);assert.match(html,/const ARCHIVE_PAGE_SIZE=8/);assert.match(html,/const out=selected\(\)/);assert.match(html,/out\.slice\(offset,offset\+ARCHIVE_PAGE_SIZE\)/);assert.match(html,/aria-current="page"/);});

test('benefit flip uses the Workspace full 360-degree rotation without capturing scroll',async()=>{const js=await read('assets/accom-benefits-workspace.js'),css=await read('assets/accom-benefits-workspace.css');assert.match(js,/-360\*\(1-e\)/);assert.match(css,/backface-visibility:hidden/);assert.match(js,/t\*t\*t\*\(t\*\(t\*6-15\)\+10\)/);assert.match(js,/addEventListener\('scroll',schedule,\{passive:true\}\)/);assert.doesNotMatch(js,/preventDefault\(|ScrollTrigger\.create|scrollTo\(/);});
