/* Workspace full-turn stack: original smootherstep, 360-degree flip and
   incoming card travel. Native sticky runway replaces GSAP pin/snap;
   a passive scroll listener samples page progress without consuming input. */
(function(){
 const sec=document.getElementById('benefits');if(!sec)return;
 const wrap=sec.querySelector('.hm-w'),pin=sec.querySelector('.we-bn-pin'),stage=sec.querySelector('.we-bn-stage'),cards=[...stage.querySelectorAll('.we-bn-card')],N=cards.length;
 const media=matchMedia('(min-width:901px) and (min-height:600px) and (prefers-reduced-motion: no-preference)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),E=t=>t*t*t*(t*(t*6-15)+10);
 const STEP=.55,HOLD=.18,SPAN=STEP*(N-1)/(STEP*(N-1)+HOLD);
 let frame=0,dirty=true,active=false,runway=1,strip=44,cardH=280,stageH=400,top0=0,cur=0,lastTime=0,last=-1;
 function clear(){
  active=false;sec.classList.remove('we-bn-native');wrap.style.removeProperty('--bn-runway');stage.style.removeProperty('--strip');stage.style.removeProperty('--cardh');delete sec.dataset.stackProgress;
  cards.forEach(c=>{c.style.removeProperty('transform');c.style.removeProperty('opacity');c.style.removeProperty('visibility');c.style.removeProperty('z-index');c.style.removeProperty('--bar');delete c.dataset.flipProgress;delete c.dataset.flipAngle});
 }
 function measure(){
  clear();if(!media.matches||N<2)return;
  sec.classList.add('we-bn-native');
  strip=Math.max(44,...cards.map(c=>Math.ceil(c.querySelector('.we-bn-strip h3').getBoundingClientRect().height+12)));
  stage.style.setProperty('--strip',strip+'px');
  stageH=stage.clientHeight;cardH=Math.min(450,Math.floor(stageH-(N-1)*strip-12));
  if(cardH<185){clear();return}
  stage.style.setProperty('--cardh',cardH+'px');
  if(cards.some(c=>{const copy=c.querySelector('.we-bn-copy');return copy.scrollHeight>copy.clientHeight+3})){clear();return}
  top0=Math.max(0,Math.floor((stageH-cardH-(N-1)*strip)*.25));
  runway=Math.round(innerHeight*(STEP*(N-1)+HOLD));wrap.style.setProperty('--bn-runway',runway+'px');
  active=true;last=-1;cur=target();
 }
 function target(){
  const q=clamp(-wrap.getBoundingClientRect().top/runway/SPAN)*(N-1);
  const k=Math.floor(q);return k>=N-1?N-1:k+clamp((q-k-.03)/.94);
 }
 function render(p){
  if(Math.abs(p-last)<.0002)return;last=p;
  cards.forEach((c,i)=>{
   const a=i===0?1:clamp(p-(i-1)),e=E(a),rest=top0+i*strip,fly=Math.sin(Math.PI*e),angle=-360*(1-e);
   const travel=Math.max(80,Math.min(210,stageH*.5-rest));
   c.style.visibility=i>0&&a<.0005?'hidden':'visible';
   c.style.opacity=String(i===0?1:clamp(a/.18));
   c.style.zIndex=String(i+1);
   c.style.transform='perspective(2200px) translate3d(0,'+(rest+(1-e)*travel)+'px,0) rotateX('+angle+'deg) scale('+(1+fly*.018)+')';
   c.style.setProperty('--bar',String(i===0?1:clamp((a-.35)/.4)));
   c.dataset.flipProgress=String(a);c.dataset.flipAngle=String(angle);
  });sec.dataset.stackProgress=p.toFixed(3);
 }
 function draw(now){
  frame=0;if(dirty){dirty=false;measure()}if(!active){lastTime=0;return}
  const goal=target(),dt=lastTime?Math.min(50,now-lastTime):16;lastTime=now;
  const distance=goal-cur;cur=Math.abs(distance)<.001||goal===0||goal===N-1?goal:cur+distance*(1-Math.exp(-dt/75));
  render(cur);
  if(Math.abs(goal-cur)>.001)frame=requestAnimationFrame(draw);else lastTime=0;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 function refresh(){dirty=true;schedule()}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',refresh,{passive:true});media.addEventListener('change',refresh);
 document.fonts?.ready.then(refresh);window.addEventListener('load',refresh,{once:true});refresh();
})();
