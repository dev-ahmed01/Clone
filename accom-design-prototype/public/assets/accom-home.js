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
    const b = p.booking || {}, out = [];
    if (Number(b.cashback) > 0) out.push('Cashback up to £' + Number(b.cashback) + '*');
    if (Number(b.groupDiscount) > 0) out.push('Group discount £' + Number(b.groupDiscount) + '*');
    if (Number(b.propertyCashback) > 0) out.push('Property cashback up to £' + Number(b.propertyCashback) + '*');
    return out;
  };
  const linkAttrs = (p) => 'href="' + esc(p.url) + '"' + (p.local ? '' : ' target="_blank" rel="noopener noreferrer"');
  const CITY_PHOTO = {
    Kingston: { src: 'assets/city-kingston.webp', alt: 'Sunlit Thames riverside promenade in Kingston upon Thames', credit: 'Photo: Colin Smith, CC BY-SA 2.0' }
  };

  /* ---------- 03 Cities (photo rail; one city renders as a single landscape card) ---------- */
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  function renderCities() {
    const host = document.getElementById('hm-cities');
    const names = [...new Set(catalogue.map(cityOf))];
    host.dataset.count = String(names.length);
    host.innerHTML = names.map((name) => {
      const homes = catalogue.filter((p) => cityOf(p) === name);
      const known = CITY_PHOTO[name];
      const photo = known || { src: (homes.find((p) => p.image) || {}).image || '', alt: name };
      const prices = homes.map(weekly).filter((n) => n != null);
      const from = prices.length ? ' · from £' + Math.min(...prices) + '/week' : '';
      return '<a class="hm-cityc" href="listing-archive.html?city=' + encodeURIComponent(name) + '" aria-label="Explore city: ' + esc(name) + '">' +
        '<span class="hm-cityc__img">' + (photo.src ? '<img src="' + esc(photo.src) + '" alt="' + esc(photo.alt) + '" loading="lazy" decoding="async">' : '') + '</span>' +
        '<span class="hm-cityc__info"><h3>' + esc(name) + '</h3><span class="hm-cityc__meta">' + homes.length + (homes.length === 1 ? ' student home' : ' student homes') + esc(from) + '</span>' +
        '<span class="hm-cityc__cta">Explore city <i>' + CHEV + '</i></span></span></a>';
    }).join('');
    setupRail();
  }
  function setupRail() {
    const rail = document.getElementById('hm-cities'), ctl = document.getElementById('hm-cities-ctl');
    const prev = document.getElementById('hm-prev'), next = document.getElementById('hm-next');
    const update = () => {
      ctl.hidden = rail.dataset.count === '1' || rail.scrollWidth <= rail.clientWidth + 2;
      prev.disabled = rail.scrollLeft <= 2; next.disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
    };
    const step = () => { const c = rail.querySelector('.hm-cityc'); return c ? c.getBoundingClientRect().width + 16 : 300; };
    const move = (d) => rail.scrollBy({ left: d * step(), behavior: reduce ? 'auto' : 'smooth' });
    if (!rail.dataset.ready) {
      rail.dataset.ready = '1';
      prev.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1));
      rail.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update, { passive: true });
      rail.addEventListener('keydown', (e) => { if (e.target === rail && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); } });
    }
    update();
  }

  /* ---------- 04 Properties on offer (only homes with a listed offer) ---------- */
  function propertyTags(p) {
    const tags = [];
    if (p.bills === true) tags.push('Bills included');
    const uni = universityOf(p), walk = uni && p.walkingTimes ? p.walkingTimes[uni] : null;
    if (typeof walk === 'number') tags.push(walk + ' min walk to ' + uni);
    (p.types || []).forEach((t) => tags.push(t));
    (p.features || []).forEach((f) => tags.push(f));
    return [...new Set(tags)].slice(0, 3);
  }
  function renderProperties() {
    const host = document.getElementById('hm-props');
    const ranked = catalogue.filter((p) => p.name && p.url && offersOf(p).length).sort((a, b) => (offersOf(b).length - offersOf(a).length) || ((weekly(a) ?? 1e9) - (weekly(b) ?? 1e9))).slice(0, 3);
    document.getElementById('offers').hidden = !ranked.length;      // never present non-offer homes as offers
    host.dataset.count = String(ranked.length);
    host.innerHTML = ranked.map((p, i) => {
      const offers = offersOf(p), price = weekly(p), tags = propertyTags(p);
      const inst = p.booking && p.booking.instalmentNote;
      return '<article class="hm-offer hm-reveal" style="--i:' + i + '">' +
        '<a class="hm-offer__media" ' + linkAttrs(p) + ' aria-label="View ' + esc(p.name) + '" tabindex="-1">' +
        (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name + (p.local ? ' room example' : ' accommodation photo')) + '" loading="lazy" decoding="async">' : '') +
        '<span class="hm-offer__badge">' + esc(offers[0]) + '</span>' +
        '<span class="hm-offer__glass"><span><h3>' + esc(p.name) + '</h3><small>' + esc(p.address || cityOf(p)) + '</small></span><span class="hm-offer__arrow" aria-hidden="true">' + CHEV + '</span></span></a>' +
        '<div class="hm-offer__body">' +
        (tags.length ? '<ul class="hm-ticks">' + tags.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '') +
        '<div class="hm-offer__foot"><div class="hm-price">' +
        (price == null ? '<b>Price on request</b>' : '<small>From</small><b>£' + price + ' <i>/week</i></b>') +
        (inst ? '<em>' + esc(inst) + '*</em>' : '') + '</div>' +
        '<a class="hm-btn hm-btn--red" ' + linkAttrs(p) + '>View property ' + CHEV + '</a></div></div></article>';
    }).join('');
    observe(host);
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

  /* ---------- 06 / 09 Consultation intent + enquiry form ---------- */
  const form = document.getElementById('hm-enquiry');
  const done = document.getElementById('hm-done');
  function setIntent(intent) {
    form.elements.intent.value = intent;
    document.getElementById('hm-submit').firstElementChild.textContent = 'Request a consultation';
  }
  document.querySelectorAll('[data-intent]').forEach((a) => a.addEventListener('click', () => {
    setIntent(a.dataset.intent);
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), reduce ? 0 : 500);
  }));
  const where = document.getElementById('hm-where');
  where.innerHTML = [...new Set(catalogue.map(cityOf).concat(catalogue.map(universityOf).filter(Boolean)))].map((v) => '<option value="' + esc(v) + '"></option>').join('');

  const rules = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Enter your name.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.'),
    phone: (v) => (!v.trim() || /^\+\d[\d\s().-]{6,18}$/.test(v.trim()) ? '' : 'Include your country code, for example +44 7700 900123.')
  };
  function setErr(name, msg) {
    const el = form.elements[name], note = document.getElementById('e-' + name);
    if (!el || !note) return;
    note.textContent = msg; note.hidden = !msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  ['name', 'email', 'phone'].forEach((n) => form.elements[n].addEventListener('blur', () => setErr(n, rules[n](form.elements[n].value))));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errs = { name: rules.name(form.elements.name.value), email: rules.email(form.elements.email.value), phone: rules.phone(form.elements.phone.value), consent: form.elements.consent.checked ? '' : 'Please tick the box so we know we may contact you.' };
    Object.entries(errs).forEach(([k, v]) => setErr(k, v));
    const first = Object.keys(errs).find((k) => errs[k]);
    const banner = document.getElementById('hm-form-error');
    banner.hidden = true;
    if (first) { form.elements[first].focus(); return; }

    const data = Object.fromEntries(new FormData(form).entries());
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
      form.reset();
    } catch {
      banner.textContent = 'Sorry, we could not send your enquiry. Please try again in a moment.'; banner.hidden = false;
    } finally {
      btn.removeAttribute('aria-busy'); btn.disabled = false; label.textContent = 'Request a consultation';
    }
  });
  function showDone(title, text) {
    document.getElementById('hm-done-title').textContent = title;
    document.getElementById('hm-done-text').textContent = text;
    form.hidden = true; done.hidden = false; done.focus();
  }
  document.getElementById('hm-done-back').addEventListener('click', () => { done.hidden = true; form.hidden = false; form.elements.name.focus(); });

  /* ---------- Reveal on scroll (opacity + small rise; content is never gated behind it) ---------- */
  let io = null;
  if ('IntersectionObserver' in window && !reduce) {
    io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  }
  function observe(scope) {
    scope.querySelectorAll('.hm-reveal').forEach((el) => { if (io) io.observe(el); else el.classList.add('is-in'); });
  }

  /* ---------- 07 Illustration: lines draw in once when it scrolls into view (no scroll hijack) ---------- */
  (() => {
    const art = document.getElementById('hm-art');
    if (!art) return;
    let n = 0;
    art.querySelectorAll('line,path,rect,circle').forEach((el) => { el.setAttribute('pathLength', '1'); el.style.setProperty('--n', Math.min(n++, 40)); });
    if (reduce || !('IntersectionObserver' in window)) return;      // static, fully drawn fallback
    art.classList.add('is-armed');
    const o = new IntersectionObserver((en) => { if (en[0].isIntersecting) { art.classList.add('is-drawn'); o.disconnect(); } }, { threshold: 0.25 });
    o.observe(art);
  })();

  /* ---------- 09 Catalogue facts (computed from the real catalogue) + verified testimonials (none supplied yet) ---------- */
  function renderFacts() {
    const prices = catalogue.map(weekly).filter((n) => n != null);
    const types = new Set(catalogue.flatMap((p) => p.types || []).filter((t) => ['En suite', 'Studio'].includes(t)));
    const facts = [[String(catalogue.length), catalogue.length === 1 ? 'Home listed' : 'Homes listed']];
    if (prices.length) facts.push(['£' + Math.min(...prices), 'Lowest weekly price']);
    if (types.size) facts.push([String(types.size), types.size === 1 ? 'Room type' : 'Room types']);
    document.getElementById('hm-stats').innerHTML = catalogue.length ? facts.map((f) => '<div class="hm-stat"><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>').join('') : '';
  }
  (() => {
    // Only entries explicitly marked verified are ever shown. Supply them via window.ACCOM_TESTIMONIALS.
    const list = (Array.isArray(window.ACCOM_TESTIMONIALS) ? window.ACCOM_TESTIMONIALS : []).filter((t) => t && t.verified === true && t.quote && t.author);
    const fig = document.getElementById('hm-quote');
    if (!list.length) return;
    let i = 0;
    const draw = () => {
      const t = list[i];
      fig.innerHTML = '<div class="hm-quote__mark" aria-hidden="true">&ldquo;</div><blockquote aria-live="polite">' + esc(t.quote) + '</blockquote><figcaption><strong>' + esc(t.author) + '</strong><small>' + esc(t.context || 'Accom student') + '</small></figcaption>' +
        (list.length > 1 ? '<div class="hm-quote__nav"><button type="button" data-d="-1" aria-label="Previous testimonial">&lsaquo;</button><button type="button" data-d="1" aria-label="Next testimonial">&rsaquo;</button></div>' : '');
      fig.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { i = (i + Number(b.dataset.d) + list.length) % list.length; draw(); }));
    };
    fig.hidden = false; draw();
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
  function renderAll() { renderCities(); renderProperties(); renderFilters(); renderFacts(); }

  renderAll();
  observe(root);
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
