/* Homepage hero behaviour: rotating "Search for" hint, filter popover, hand-off
   to the archive filters, and light pointer parallax. */
(() => {
  const hero = document.querySelector('.uk-hero');
  const form = hero && hero.querySelector('.uk-search');
  if (!form) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const input = form.elements.q;
  const field = input.closest('.uk-search__field');
  const hint = form.querySelector('.uk-hint');
  const details = form.querySelector('.uk-filters');
  const dot = form.querySelector('.uk-filters__dot');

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

  // Filter popover (native <details>): close on outside click / Escape; dot shows when active.
  const syncDot = () => { dot.hidden = !(form.elements.type.value || form.elements.budget.value); };
  form.elements.type.addEventListener('change', syncDot);
  form.elements.budget.addEventListener('change', syncDot);
  syncDot();
  document.addEventListener('click', (e) => { if (details.open && !details.contains(e.target)) details.open = false; });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && details.open) { details.open = false; details.querySelector('summary').focus(); }
  });

  // Plain-language terms map onto the archive's real filters; the rest stays a text search.
  form.addEventListener('submit', () => {
    let q = input.value;
    const bills = form.elements.bills;
    const billsRe = /\bbills?[- ]included\b|\ball[- ]inclusive\b/ig;
    bills.disabled = !billsRe.test(q);
    q = q.replace(billsRe, ' ');
    if (!form.elements.type.value) {
      if (/\bstudios?\b/i.test(q)) form.elements.type.value = 'Studio';
      else if (/\ben[- ]?suites?\b/i.test(q)) form.elements.type.value = 'En suite';
    }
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
