import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const html=await readFile(new URL('../../public/listing-archive.html',import.meta.url),'utf8');
test('archive additional filters precede main bar filters',()=>{
 const ids=[...html.matchAll(/<input type="hidden" id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const m of html.matchAll(/data-mirror="([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
 const nav=html.match(/<nav class="archive-filter-tabs"[^>]*>[\s\S]*?<\/nav>/)[0];
 const tabs=[...nav.matchAll(/data-filter-tab="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(tabs.slice(0,3),['locality','commute','amenity']);
 assert.deepEqual(tabs.slice(-9),['sort','city','university','budget','moveIn','payment','pending-5','type','bills']);
 for(const id of ['pending-20','pending-19','offer','rating','pending-27','pending-26','pending-12','pending-6','pending-7','pending-8'])assert.ok(!tabs.includes(id));
 assert.match(html,/<select data-mirror="amenity" multiple>/);
});
test('archive filters require all selected amenities and exclude unknown data',()=>{
 const values=Object.fromEntries(['query','type','bills','sort','city','university','locality','budget','amenity','commute','commuteDestination','payment'].map(k=>[k,'']));
 const properties=[{id:'known',name:'Known',address:'Kingston',types:['Studio'],features:['Study spaces','On-site gym'],near:'Kingston University · approx. 15 min walk',price:315,bills:true,booking:{instalmentCount:3},rating:'4.9'},{id:'partial',name:'Partial',address:'Kingston',types:[],features:['Study spaces'],price:200},{id:'unknown',name:'Unknown',address:'Kingston',types:[],features:[],price:250}];
 const ctx=vm.createContext({properties,$:id=>({value:values[id]}),onlySaved:false,saved:new Set()});
 vm.runInContext(html.match(/function cityOf\(p\)[\s\S]*?(?=function clientele\()/)[0],ctx);
 const result=()=>Array.from(vm.runInContext('selected().map(p=>p.id)',ctx));
 assert.deepEqual(result(),['known','partial','unknown']);
 values.amenity=JSON.stringify(['Study spaces']);assert.deepEqual(result(),['known','partial']);
 values.amenity=JSON.stringify(['Study spaces','On-site gym']);assert.deepEqual(result(),['known']);
 values.amenity=JSON.stringify(['Private bathrooms','On-site gym']);assert.deepEqual(result(),[]);
 values.amenity='[]';assert.deepEqual(result(),['known','partial','unknown']);
 values.commuteDestination='Kingston University';values.commute='10';assert.deepEqual(result(),[]);
 values.commute='15';assert.deepEqual(result(),['known']);
 values.commute='';values.payment='2';assert.deepEqual(result(),[]);values.payment='3';assert.deepEqual(result(),['known']);
 values.payment='';values.sort='rated';assert.deepEqual(result(),['known','partial','unknown']);
 values.budget='300';assert.deepEqual(result(),['partial','unknown']);
});

test('archive uses shared homepage navigation and static cover images',()=>{assert.match(html,/id="hn"/);assert.match(html,/accom-approved-logo\.svg/);assert.match(html,/Book Accommodation/);assert.match(html,/Book Assistance/);assert.doesNotMatch(html,/advancePhoto\(|data-photo="|photoIndex\[/);assert.match(html,/p\.images\[0\]/);});

test('archive retains all filter state while moving saved properties into the additional filters dialog',()=>{const dialog=html.slice(html.indexOf('<dialog id="archiveFilterDialog"'),html.indexOf('</dialog>',html.indexOf('<dialog id="archiveFilterDialog"')));assert.match(dialog,/id="savedOnly"/);assert.match(dialog,/id="dialogReset"/);assert.match(html,/id="reset">Clear all/);assert.match(html,/aria-label="Search city"/);assert.match(html,/aria-label="Search university"/);assert.match(html,/archiveConfiguredCities/);});
