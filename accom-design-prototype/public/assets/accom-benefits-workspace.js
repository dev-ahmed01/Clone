/* Ported from WE public/assets/js/category-1.0d7f966bd8.js. GSAP/ScrollTrigger version 3.15.1; original pinning and easing; calmer half-turn and no automatic snap for Accom. */
(function(){
if(!window.gsap||!window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);
/* Section 6: pinned stacking card flip (long rectangular cards, smooth lerped scrub) */
(()=>{
 const sec=document.getElementById('benefits'); if(!sec||!window.gsap||!window.ScrollTrigger)return;
 const cards=[...sec.querySelectorAll('.we-bn-card')],dots=[...sec.querySelectorAll('.we-bn-dot')],N=cards.length,pin=sec.querySelector('.we-bn-pin'),stage=sec.querySelector('.we-bn-stage');
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 /* gentle in-out with a soft landing: smootherstep */
 const E=t=>t*t*t*(t*(t*6-15)+10);
 /* scroll position q -> card progress p: each card rests (reads) for the first part of its step, then flips */
 const qToP=q=>{const k=Math.floor(q);if(k>=N-1)return N-1;return k+clamp((q-k-.24)/.66,0,1)};
 const HOLD=.2,STEP=.55,SPAN=STEP*(N-1)/(STEP*(N-1)+HOLD);
 const mm=gsap.matchMedia();
 mm.add('(min-width:901px) and (min-height:600px) and (prefers-reduced-motion: no-preference)',()=>{
  /* Accom respects the reduced-motion setting; otherwise same Workspace flip. */
  sec.classList.add('we-bn-live');
  let strip=56,cardH=300,stageH=420,top0=0,cur=0,target=0,last=-1;
  const bars=dots.map(b=>b.querySelector('.we-bn-dot-bar span')),prev=cards.map(()=>({}));
  function measure(){
   stage.style.removeProperty('--strip');
   strip=Math.max(44,...cards.map(c=>c.querySelector('.we-bn-strip').offsetHeight));
   stage.style.setProperty('--strip',strip+'px');
   // The pin may still carry its previous inline dimensions during a resize refresh.
   // Limit the stack to the actual current viewport, not the previous pinned height.
   const stageRect=stage.getBoundingClientRect(), pinRect=pin.getBoundingClientRect();
   const stageOffset=Math.max(0,stageRect.top-pinRect.top);
   stageH=Math.max(0,Math.min(stage.clientHeight,innerHeight-stageOffset-16));
   const stackedStrips=(N-1)*strip;
   cardH=Math.max(1,Math.floor(Math.min(480,stageH-stackedStrips-8)));
   stage.style.setProperty('--cardh',cardH+'px');
   top0=Math.max(0,Math.floor((stageH-cardH-stackedStrips)*.35));
   last=-1;
  }
  function render(p){
   cards.forEach((c,i)=>{
    const a=i===0?1:clamp(p-(i-1),0,1),e=E(a),rest=top0+i*strip,pv=prev[i];
    if(i>0&&a<=0.0005){ if(!pv.hidden){c.style.visibility='hidden';pv.hidden=true} return }
    if(pv.hidden){c.style.visibility='';pv.hidden=false}
    const fly=Math.sin(Math.PI*e);
    const travel=Math.max(48,Math.min(112,stageH*.28-rest*.25));gsap.set(c,{transformPerspective:2200,rotationX:-180*(1-e),y:rest+(1-e)*travel,opacity:i===0?1:clamp(a/.18,0,1),scale:1+fly*.012,zIndex:i+1,force3D:true});
    const g=+(fly*.55).toFixed(2); if(pv.g!==g){pv.g=g;c.style.setProperty('--glare-o',g)}
    const bar=i===0?1:+clamp((a-.35)/.4,0,1).toFixed(2); if(pv.b!==bar){pv.b=bar;c.style.setProperty('--bar',bar)}
    const act=Math.round(p)===i; if(pv.act!==act){pv.act=act;c.style.pointerEvents=act?'auto':'none'}
   });
   sec.dataset.stackProgress=p.toFixed(3);
   const idx=Math.round(p);
   dots.forEach((b,i)=>{
    const w=(clamp(p-i+1,0,1)*100).toFixed(1)+'%'; if(bars[i].style.width!==w)bars[i].style.width=w;
    const on=i===idx; if(b.classList.contains('is-active')!==on){b.classList.toggle('is-active',on);on?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')}
   });
  }
  /* one ticker lerps toward the scroll target: frame-rate independent, no tween restarts */
  const tick=(t,dt)=>{
   const d=target-cur; if(Math.abs(d)<.0004&&last===cur)return;
   cur=Math.abs(d)<.0004?target:cur+d*(1-Math.exp(-Math.min(dt,50)/1000*4.2));
   last=cur; render(cur);
  };
  measure(); render(0); last=0;
  gsap.ticker.add(tick);
  const trig=ScrollTrigger.create({id:'accom-workspace-benefits',trigger:pin,start:'top top',end:()=>'+='+Math.round(innerHeight*(STEP*(N-1)+HOLD)),pin:true,anticipatePin:1,invalidateOnRefresh:true,
   snap:false, // natural scrolling: no automatic reversal or repeated flipping
   onRefreshInit:measure,
   onRefresh:s=>{target=qToP(clamp(s.progress/SPAN,0,1)*(N-1));cur=target;last=-1;render(cur);last=cur},
   onUpdate:s=>{target=qToP(clamp(s.progress/SPAN,0,1)*(N-1))}});
  const go=i=>{window.scrollTo({top:trig.start+(trig.end-trig.start)*SPAN*i/(N-1),behavior:'smooth'})};
  const hs=dots.map((b,i)=>{const h=()=>go(i);b.addEventListener('click',h);return [b,h]});
  return()=>{gsap.ticker.remove(tick);sec.classList.remove('we-bn-live');delete sec.dataset.stackProgress;hs.forEach(([b,h])=>b.removeEventListener('click',h));gsap.set(cards,{clearProps:'all'});stage.style.removeProperty('--cardh');cards.forEach(c=>{['--bar','--glare-o'].forEach(k=>c.style.removeProperty(k));c.style.pointerEvents='';c.style.visibility=''});trig.kill()};
 });
 const listMM=gsap.matchMedia();
 listMM.add('((max-width:900px) or (max-height:599px)) and (prefers-reduced-motion: no-preference)',()=>{
  cards.forEach(c=>gsap.from(c,{y:40,opacity:0,duration:.7,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:c,start:'top 88%',once:true}}));
 });
})();


})();