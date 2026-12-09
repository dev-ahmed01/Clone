/* Homepage glass navigation and Workspace pointer-origin highlight motion. */
(() => {
 const nav=document.getElementById('hn'),hero=document.querySelector('.uk-hero'),toggle=nav?.querySelector('.hn__toggle');
 if(nav){
  let ticking=false;
  const update=()=>{ticking=false;nav.classList.toggle('is-scrolled',hero ? hero.getBoundingClientRect().bottom < hero.offsetHeight*.34+nav.getBoundingClientRect().bottom : scrollY>40);};
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
  addEventListener('resize',update,{passive:true});update();
  if(matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)').matches){
   nav.addEventListener('pointermove',e=>{const r=nav.getBoundingClientRect();nav.style.setProperty('--glass-x',Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))+'%');});
   nav.addEventListener('pointerleave',()=>nav.style.removeProperty('--glass-x'));
  }
  if(toggle){
   nav.classList.add('has-nav-toggle');
   const setOpen=open=>{nav.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');};
   toggle.addEventListener('click',()=>setOpen(!nav.classList.contains('is-open')));
   nav.querySelectorAll('.hn__nav a').forEach(a=>a.addEventListener('click',()=>setOpen(false)));
   document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))setOpen(false);});
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){setOpen(false);toggle.focus();}});
   matchMedia('(min-width:821px)').addEventListener('change',e=>{if(e.matches)setOpen(false);});
  }
 }
 const grid=document.getElementById('hm-dif');if(!grid)return;
 const cards=[...grid.querySelectorAll('.dif__card')];
 cards.forEach((c,i)=>{
  c.style.setProperty('--i',i);
  const point=e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');};
  c.addEventListener('pointerenter',point);c.addEventListener('pointerleave',point);
 });
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;e.target.classList.add('is-in');io.unobserve(e.target);}}, {threshold:.14});
  cards.forEach(c=>{c.classList.add('dif__pending');io.observe(c);});
 }
})();