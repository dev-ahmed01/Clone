/* Responsive header navigation: existing links and actions stay in place. */
(()=>{
 const header=document.querySelector('.ae-glass-header'),toggle=header?.querySelector('.ae-header-toggle'),links=header?.querySelector('.header-links');
 if(!header||!toggle||!links)return;
 const mobile=matchMedia('(max-width:900px)');
 function close(restore=false){header.classList.remove('is-menu-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation');if(restore)toggle.focus({preventScroll:true});}
 toggle.addEventListener('click',()=>{if(header.classList.contains('is-menu-open')){close();return;}header.classList.add('is-menu-open');toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Close navigation');});
 links.addEventListener('click',e=>{if(e.target.closest('a'))close();});
 document.addEventListener('click',e=>{if(!header.contains(e.target))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('is-menu-open')){e.preventDefault();close(true);}});
 mobile.addEventListener('change',()=>close());
 header.querySelectorAll('[data-enquire]').forEach(b=>b.addEventListener('click',()=>close()));
})();
