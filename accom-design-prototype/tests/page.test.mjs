import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const read = f => readFile(new URL('../public/'+f,import.meta.url),'utf8');
test('only the approved Listing Page 2 is a property layout',async()=>{
 const page=await read('listing-page-2.html');
 const files=await readdir(new URL('../public/',import.meta.url));
 assert.ok(!files.includes('listing-page-3-glass.css'),'obsolete Page 3 stylesheet');
 for(const file of files.filter(f=>/^listing(?:-page-\d+)?\.html$/.test(f)&&f!=='listing-page-2.html')){
  const legacy=await read(file);assert.match(legacy,/location\.replace\('listing-page-2\.html'/);assert.doesNotMatch(legacy,/id="rooms"/);
 }
 assert.match(page,/<h1[^>]*>iQ Kingston/);
 for(const id of ['weGal','property-identity','overview','offers','amenities','location','ambassadors','rooms','rules','payments','faqs','reviews','similar-properties','railPrice','galleryDialog','roomDetailsDialog']){
  assert.match(page,new RegExp('id=["\x27]'+id+'["\x27]'));
 }
 assert.match(page,/Bricolage\+Grotesque/);
 assert.match(page,/family=Poppins/);
 assert.match(page,/responsive\.css/);
 for(const file of ['listing.html','listing-page-3.html']){
  const redirect=await read(file);
  assert.match(redirect,/rel="canonical" href="listing-page-2.html"/);
  assert.match(redirect,/location\.replace\('listing-page-2\.html'\+location\.search\+location\.hash\)/);
  assert.doesNotMatch(redirect,/id="rooms"/);
 }
});
test('home, archive and secure dashboard bridge remain available',async()=>{
 const [home,archive,login,config,bridge]=await Promise.all(['index.html','listing-archive.html','login.html','dashboard-config.js','dashboard-link.js'].map(read));
 assert.match(home,/listing-archive\.html/);
 assert.match(archive,/listing-page-2\.html/);
 assert.match(login,/dashboard-link\.js/);
 assert.doesNotMatch(login,/href="listing(?:-page-3)?\.html"/);
 assert.match(login,/href="listing-page-2\.html"/);
 assert.doesNotMatch(login,/type="password"/);
 assert.ok(bridge.includes("new URL('/login', origin)"));
 assert.ok(config.includes("window.AE_DASHBOARD_ORIGIN = '';"));
});
