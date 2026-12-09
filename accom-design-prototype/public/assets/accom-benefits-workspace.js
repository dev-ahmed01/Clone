/* Scroll-linked flip with native sticky positioning. No pin, wheel listeners,
   nested scroll, snap or independent animation loop. */
(function(){
 const section=document.getElementById('benefits');if(!section)return;
 const stage=section.querySelector('.we-bn-stage'),cards=[...section.querySelectorAll('.we-bn-card')];
 const media=matchMedia('(min-width:901px) and (min-height:600px) and (prefers-reduced-motion: no-preference)');
 let frame=0,dirty=true,geometry=[],enabled=false;
 const clamp=n=>Math.max(0,Math.min(1,n));
 function measure(){
  const nav=document.getElementById('hn'),gap=parseFloat(getComputedStyle(stage).rowGap)||0;
  let top=Math.max(88,Math.ceil(nav?.getBoundingClientRect().bottom||0)+12),offset=0,fits=media.matches;
  geometry=cards.map((card,i)=>{
   const h=card.offsetHeight,strip=Math.max(44,Math.ceil(card.querySelector('.we-bn-strip').offsetHeight));
   card.style.setProperty('--bn-top',top+'px');card.style.setProperty('--bn-z',String(i+1));
   if(top+card.offsetHeight>innerHeight-12)fits=false;
   const g={card,offset,top,h,last:null};offset+=h+gap;top+=strip;return g;
  });
  enabled=fits;section.classList.toggle('we-bn-native',fits);
  if(!fits)for(const g of geometry){g.card.style.removeProperty('--bn-front-angle');g.card.style.removeProperty('--bn-back-angle');delete g.card.dataset.flipProgress}
 }
 function draw(){
  frame=0;if(dirty){dirty=false;measure()}if(!enabled)return;
  const y=stage.getBoundingClientRect().top;
  for(const [i,g] of geometry.entries()){
   const start=Math.max(g.top+80,innerHeight-g.h*.08),end=Math.min(start-60,g.top+g.h*.18);
   const raw=i===0?1:clamp((start-(y+g.offset))/(start-end));
   const p=raw*raw*(3-2*raw),value=Math.round(p*1000)/1000;
   if(value===g.last)continue;g.last=value;
   g.card.style.setProperty('--bn-front-angle',(-180*(1-value))+'deg');
   g.card.style.setProperty('--bn-back-angle',(180*value)+'deg');
   g.card.dataset.flipProgress=String(value);
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 function refresh(){dirty=true;schedule()}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',refresh,{passive:true});media.addEventListener('change',refresh);
 if('ResizeObserver' in window){const observer=new ResizeObserver(refresh);cards.forEach(c=>observer.observe(c));}
 document.fonts?.ready.then(refresh);refresh();
})();
