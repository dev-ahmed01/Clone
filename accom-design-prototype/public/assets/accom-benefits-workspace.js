/* Native sticky stacking is progressive enhancement. If text, zoom or viewport
   makes any card too tall, retain normal document flow instead of trapping scroll. */
(function(){
 const section=document.getElementById('benefits');if(!section)return;
 const cards=[...section.querySelectorAll('.we-bn-card')];
 const media=matchMedia('(min-width:901px) and (min-height:600px) and (prefers-reduced-motion: no-preference)');
 let frame=0;
 function measure(){
  frame=0;const nav=document.getElementById('hn');
  let top=Math.max(88,Math.ceil(nav?.getBoundingClientRect().bottom||0)+12),fits=media.matches;
  for(const [i,card] of cards.entries()){
   card.style.setProperty('--bn-top',top+'px');card.style.setProperty('--bn-z',String(i+1));
   if(top+card.offsetHeight>innerHeight-12)fits=false;
   top+=Math.max(44,Math.ceil(card.querySelector('.we-bn-strip').offsetHeight));
  }
  section.classList.toggle('we-bn-native',fits);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
 window.addEventListener('resize',schedule,{passive:true});media.addEventListener('change',schedule);
 if('ResizeObserver' in window){const observer=new ResizeObserver(schedule);cards.forEach(c=>observer.observe(c));}
 document.fonts?.ready.then(schedule);schedule();
})();
