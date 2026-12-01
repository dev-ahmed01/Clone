import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const read = f => readFile(new URL('../public/'+f,import.meta.url),'utf8');
test('only the approved listing page is a property layout',async()=>{
 const page=await read('listing-page.html');
 const files=await readdir(new URL('../public/',import.meta.url));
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
