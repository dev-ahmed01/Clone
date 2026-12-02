/* Published CMS catalogue, added to the existing Skill Salazar archive. */
(function(){
 'use strict';
 const origin='https://dashboard.skillsalazar.com';
 const safeImage=(value)=>{
  try{const u=new URL(value,origin);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
 };
 const normalized=(value)=>String(value||'').trim().toLowerCase().replace(/\s+/g,' ');
 const publishedCard=(p)=>{
  if(!p||typeof p.name!=='string'||typeof p.slug!=='string'||!p.slug||!Number.isSafeInteger(p.id))return null;
  const images=(Array.isArray(p.gallery)?p.gallery:[]).map(x=>safeImage(x?.url)).filter(Boolean);
  if(!images.length)return null;
  const price=p.from_price==null?null:Number(p.from_price);
  return {id:'cms-'+p.id,name:p.name,city:p.city||'',address:[p.address,p.city,p.postcode,p.country].filter(Boolean).join(', '),price:Number.isFinite(price)?price:null,currency:p.currency||'GBP',period:p.price_period||'week',types:Array.isArray(p.room_types)?p.room_types:[],bills:!!p.bills_included,features:Array.isArray(p.highlights)?p.highlights:[],near:p.university||'',booking:{cashback:p.cashback?.accom,propertyCashback:p.cashback?.property,groupDiscount:p.cashback?.group},images,url:origin+'/property/'+encodeURIComponent(p.slug),local:false};
 };
 fetch(origin+'/api/listing-catalogue',{credentials:'omit',cache:'no-store'}).then(response=>{
  if(!response.ok)throw Error('Catalogue unavailable');return response.json();
 }).then(rows=>{
  if(!Array.isArray(rows))return;
  const additions=rows.map(publishedCard).filter(Boolean);
  for(const entry of additions){
   const index=properties.findIndex(p=>normalized(p.name)===normalized(entry.name)&&normalized(p.city||'Kingston')===normalized(entry.city));
   if(index>=0)properties.splice(index,1,entry);else properties.push(entry);
  }
  if(typeof refreshCatalogueChoices==='function')refreshCatalogueChoices();
  render();
 }).catch(()=>{/* Keep the existing catalogue if the CMS is temporarily unavailable. */});
})();
