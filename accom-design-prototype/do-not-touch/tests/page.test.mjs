import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const read = f => readFile(new URL('../../public/'+f,import.meta.url),'utf8');
test('only the approved listing page is a property layout',async()=>{
 const page=await read('listing-page.html');
 const files=await readdir(new URL('../../public/',import.meta.url));
 assert.ok(!files.includes('listing-page-3-glass.css'),'obsolete Page 3 stylesheet');
 for(const file of files.filter(f=>/^listing(?:-page(?:-\d+)?)?\.html$/.test(f)&&f!=='listing-page.html')){
  const legacy=await read(file);assert.match(legacy,/location\.replace\('listing-page\.html'/);assert.doesNotMatch(legacy,/id="rooms"/);
 }
 assert.match(page,/<h1[^>]*>iQ Kingston/);
 for(const id of ['weGal','property-identity','overview','offers','amenities','location','ambassadors','rooms','rules','payments','faqs','reviews','similar-properties','railPrice','galleryDialog','roomDetailsDialog']){
  assert.match(page,new RegExp('id=["\x27]'+id+'["\x27]'));
 }
 assert.match(page,/Bricolage\+Grotesque/);
 assert.match(page,/family=Poppins/);
 assert.match(page,/responsive\.css/);
 for(const file of ['listing.html','listing-page-2.html','listing-page-3.html']){
  const redirect=await read(file);
  assert.match(redirect,/rel="canonical" href="listing-page.html"/);
  assert.match(redirect,/location\.replace\('listing-page\.html'\+location\.search\+location\.hash\)/);
  assert.doesNotMatch(redirect,/id="rooms"/);
 }
});
test('home, archive and secure dashboard bridge remain available',async()=>{
 const [home,archive,login,config,bridge]=await Promise.all(['index.html','listing-archive.html','login.html','dashboard-config.js','dashboard-link.js'].map(read));
 assert.match(home,/listing-archive\.html/);
 assert.match(archive,/listing-page\.html/);
 assert.match(login,/dashboard-link\.js/);
 assert.doesNotMatch(login,/href="listing(?:-page-[23])?\.html"/);
 assert.match(login,/href="listing-page\.html"/);
 assert.doesNotMatch(login,/type="password"/);
 assert.ok(bridge.includes("new URL('/login', origin)"));
 assert.ok(config.includes("window.AE_DASHBOARD_ORIGIN = 'https://dashboard.skillsalazar.com';"));
 const page=await read('listing-page.html');
 assert.match(page, /<footer class="page-footer-shell">[^]*?<a href="https:\/\/dashboard\.skillsalazar\.com\/legal">Legal<\/a>[^]*?<\/footer>/);
});

test('payments precede rules and removed landmark categories have no pins',async()=>{
 const page=await read('listing-page.html');
 assert.ok(page.indexOf('href="#payments"') < page.indexOf('href="#rules"'));
 assert.ok(page.indexOf('id="payments"') < page.indexOf('id="rules"'));
 assert.doesNotMatch(page,/Health & wellbeing|Leisure & outdoors/);
 const points=JSON.parse(page.match(/const points=(\[[^\n]+\]), home=/)[1]);
 const rows=[...page.matchAll(/data-point="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(points.length,8);
 assert.deepEqual(rows,points.map(p=>p.id));
 assert.deepEqual([...page.matchAll(/<span class="ae-landmark-number">(\d+)<\/span>/g)].map(m=>Number(m[1])),[1,2,3,4,5,6,7,8]);
});

test('minimal home hero search hands plain-language filters to the archive',async()=>{
 const [home,archive,css]=await Promise.all(['index.html','listing-archive.html','assets/accom-home-hero.css'].map(read));
 assert.match(home,/<form class="uk-search" role="search" action="listing-archive\.html" method="get"/);
 for(const name of ['q','type','bills']) assert.match(home,new RegExp(`name="${name}"`));
 assert.match(home,/<h1 id="home-title"><span class="uk-line"><span class="uk-line__in">Accommodation<\/span><\/span> <span class="uk-line uk-line--soft" aria-hidden="true">/);
 for(const phrase of ['made <em>easy</em>','for <em>you</em>','made <em>simple</em>']) assert.ok(home.includes('<span class="uk-phrase'+(phrase.startsWith('made <em>easy')?' is-active':'')+'">'+phrase+'</span>'));
 assert.ok(home.includes('<span class="uk-sr">made easy</span>'));
 assert.match(css,/uk-shine/);
 assert.match(css,/--brand:#ed2024/i);
 assert.doesNotMatch(css,/ffb900/i);
 assert.match(home,/class="uk-photo"/);
 const search=home.slice(home.indexOf('<form class="uk-search"'),home.indexOf('</form>',home.indexOf('<form class="uk-search"')));
 assert.doesNotMatch(search,/uk-filters|name="budget"|<select/);
 assert.match(search,/<button class="uk-search__submit" type="submit" aria-label="Search homes"/);
 assert.match(search,/<span class="uk-search__for">Search for<\/span>/);
 assert.match(search,/type="hidden" name="type" value="" disabled/);
 assert.doesNotMatch(css,/uk-search__field::before|\.uk-filters/);
 const js=await read('assets/accom-home-hero.js');
 assert.doesNotMatch(js,/form\.elements\.budget|uk-filters/);
 assert.match(js,/type\.disabled = !type\.value/);
 assert.match(home,/assets\/accom-home-hero\.css/);
 assert.match(archive,/new URLSearchParams\(location\.search\)/);
 assert.match(css,/prefers-reduced-motion:no-preference/);
 assert.doesNotMatch(home,/uk-sub|across the United Kingdom/);
 for(const point of ['Verified &amp; Inspected','Detailed Information','Easy Cashback Process']) assert.ok(home.includes('<span>'+point+'</span>'));
});

test('hero search uses a custom accessible listbox with no native datalist arrow',async()=>{
 const [html,css,js]=await Promise.all(['index.html','assets/accom-home-hero.css','assets/accom-home-hero.js'].map(read));
 assert.doesNotMatch(html,/<datalist|list="home-places"/);
 assert.match(html,/role="combobox" aria-autocomplete="list"/);
 assert.match(html,/id="home-places" role="listbox"/);
 assert.match(css,/\.uk-suggestions\[hidden\]\{display:none\}/);
 assert.match(js,/aria-activedescendant/);assert.match(js,/e\.key==='Escape'/);
});

test('property routes use approved navigation, description-first action and inline policy accordions',async()=>{for(const file of ['listing-page.html','property-listing.html']){const html=await readFile(new URL('../../public/'+file,import.meta.url),'utf8');assert.match(html,/class="ae-approved-property-logo"/);assert.ok(html.indexOf('id="aboutViewMore"')<html.indexOf('<ul class="about-feature-pills"'));assert.equal((html.match(/<details class="policy-accordion ae-faq-item"/g)||[]).length,8);assert.doesNotMatch(html,/<dialog id="policyDetailsDialog"/);assert.match(html,/accom-property-refinement\.css/);}});

test('student account modal uses native dialog, secure frame and no public credential inputs',async()=>{
 const [js,css]=await Promise.all(['dashboard-link.js','account-dialog.css'].map(read));
 assert.match(js,/createElement\('dialog'\)/);
 assert.match(js,/dialog\.showModal\(\)/);
 assert.match(js,/event\.origin !== origin/);
 assert.match(js,/event\.source !== frame\.contentWindow/);
 assert.match(js,/\['\/student','\/admin'\]\.includes\(event\.data\.destination\)/);
 assert.match(js,/new URL\('\/account-dialog\?mode=' \+ 'login', origin\)/);
 assert.doesNotMatch(js,/<input|sessionStorage|localStorage|\/api\/auth\//);
 assert.match(css,/border-radius:28px/);
 assert.match(css,/::backdrop\{[^}]*blur\(6px\)/);
});

test('account dialog waits for its measured size and animates later height changes',async()=>{
 const [js,css]=await Promise.all(['dashboard-link.js','account-dialog.css'].map(read));
 assert.doesNotMatch(js,/frame\.style\.height = '570px'/);
 assert.match(js,/settleTimer = setTimeout\(revealFrame,90\)/);
 assert.match(js,/frame\.getBoundingClientRect\(\)/);
 assert.match(css,/ae-account-ready iframe\{transition:height \.36s/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
