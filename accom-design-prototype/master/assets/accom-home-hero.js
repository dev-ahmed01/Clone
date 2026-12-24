/* Homepage hero behaviour: rotating search hint, plain-language archive handoff and pointer parallax. */
(() => {
  const hero = document.querySelector('.uk-hero');
  const form = hero && hero.querySelector('.uk-search');
  if (!form) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const input = form.elements.q;
  const field = input.closest('.uk-search__field');
  const hint = form.querySelector('.uk-hint');

  // Rotating suggestions: generic nouns, so no unsupported place or availability is implied.
  const ideas = ['cities', 'universities', 'student homes', 'en suite rooms', 'studios', 'bills-included homes'];
  let i = 0;
  const step = () => {
    if (document.hidden || input.value || document.activeElement === input) return;
    hint.classList.add('is-out');
    setTimeout(() => {
      i = (i + 1) % ideas.length;
      hint.textContent = ideas[i];
      hint.classList.remove('is-out');
      hint.classList.add('is-in');
      void hint.offsetWidth; // commit the start state, then let the transition run
      hint.classList.remove('is-in');
    }, 320);
  };
  if (!reduce) setInterval(step, 3200);
  input.addEventListener('input', () => field.classList.toggle('has-value', !!input.value));

  // Custom accessible suggestions; free text and Enter still submit the original search.
  const panel = form.querySelector('#home-places');
  const seed = ['Kingston University','Kingston upon Thames','iQ Kingston','Penrhyn Road','London Road','Cromwell Road','Cambridge Road'];
  let choices = seed.slice(), visible = [], active = -1;
  function closeSuggestions() {
    panel.hidden = true; active = -1;
    input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
  }
  function activate(index) {
    active = index;
    [...panel.children].forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)));
    if(active>=0){input.setAttribute('aria-activedescendant',panel.children[active].id);panel.children[active].scrollIntoView({block:'nearest'});}
    else input.removeAttribute('aria-activedescendant');
  }
  function choose(value) {
    input.value=value;field.classList.toggle('has-value',!!value);closeSuggestions();input.focus();closeSuggestions();
  }
  function showSuggestions() {
    const q=input.value.trim().toLowerCase();
    visible=choices.filter(v=>!q||v.toLowerCase().includes(q)).slice(0,7);
    panel.replaceChildren();active=-1;input.removeAttribute('aria-activedescendant');
    visible.forEach((value,i)=>{
      const option=document.createElement('div');option.className='uk-suggestion';option.id='uk-choice-'+i;
      option.setAttribute('role','option');option.setAttribute('aria-selected','false');
      option.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';
      const label=document.createElement('span');label.textContent=value;option.append(label);
      option.addEventListener('pointerdown',e=>e.preventDefault());option.addEventListener('click',()=>choose(value));panel.append(option);
    });
    panel.hidden=!visible.length;input.setAttribute('aria-expanded',String(!!visible.length));
  }
  function refreshChoices(){
    const data=Array.isArray(window.ACCOM_HOME_CATALOGUE)?window.ACCOM_HOME_CATALOGUE:[];
    choices=[...new Set(seed.concat(data.flatMap(p=>[p.city,p.name,String(p.near||'').split(' · ')[0]]).filter(Boolean)))];
  }
  refreshChoices();
  input.addEventListener('focus',showSuggestions);
  input.addEventListener('input',()=>{refreshChoices();showSuggestions();});
  input.addEventListener('keydown',e=>{
    if(e.key==='Escape'){closeSuggestions();return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      if(panel.hidden)showSuggestions();if(!visible.length)return;e.preventDefault();
      activate(e.key==='ArrowDown'?(active+1)%visible.length:active<0?visible.length-1:(active-1+visible.length)%visible.length);
    }else if(e.key==='Enter'&&!panel.hidden&&active>=0){e.preventDefault();choose(visible[active]);}
    else if(e.key==='Tab')closeSuggestions();
  });
  form.addEventListener('focusout',e=>{if(!form.contains(e.relatedTarget))closeSuggestions();});
  document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))closeSuggestions();});
  form.addEventListener('submit',closeSuggestions);

  // Rotating second headline line: hold ~3s, 600ms vertical slide + fade. Static under reduced motion.
  const phrases = [...hero.querySelectorAll('.uk-phrase')];
  if (!reduce && phrases.length > 1) {
    let n = 0;
    setInterval(() => {
      if (document.hidden) return;
      const cur = phrases[n];
      n = (n + 1) % phrases.length;
      const next = phrases[n];
      cur.classList.remove('is-active'); cur.classList.add('is-prev');
      next.classList.add('is-active');
      setTimeout(() => {
        cur.classList.add('is-reset');
        cur.classList.remove('is-prev');
        void cur.offsetWidth;
        cur.classList.remove('is-reset');
      }, 650);
    }, 3600);
  }

  // Plain-language terms map onto the archive's real filters; the rest stays a text search.
  form.addEventListener('submit', () => {
    let q = input.value;
    const bills = form.elements.bills;
    const billsRe = /\bbills?[- ]included\b|\ball[- ]inclusive\b/ig;
    bills.disabled = !billsRe.test(q);
    q = q.replace(billsRe, ' ');
    const type = form.elements.type;
    type.value = /\bstudios?\b/i.test(q) ? 'Studio' : /\ben[- ]?suites?\b/i.test(q) ? 'En suite' : '';
    type.disabled = !type.value;
    input.value = q
      .replace(/\bstudios?\b|\ben[- ]?suites?\b|\b(student )?(rooms?|homes?|accommodation)\b/ig, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  });

  // Pointer parallax: decorative, fine pointers only.
  if (reduce || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let frame = 0, x = 0, y = 0;
  const apply = () => { frame = 0; hero.style.setProperty('--px', x.toFixed(3)); hero.style.setProperty('--py', y.toFixed(3)); };
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    x = (e.clientX - r.left) / r.width - .5;
    y = (e.clientY - r.top) / r.height - .5;
    if (!frame) frame = requestAnimationFrame(apply);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { x = 0; y = 0; if (!frame) frame = requestAnimationFrame(apply); });
})();
