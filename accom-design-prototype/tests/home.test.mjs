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
 for(const param of ["add('type'","add('bills'","add('budget'","add('university'"]) assert.ok(js.includes(param));
 assert.ok(js.includes('listing-archive.html?city='));
});

test('enquiry form never fakes a successful send',async()=>{
 const js=await read('assets/accom-home.js'),html=await read('index.html');
 assert.match(js,/AE_ENQUIRY_ENDPOINT/);
 assert.match(js,/if \(!res\.ok\) throw/);
 assert.match(js,/Nothing has been sent yet/);
 assert.doesNotMatch(js,/localStorage/);
 for(const f of ['name','email','phone','where','movein','budget','message','consent']) assert.ok(html.includes('name="'+f+'"'),f);
 assert.match(html,/Request a consultation/);
 assert.doesNotMatch(html,/testimonial/i); // no unverified reviews
});

test('homepage navigation is three plain text links over the hero, with the real logo',async()=>{
 const html=await read('index.html'),css=await read('assets/accom-home-top.css');
 assert.match(html,/id="hn"/);assert.doesNotMatch(html,/<header class="header"/);
 for(const href of ['listing-archive.html','#enquiry']) assert.ok(html.includes('class="hn__link" href="'+href),href);
 assert.ok(html.includes('class="hn__link site-nav-login" href="login.html"'),'Login keeps site-nav-login so dashboard-link.js can route it to the dashboard');
 const nav=html.slice(html.indexOf('<nav class="hn__nav"'),html.indexOf('</nav>'));
 assert.doesNotMatch(nav,/<svg/); // no navigation icons
 assert.doesNotMatch(css.slice(css.indexOf('.hn__link{'),css.indexOf('/* sticky')),/backdrop-filter|box-shadow|border:/); // no button containers
 for(const f of ['accom-logo.png','accom-logo-white.png']) await access(new URL('../public/assets/'+f,import.meta.url));
 assert.doesNotMatch(css,/drop-shadow/); // no glow around the logo
 assert.match(css,/\.uk-trust svg\{stroke:#ffb900/i);
 assert.match(css,/min-height:clamp\(540px,72svh,820px\)/);
 assert.match(css,/prefers-reduced-motion/);
});

test('five Accom differentiators are a static grid with the real promises and no unsupported claims',async()=>{
 const html=await read('index.html'),css=await read('assets/accom-home.css');
 const sec=html.slice(html.indexOf('id="difference"'),html.indexOf('id="cities"'));
 assert.equal((sec.match(/class="dif__card"/g)||[]).length,5);
 for(const h of ['Pay directly to accommodation','Right selection guidance','Post-occupancy</span> support','Clear cashback process','Intern &amp; Earn opportunities']) assert.ok(sec.includes(h),h);
 assert.match(sec,/We do not collect accommodation payments/);
 assert.equal((sec.match(/class="dif__star"/g)||[]).length,5); // decorative yellow stars, no illustrations
 assert.doesNotMatch(sec,/dif__sym|dfx/);
 assert.match(sec,/work-right conditions/);
 assert.doesNotMatch(sec,/guarantee/i);
 const block=css.slice(css.indexOf('02 The Accom difference'),css.indexOf('03 Location'));
 assert.match(block,/repeat\(5,minmax\(0,1fr\)\)/);
 assert.doesNotMatch(block,/scroll-snap|overflow-x|min-width:\s*[1-9]\d*px/); // no carousel, no fixed minimum widths
 await assert.rejects(access(new URL('../public/_proto-dif.html',import.meta.url)),'temporary prototype removed');
});
