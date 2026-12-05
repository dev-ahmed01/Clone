/* Homepage sections 02-09: data-driven city and property cards, quick filters that hand off to the
   archive, consultation intent and an honest enquiry form. No dependencies. */
(() => {
  const root = document.getElementById('home-sections');
  if (!root) return;
  root.classList.add('js');

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
  const DASHBOARD = 'https://dashboard.skillsalazar.com';

  /* ---------- Catalogue ---------- */
  let catalogue = Array.isArray(window.ACCOM_HOME_CATALOGUE) ? window.ACCOM_HOME_CATALOGUE.slice() : [];
  const cityOf = (p) => String(p.city || 'Kingston').trim();
  const universityOf = (p) => String(p.near || '').split(/\s*·\s*/)[0].trim();
  const weekly = (p) => (p.price != null && Number.isFinite(Number(p.price)) ? Number(p.price) : null);
  const offersOf = (p) => {
    if (p.isDemo && !p.preview) return []; // sample booking terms are not live offers
    const b = p.booking || {}, out = [];
    if (Number(b.cashback) > 0) out.push('Cashback up to £' + Number(b.cashback) + '*');
    if (Number(b.groupDiscount) > 0) out.push('Group discount £' + Number(b.groupDiscount) + '*');
    if (Number(b.propertyCashback) > 0) out.push('Property cashback up to £' + Number(b.propertyCashback) + '*');
    return out;
  };
  const linkAttrs = (p) => 'href="' + esc(p.url) + '"' + (p.local ? '' : ' target="_blank" rel="noopener noreferrer"');

  /* ---------- 03 Cities ----------
     Cities with published homes (from the catalogue) come first and link to the archive. The other tiles are
     covered destinations from the original accombyemlen.com city directory, linked to their real city pages.
     Nothing here claims homes for a city that has none in the catalogue. */
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  const cityArrow = () => '<span class="cty__go">' + CHEV + '</span>';      // the one arrow used by every city tile
  const CITY_GUIDE = {
  "Kingston": {
    "img": "city-kingston.webp",
    "pos": "50% 58%",
    "alt": "Sunlit Thames riverside promenade in Kingston upon Thames",
    "credit": "Colin Smith, CC BY-SA 2.0",
    "tint": 0.16
  },
  "Coventry": {
    "img": "city-coventry.webp",
    "pos": "30% 42%",
    "alt": "Coventry Cathedral: the old cathedral ruins, the spire and the modern cathedral",
    "credit": "DeFacto, CC BY-SA 4.0",
    "tint": 0.16
  },
  "Nottingham": {
    "img": "city-nottingham.webp",
    "pos": "50% 38%",
    "alt": "Nottingham Council House overlooking Old Market Square",
    "credit": "Bryn Holmes, CC BY-SA 2.0",
    "tint": 0.16
  },
  "Birmingham": {
    "img": "city-birmingham.webp",
    "pos": "45% 40%",
    "alt": "The Council House on Victoria Square, Birmingham",
    "credit": "Mutney, CC BY-SA 4.0",
    "tint": 0.16
  },
  "Leeds": {
    "img": "city-leeds.webp",
    "pos": "42% 22%",
    "alt": "The Parkinson Building at the University of Leeds",
    "credit": "Tim Green from Bradford, CC BY 2.0",
    "tint": 0.16
  },
  "Glasgow": {
    "img": "city-glasgow.webp",
    "pos": "62% 18%",
    "alt": "The University of Glasgow's Gothic tower and east quadrangle",
    "credit": "Stinglehammer, CC BY-SA 4.0",
    "tint": 0.16
  }
};
  const GUIDE_ORDER = ['Coventry', 'Nottingham', 'Birmingham', 'Leeds', 'Glasgow'];
  const ALSO_COVERED = ['Edinburgh', 'London', 'Leicester', 'Cardiff', 'Sheffield'];
  const ORIGINAL = 'https://accombyemlen.com';
  const slug = (n) => n.toLowerCase().replace(/[^a-z]+/g, '-');
  function renderCities() {
    const host = document.getElementById('hm-cities');
    const supported = [...new Set(catalogue.map(cityOf))];
    const names = supported.concat(GUIDE_ORDER.filter((n) => !supported.includes(n))).slice(0, 6);
    host.dataset.count = String(names.length + 1);
    const cards = names.map((name, i) => {
      const homes = catalogue.filter((p) => cityOf(p) === name), g = CITY_GUIDE[name] || {};
      const local = homes.length > 0;
      const href = local ? 'listing-archive.html?city=' + encodeURIComponent(name) : ORIGINAL + '/city/' + slug(name) + '/';
      const ext = local ? '' : ' target="_blank" rel="noopener noreferrer"';
      const label = local ? 'Explore student homes in ' + name : 'Explore ' + name + ' on accombyemlen.com (opens in a new tab)';
      return '<a class="cty__card hm-reveal' + (i === 0 ? ' cty__card--wide' : '') + '" style="--i:' + (i % 3) + ';--tint:' + (g.tint || .26) + '" href="' + esc(href) + '"' + ext + ' aria-label="' + esc(label) + '">' +
        (g.img ? '<img src="assets/' + esc(g.img) + '" alt="' + esc(g.alt || name) + '" style="object-position:' + esc(g.pos || '50% 50%') + '" loading="lazy" decoding="async">' : '') +
        '<span class="cty__glass"><span class="cty__txt"><b>' + esc(name) + '</b></span>' + cityArrow() + '</span></a>';
    });
    const rest = ALSO_COVERED.filter((n) => !names.includes(n)).slice(0, 5);
    cards.push('<div class="cty__more hm-reveal" style="--i:1"><h3>Which city are you going to?</h3><ul>' + rest.map((n) => '<li>' + esc(n) + '</li>').join('') + '</ul>' +
      '<a class="cty__glass cty__glass--cta" href="' + ORIGINAL + '/city" target="_blank" rel="noopener noreferrer" aria-label="See all covered cities (opens accombyemlen.com in a new tab)"><span class="cty__txt"><b>See all covered cities</b></span>' + cityArrow() + '</a></div>');
    host.innerHTML = cards.join('');
    const credits = names.filter((n) => CITY_GUIDE[n]).map((n) => n + ': ' + CITY_GUIDE[n].credit).join(' · ');
    document.getElementById('hm-credits-text').textContent = credits + '. Photographs via Wikimedia Commons.';
    observe(host);
  }

  /* ---------- 04 Properties: genuine offers first, then other archive homes ---------- */
  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/></svg>';
  function renderProperties() {
    const host = document.getElementById('hm-props');
    const ranked = catalogue.filter((p) => p.name && p.url).sort((a, b) => (offersOf(b).length - offersOf(a).length) || (Number(!!a.isDemo) - Number(!!b.isDemo)) || ((weekly(a) ?? 1e9) - (weekly(b) ?? 1e9)));
    document.getElementById('offers').hidden = !ranked.length;
    host.dataset.count = String(ranked.length);
    const cards = ranked.map((p, i) => {
      const offers = offersOf(p), price = weekly(p);
      return '<article class="pcard hm-reveal" style="--i:' + (i % 4) + '">' +
        '<a class="pcard__link" ' + linkAttrs(p) + '>' +
        '<div class="pcard__img">' +
        (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.photoAlt || (p.name + (p.local ? ' room example' : ' accommodation photo'))) + '"' + (p.photoSource ? ' data-photo-source="' + esc(p.photoSource) + '" title="' + esc('Photo: ' + p.photoCredit) + '"' : '') + ' loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '') +
        (offers.length ? '<span class="pcard__offer" title="Offer terms on property page">' + esc(offers[0].replace(/\*$/, '')) + '</span>' : (p.isDemo ? '<span class="pcard__offer pcard__offer--neutral">Sample listing</span>' : '')) +
        '<div class="pcard__glass"><div class="pcard__price">' +
        (price == null ? '<b class="pcard__request">Price on request</b>' : '<small>' + (p.isDemo ? 'Sample rent' : 'Starting from') + '</small><b>£' + esc(price) + '<i>/week</i></b>') +
        '</div></div></div>' +
        '<h3 class="pcard__name">' + esc(p.name) + '</h3>' +
        '<p class="pcard__addr">' + PIN + '<span>' + esc(p.address || cityOf(p)) + '</span></p>' +
        '</a></article>';
    });
    host.innerHTML = cards.join('');
    // A remote image may be removed or refuse embedding. Never substitute an unrelated room.
    host.querySelectorAll('.pcard__img img').forEach((img) => {
      const unavailable = () => {
        const frame = img.closest('.pcard__img');
        if (!frame || frame.classList.contains('pcard__img--unavailable')) return;
        frame.classList.add('pcard__img--unavailable');
        img.hidden = true;
        const label = document.createElement('span');
        label.className = 'pcard__photo-unavailable';
        label.textContent = 'Photo unavailable';
        frame.appendChild(label);
      };
      img.addEventListener('error', unavailable, { once: true });
      if (img.complete && !img.naturalWidth) unavailable();
    });
    setupPropRail();
    observe(host);
  }
  function setupPropRail() {
    const rail = document.getElementById('hm-props'), ctl = document.getElementById('hm-pctl');
    const prev = document.getElementById('hm-pprev'), next = document.getElementById('hm-pnext');
    const update = () => {
      ctl.hidden = rail.scrollWidth <= rail.clientWidth + 2;
      prev.disabled = rail.scrollLeft <= 4; next.disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 4;
    };
    const step = () => { const c = rail.querySelector('.pcard'); return c ? c.getBoundingClientRect().width + 20 : 300; };
    const move = (d) => rail.scrollBy({ left: d * step(), behavior: reduce ? 'auto' : 'smooth' });
    if (!rail.dataset.ready) {
      rail.dataset.ready = '1';
      prev.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1));
      rail.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update, { passive: true });
      rail.addEventListener('keydown', (e) => { if (e.target === rail && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); } });
    }
    update();
  }

  /* ---------- 05 Quick filters ---------- */
  const state = { type: '', bills: false, budget: '', university: '' };
  function pillDefs() {
    const defs = [];
    [...new Set(catalogue.flatMap((p) => p.types || []))].filter((t) => ['En suite', 'Studio'].includes(t)).forEach((t) => defs.push({ key: 'type', value: t, label: t }));
    if (catalogue.some((p) => p.bills === true)) defs.push({ key: 'bills', value: true, label: 'Bills included' });
    [250, 300, 350].filter((n) => catalogue.some((p) => weekly(p) != null && weekly(p) <= n)).forEach((n) => defs.push({ key: 'budget', value: String(n), label: 'Up to £' + n + '/week' }));
    [...new Set(catalogue.map(universityOf).filter(Boolean))].forEach((u) => defs.push({ key: 'university', value: u, label: 'Near ' + u }));
    return defs;
  }
  const matches = () => catalogue.filter((p) =>
    (!state.type || (p.types || []).includes(state.type)) &&
    (!state.bills || p.bills === true) &&
    (!state.budget || (weekly(p) != null && weekly(p) <= Number(state.budget))) &&
    (!state.university || universityOf(p) === state.university));
  function renderFilters() {
    const host = document.getElementById('hm-pills');
    const defs = pillDefs();
    host.innerHTML = defs.map((d) => '<button type="button" class="hm-pill" data-k="' + d.key + '" data-v="' + esc(d.value) + '" aria-pressed="false">' +
      '<span>' + esc(d.label) + '</span><span class="hm-pill__chip" aria-hidden="true"><svg class="ar" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg><svg class="ck" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span></button>').join('');
    host.style.setProperty('--cols', String(defs.length <= 4 ? Math.max(defs.length, 1) : defs.length <= 6 ? 3 : defs.length <= 8 ? 4 : 5));
    host.querySelectorAll('.hm-pill').forEach((btn) => btn.addEventListener('click', () => {
      const k = btn.dataset.k, v = btn.dataset.v;
      if (k === 'bills') state.bills = !state.bills;
      else state[k] = state[k] === v ? '' : v;       // single choice per group, groups combine
      syncFilters();
    }));
    syncFilters();
  }
  function syncFilters() {
    document.querySelectorAll('#hm-pills .hm-pill').forEach((btn) => {
      const k = btn.dataset.k;
      btn.setAttribute('aria-pressed', String(k === 'bills' ? state.bills : state[k] === btn.dataset.v));
    });
    const n = matches().length, any = state.type || state.bills || state.budget || state.university;
    const out = document.getElementById('hm-count'), go = document.getElementById('hm-go');
    out.textContent = n === 0 ? 'No homes match this combination. Try removing a filter.'
      : any ? n + (n === 1 ? ' home matches' : ' homes match') : '';
    go.setAttribute('aria-disabled', String(n === 0));
  }
  document.getElementById('hm-filters').addEventListener('submit', (e) => {
    const form = e.currentTarget;
    if (!matches().length) { e.preventDefault(); return; }
    form.querySelectorAll('input[type=hidden]').forEach((i) => i.remove());
    const add = (name, value) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = name; i.value = value; form.appendChild(i); };
    if (state.type) add('type', state.type);
    if (state.bills) add('bills', 'yes');
    if (state.budget) add('budget', state.budget);
    if (state.university) add('university', state.university);
  });

  /* ---------- 09 Enquiry form: the original Accom fields (name, mobile, email, city, month, contact time, source) ---------- */
  const form = document.getElementById('hm-enquiry');
  const done = document.getElementById('hm-done');
  function setIntent(intent) { form.elements.intent.value = intent; }
  document.querySelectorAll('[data-intent]').forEach((a) => a.addEventListener('click', () => {
    setIntent(a.dataset.intent);
    setTimeout(() => form.elements.firstName.focus({ preventScroll: true }), reduce ? 0 : 500);
  }));

  // Cities Accom lists on accombyemlen.com plus every city in this catalogue. Listing a city does not mean homes are available there today.
  // Original public accombyemlen.com enquiry dropdown, with duplicate Bangor removed.
  const FORM_CITIES = ["Aberdeen","Armagh","Bangor","Bath","Belfast","Birmingham","Bradford","Brighton & Hove","Bristol","Cambridge","Canterbury","Cardiff","Carlisle","Chelmsford","Chester","Chichester","Colchester","Coventry","Derby","Doncaster","Dundee","Dunfermline","Durham","Edinburgh","Ely","Exeter","Glasgow","Gloucester","Hereford","Inverness","Kingston-upon-Hull","Lancaster","Leeds","Leicester","Lichfield","Lincoln","Lisburn","Liverpool","London","Londonderry","Manchester","Milton Keynes","Newcastle-upon-Tyne","Newport","Newry","Northern Ireland","Norwich","Nottingham","Oxford","Perth","Peterborough","Plymouth","Portsmouth","Preston","Ripon","Salford","Salisbury","Scotland","Sheffield","Southampton","Southend-on-Sea","St Albans","St Asaph","St Davids","Stirling","Stoke on Trent","Sunderland","Swansea","Truro","Wakefield","Wales","Wells","Westminster","Winchester","Wolverhampton","Worcester","Wrexham","York"];
  const cityList = [...new Set(FORM_CITIES.concat(catalogue.map(cityOf)))].sort((a, b) => a.localeCompare(b));
  document.getElementById('f-city').insertAdjacentHTML('beforeend', cityList.map((c) => '<option>' + esc(c) + '</option>').join(''));
  document.getElementById('f-month').insertAdjacentHTML('beforeend', ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m) => '<option>' + m + '</option>').join(''));

  // International mobile number: a real <select> of calling codes (any country), with the flag and +code shown when closed.
  const cc = document.getElementById('f-cc'), ccShow = cc.nextElementSibling;
  const flag = (iso) => String.fromCodePoint(...[...iso].map((ch) => 0x1f1a5 + ch.charCodeAt(0)));
  const countries = Array.isArray(window.ACCOM_COUNTRY_CODES) && window.ACCOM_COUNTRY_CODES.length ? window.ACCOM_COUNTRY_CODES : [{ iso: 'GB', name: 'United Kingdom', code: '44' }, { iso: 'IN', name: 'India', code: '91' }];
  cc.innerHTML = countries.map((c) => '<option value="' + c.iso + '" data-code="' + c.code + '">' + flag(c.iso) + ' ' + esc(c.name) + ' (+' + c.code + ')</option>').join('');
  const defaultCountry = countries.some((c) => c.iso === 'IN') ? 'IN' : countries[0].iso;
  cc.value = defaultCountry; // India +91 regardless of browser locale
  const dial = () => cc.selectedOptions[0] ? '+' + cc.selectedOptions[0].dataset.code : '';
  const syncCc = () => { ccShow.textContent = flag(cc.value) + ' ' + dial(); };
  cc.addEventListener('change', syncCc); syncCc();

  const rules = {
    firstName: (v) => (v.trim().length >= 1 ? '' : 'Enter your first name.'),
    lastName: (v) => (v.trim().length >= 1 ? '' : 'Enter your last name.'),
    phone: (v) => { const d = v.replace(/[\s().-]/g, ''); return /^\d{6,14}$/.test(d) ? '' : 'Enter a valid mobile number.'; },
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.'),
    city: (v) => (v ? '' : 'Choose a city.'),
    occupyingIn: (v) => (v ? '' : 'Choose a move-in month.'),
    connectIn: (v) => (v ? '' : 'Choose a contact time.'),
    source: (v) => (v ? '' : 'Choose a referral source.')
  };
  function setErr(name, msg) {
    const el = form.elements[name], note = document.getElementById('e-' + name);
    if (!el || !note) return;
    note.textContent = msg; note.hidden = !msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  // No premature errors on blur or tab. After a submit attempt, correct each field in place.
  let attempted = false;
  Object.keys(rules).forEach((n) => {
    const el = form.elements[n];
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
      if (attempted) setErr(n, rules[n](el.value));
    });
  });
  form.elements.consent.addEventListener('change', () => {
    if (attempted) setErr('consent', form.elements.consent.checked ? '' : 'Please accept the terms.');
  });

  // Mapped to the enquiry system's conventional shape: `name` is first + last, `phone` is E.164, and every original field is kept.
  function buildPayload() {
    const v = (n) => String(form.elements[n].value || '').trim();
    return {
      intent: v('intent'), name: (v('firstName') + ' ' + v('lastName')).trim(), firstName: v('firstName'), lastName: v('lastName'),
      email: v('email'), phone: dial() + v('phone').replace(/[\s().-]/g, '').replace(/^0+/, ''), phoneCountry: cc.value,
      city: v('city'), occupyingIn: v('occupyingIn'), connectIn: v('connectIn'), source: v('source'),
      consent: form.elements.consent.checked, promotions: form.elements.promotions.checked, page: location.pathname
    };
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    attempted = true;
    const errs = Object.fromEntries(Object.keys(rules).map((n) => [n, rules[n](form.elements[n].value)]));
    errs.consent = form.elements.consent.checked ? '' : 'Please accept the terms.';
    Object.entries(errs).forEach(([k, m]) => setErr(k, m));
    const first = Object.keys(errs).find((k) => errs[k]);
    const banner = document.getElementById('hm-form-error');
    banner.hidden = true;
    if (first) { form.elements[first].focus({ preventScroll: true }); return; }

    const data = buildPayload();
    const endpoint = typeof window.AE_ENQUIRY_ENDPOINT === 'string' && /^https:\/\//.test(window.AE_ENQUIRY_ENDPOINT) ? window.AE_ENQUIRY_ENDPOINT : '';
    const btn = document.getElementById('hm-submit'), label = btn.firstElementChild;
    if (!endpoint) {
      // No enquiry backend is connected: be honest, never fake a send.
      showDone('Details checked. Nothing has been sent yet.', 'Your details are complete, but sending enquiries is not connected on this preview, so nothing has left your browser and nothing has been stored. Once enquiries are connected this button will send them to the Accom team.');
      return;
    }
    btn.setAttribute('aria-busy', 'true'); btn.disabled = true; label.textContent = 'Sending…';
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), credentials: 'omit' });
      if (!res.ok) throw new Error('bad status');
      showDone('Thanks, we have your enquiry.', 'We will reply to ' + data.email + '. You can keep exploring homes in the meantime.');
      form.reset(); attempted = false; cc.value = defaultCountry; syncCc();
    } catch {
      banner.textContent = 'Sorry, we could not send your enquiry. Please try again in a moment.'; banner.hidden = false;
    } finally {
      btn.removeAttribute('aria-busy'); btn.disabled = false; label.textContent = 'Submit';
    }
  });
  function showDone(title, text) {
    document.getElementById('hm-done-title').textContent = title;
    document.getElementById('hm-done-text').textContent = text;
    form.hidden = true; done.hidden = false; done.focus();
  }
  document.getElementById('hm-done-back').addEventListener('click', () => { done.hidden = true; form.hidden = false; form.elements.firstName.focus(); });

  // Adapted from Workspace One Person Office: one quote, 4s cadence, short cross-fade.
  const voices = document.getElementById('reviews');
  if (voices) {
    const items = [...voices.querySelectorAll('.hm-review__quotes li')];
    const controls = voices.querySelector('.hm-review__controls');
    const pause = voices.querySelector('.hm-review__pause');
    const next = voices.querySelector('.hm-review__next');
    if (items.length > 1 && controls && pause && next) {
      let index = 0, paused = reduce, hovering = false, timer = null;
      function showReview(i) {
        index = (i + items.length) % items.length;
        items.forEach((item, n) => {
          item.classList.toggle('is-active', n === index);
          item.setAttribute('aria-hidden', String(n !== index));
        });
      }
      function advance() { showReview(index + 1); }
      function syncTimer() {
        clearInterval(timer);
        timer = null;
        if (!paused && !hovering && !document.hidden && !voices.contains(document.activeElement)) {
          timer = window.setInterval(advance, 4000);
        }
      }
      function syncPause() {
        pause.textContent = paused ? 'Play' : 'Pause';
        pause.setAttribute('aria-label', paused ? 'Play review rotation' : 'Pause review rotation');
      }
      showReview(0);
      voices.classList.add('is-ready');
      controls.hidden = false;
      syncPause();
      pause.addEventListener('click', () => { paused = !paused; syncPause(); syncTimer(); });
      next.addEventListener('click', () => { advance(); syncTimer(); });
      voices.addEventListener('mouseenter', () => { hovering = true; syncTimer(); });
      voices.addEventListener('mouseleave', () => { hovering = false; syncTimer(); });
      voices.addEventListener('focusin', syncTimer);
      voices.addEventListener('focusout', () => window.setTimeout(syncTimer, 0));
      document.addEventListener('visibilitychange', syncTimer);
      syncTimer();
    }
  }

  /* ---------- Reveal on scroll (opacity + small rise; content is never gated behind it) ---------- */
  let io = null;
  if ('IntersectionObserver' in window && !reduce) {
    io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  }
  function observe(scope) {
    scope.querySelectorAll('.hm-reveal').forEach((el) => { if (io) io.observe(el); else el.classList.add('is-in'); });
  }

  /* ---------- 07 How to book: progressive drawing, ported from Workspace one-person-2.js ----------
     Every path carries pathLength=1 plus data-s/data-e (normalised start/end) and optional data-f (fill). One 1.4s
     power1.inOut timeline drives the paths, the ground line and tip, the three steps, the stair links and the CTA.
     Plays once when the section first scrolls into view; without script (or with reduced motion) everything is shown. */
  (() => {
    const sec = document.getElementById('how');
    if (!sec) return;
    const svg = sec.querySelector('.hs-scene'), steps = [...sec.querySelectorAll('.hs-step')], cta = sec.querySelector('.hs-cta');
    const parts = [...svg.querySelectorAll('.hs-draw')].map((el) => ({ el, s: +el.dataset.s, e: +el.dataset.e, f: el.dataset.f || null, t: -1, fo: -1 }));
    const floor = svg.querySelector('.hs-floor'), ground = svg.querySelector('.hs-ground'), tip = svg.querySelector('.hs-tip');
    const glows = [...svg.querySelectorAll('.hs-glow')].map((el) => ({ el, at: (+el.getAttribute('cx') / 1800) * 0.86 + 0.08 }));
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const TH = [0.01, 0.13, 0.25], LK = [0.08, 0.2, 0.31], END = 0.95, VW = 1800, VH = 244;
    let gt = -1, lastView = '';
    const view = (g) => {                       // on phones show a window of the panorama that follows the drawing tip
      const aspect = svg.clientWidth / (svg.clientHeight || 1);
      const vb = aspect < 6.5 ? (() => { const w = VH * aspect; return ((VW - w) * g).toFixed(1) + ' 0 ' + w.toFixed(1) + ' ' + VH; })() : '0 0 ' + VW + ' ' + VH;
      if (vb !== lastView) { lastView = vb; svg.setAttribute('viewBox', vb); }
    };
    function render(p) {
      parts.forEach((o) => {
        const t = clamp((p - o.s) / (o.e - o.s), 0, 1), tr = Math.round(t * 500) / 500;
        if (tr !== o.t) { o.t = tr; o.el.style.strokeDashoffset = 1 - tr; o.el.style.opacity = tr > 0 ? 1 : 0; }
        if (o.f) { const fo = Math.round(clamp((p - o.e) / 0.05, 0, 1) * 20) / 20; if (fo !== o.fo) { o.fo = fo; o.el.style.fill = fo > 0 ? o.f : 'none'; o.el.style.fillOpacity = fo; } }
      });
      const g = clamp(p / END, 0, 1);
      if (g !== gt) {
        gt = g; ground.style.strokeDasharray = 1; ground.style.strokeDashoffset = 1 - g;
        tip.setAttribute('cx', (g * VW).toFixed(1)); floor.setAttribute('width', (g * VW).toFixed(1)); tip.style.opacity = g >= 1 ? 0 : 1; view(g);
      }
      glows.forEach((o) => { o.el.style.opacity = (clamp((p - o.at) / 0.06, 0, 1) * 0.9).toFixed(2); });
      steps.forEach((s, i) => { s.classList.toggle('is-on', p >= TH[i]); s.classList.toggle('is-linked', p >= LK[i]); });
      cta.classList.toggle('is-on', p >= LK[2]);
      sec.classList.toggle('hs-done', p >= END);
    }
    const finish = () => {
      parts.forEach((o) => { o.el.style.strokeDashoffset = 0; o.el.style.opacity = 1; if (o.f) { o.el.style.fill = o.f; o.el.style.fillOpacity = 1; } });
      ground.style.strokeDasharray = 'none'; floor.setAttribute('width', String(VW)); tip.style.display = 'none';
      glows.forEach((o) => { o.el.style.opacity = 0.9; }); steps.forEach((s) => s.classList.add('is-on', 'is-linked')); cta.classList.add('is-on'); sec.classList.add('hs-done'); view(0.5);
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('requestAnimationFrame' in window)) { finish(); addEventListener('resize', () => view(0.5), { passive: true }); return; }
    sec.classList.add('hs-js'); render(0);
    let armed = true;
    const play = () => {
      if (!armed) return; armed = false;
      removeEventListener('scroll', schedule); removeEventListener('resize', schedule);
      const start = performance.now(), D = 1400;
      const step = (now) => {
        const k = clamp((now - start) / D, 0, 1), p = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);   // power1.inOut
        render(p);
        if (k < 1) requestAnimationFrame(step); else { render(1); tip.style.display = 'none'; }
      };
      requestAnimationFrame(step);
    };
    let raf = 0;
    const check = () => { raf = 0; const r = sec.getBoundingClientRect(); if (armed && r.top < innerHeight * (innerWidth > 800 ? 0.72 : 0.82) && r.bottom > 0) play(); };
    function schedule() { if (!raf) raf = requestAnimationFrame(check); }
    addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule, { passive: true }); schedule();
    setTimeout(() => { const r = sec.getBoundingClientRect(); if (armed && r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) play(); }, 1200);
    sec._hsSeek = (p) => { armed = false; render(p); };     // documented test hook: jump the timeline to a progress value (0..1)
  })();

  /* ---------- 08 Benefits: reveal adapted from Workspace one-person-approved-benefits.js (no pinning, content never gated) ---------- */
  (() => {
    const sec = document.getElementById('benefits');
    if (!sec || !Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const prep = (el, x, y, duration, delay) => { if (!el) return null; el.style.opacity = '0'; el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; return { el, x, y, duration, delay }; };
    const play = ({ el, x, y, duration, delay }) => {
      const frames = Array.from({ length: 61 }, (_, i) => { const t = i / 60, q = (1 - t) ** 4; return { offset: t, opacity: 1 - q, transform: 'translate(' + x * q + 'px,' + y * q + 'px)' }; });
      const a = el.animate(frames, { duration, delay, fill: 'both', easing: 'linear' });
      a.onfinish = () => { el.style.removeProperty('opacity'); el.style.removeProperty('transform'); a.cancel(); };
    };
    const pending = [];
    const register = (el, threshold, items) => pending.push({ el, threshold, items: items.filter(Boolean), played: false });
    const lines = [...sec.querySelectorAll('.bn-heading-line')];
    register(sec, 0.78, [...lines.map((el, i) => prep(el, 0, 30, 700, i * 120)), prep(sec.querySelector('.bn-sub'), 0, 20, 600, 570), prep(sec.querySelector('.bn-intro'), 0, 20, 600, 650), prep(sec.querySelector('.bn-head > .hm-cta'), 0, 20, 600, 720)]);
    sec.querySelectorAll('.bn-row').forEach((row) => {
      const gutter = Math.max(0, (document.documentElement.clientWidth - row.getBoundingClientRect().width) / 2 - 2), travel = Math.min(48, gutter);
      const dx = row.dataset.side === 'right' ? travel : -travel;
      register(row, 0.86, [prep(row.querySelector('.bn-row-photo'), -dx, 0, 750, 0), prep(row.querySelector('.bn-row-heading'), 0, 26, 600, 450), prep(row.querySelector('.bn-row-desc'), 0, 18, 600, 750), prep(row.querySelector('.bn-row-points'), 0, 18, 600, 830)]);
    });
    let raf = 0;
    function check() {
      raf = 0;
      for (const p of pending) if (!p.played && p.el.getBoundingClientRect().top <= innerHeight * p.threshold) { p.played = true; p.items.forEach(play); }
      if (pending.every((p) => p.played)) { removeEventListener('scroll', schedule); removeEventListener('resize', schedule); }
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(check); }
    addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule, { passive: true }); schedule();
  })();

  /* ---------- Merge published properties (same API and shape the archive uses) ---------- */
  const safeImage = (v) => { try { const u = new URL(v, DASHBOARD); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; } };
  const publishedCard = (p) => {
    if (!p || typeof p.name !== 'string' || typeof p.slug !== 'string' || !p.slug || !Number.isSafeInteger(p.id)) return null;
    const images = (Array.isArray(p.gallery) ? p.gallery : []).map((x) => safeImage(x && x.url)).filter(Boolean);
    if (!images.length) return null;
    const price = p.from_price == null ? null : Number(p.from_price);
    if (p.currency && p.currency !== 'GBP') return null;
    return { id: 'cms-' + p.id, name: p.name, city: p.city || '', address: [p.address, p.city, p.postcode].filter(Boolean).join(', '), price: Number.isFinite(price) ? price : null, types: Array.isArray(p.room_types) ? p.room_types : [], bills: !!p.bills_included, features: Array.isArray(p.highlights) ? p.highlights : [], near: p.university || '', booking: { cashback: p.cashback && p.cashback.accom, propertyCashback: p.cashback && p.cashback.property, groupDiscount: p.cashback && p.cashback.group }, image: images[0], url: DASHBOARD + '/property/' + encodeURIComponent(p.slug), local: false };
  };
  function renderAll() { renderCities(); renderProperties(); renderFilters(); }

  /* Design preview (local only): http://localhost:4173/?design-preview=offers applies SAMPLE cashback / instalment values to genuine
     catalogue properties so the offer rail can be evaluated with a full row. The sample file is git-ignored (public/assets/dev/), is never
     referenced by the page, and the hostname check below means it can never run on a real domain. */
  const boot = () => { renderAll(); observe(root); };
  const previewHost = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (previewHost && /[?&]design-preview=offers(&|$)/.test(location.search)) {
    const s = document.createElement('script');
    s.src = 'assets/dev/home-preview-offers.js';
    s.onload = () => {
      const sample = window.ACCOM_PREVIEW_OFFERS || {};
      catalogue.forEach((p) => { if (sample[p.id]) { p.booking = Object.assign({}, p.booking, sample[p.id]); p.preview = true; } });
      const note = document.createElement('p');
      note.className = 'hm-note'; note.id = 'hm-preview-note';
      note.textContent = 'Design preview only: sample cashback and instalment values have been applied to genuine catalogue properties to evaluate the layout.';
      const anchor = document.getElementById('hm-props'); if (anchor) anchor.after(note);
      boot();
    };
    s.onerror = boot;
    document.head.appendChild(s);
  } else boot();
  fetch(DASHBOARD + '/api/listing-catalogue', { credentials: 'omit', cache: 'no-store' })
    .then((r) => { if (!r.ok) throw new Error('unavailable'); return r.json(); })
    .then((rows) => {
      if (!Array.isArray(rows)) return;
      const norm = (v) => String(v || '').trim().toLowerCase().replace(/\s+/g, ' ');
      let changed = false;
      rows.map(publishedCard).filter(Boolean).forEach((entry) => {
        const idx = catalogue.findIndex((p) => norm(p.name) === norm(entry.name) && norm(cityOf(p)) === norm(entry.city || 'Kingston'));
        if (idx >= 0) catalogue.splice(idx, 1, entry); else catalogue.push(entry);
        changed = true;
      });
      if (changed) renderAll();
    })
    .catch(() => { /* keep the built-in catalogue */ });
})();
