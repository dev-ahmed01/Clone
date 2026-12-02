import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const html=await readFile(new URL('../public/listing-archive.html',import.meta.url),'utf8');
test('archive filter controls and mirrors exist once',()=>{
 const ids=[...html.matchAll(/<input type="hidden" id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const m of html.matchAll(/data-mirror="([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
 for(const id of ['commute','payment','offer','rating'])assert.ok(ids.includes(id));
});
test('archive filters exclude unknown data and zero-value offers',()=>{
 const values=Object.fromEntries(['query','type','bills','sort','city','university','locality','budget','amenity','commute','commuteDestination','payment','offer','rating'].map(k=>[k,'']));
 const properties=[{id:'known',name:'Known',address:'Kingston',types:['Studio'],features:[],near:'Kingston University · approx. 15 min walk',price:315,bills:true,booking:{cashback:100,propertyCashback:0,instalmentNote:'Instalments may be available',instalmentCount:3},rating:'4.9'},{id:'unknown',name:'Unknown',address:'Kingston',types:[],features:[],price:200}];
 const ctx=vm.createContext({properties,$:id=>({value:values[id]}),onlySaved:false,saved:new Set()});
 const source=html.match(/function cityOf\(p\)[\s\S]*?(?=function clientele\()/)[0];
 vm.runInContext(source,ctx);
 const result=()=>Array.from(vm.runInContext('selected().map(p=>p.id)',ctx));
 assert.deepEqual(result(),['known','unknown']);
 values.commuteDestination='Kingston University';values.commute='10';assert.deepEqual(result(),[]);
 values.commute='15';assert.deepEqual(result(),['known']);
 values.commute='';values.payment='2';assert.deepEqual(result(),[]);values.payment='3';assert.deepEqual(result(),['known']);
 values.payment='';values.offer='propertyCashback';assert.deepEqual(result(),[]);
 values.offer='cashback';assert.deepEqual(result(),['known']);
 values.offer='';values.rating='4.5';assert.deepEqual(result(),['known']);
 values.budget='300';assert.deepEqual(result(),[]);
});
