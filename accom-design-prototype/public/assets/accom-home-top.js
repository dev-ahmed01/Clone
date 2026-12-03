/* Homepage top: transparent text navigation over the hero (light sticky state after it) and the exact
   alignment of the hero's lower edge with the line between each card's heading and description. */
(() => {
  const nav = document.getElementById('hn'), hero = document.querySelector('.uk-hero');
  if (nav) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const limit = hero ? hero.offsetHeight - 90 : 40;
      nav.classList.toggle('is-scrolled', window.scrollY > Math.max(limit, 40));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update, { passive: true });
    update();
  }

  // Heading band height: equalised across the row so descriptions align, and used for the gradient's solid-red stop.
  const grid = document.getElementById('hm-dif');
  if (!grid) return;
  const root = document.documentElement;
  const align = () => {
    const cards = [...grid.children];
    if (!cards.length) return;
    root.style.removeProperty('--dif-h3');                       // measure natural heading heights, then equalise them
    const hh = Math.max(52, ...cards.map((c) => c.querySelector('h3').offsetHeight));
    root.style.setProperty('--dif-h3', hh + 'px');
    const c0 = cards[0].getBoundingClientRect();
    const row = cards.filter((c) => Math.abs(c.getBoundingClientRect().top - c0.top) < 2);
    const px = Math.max(...row.map((c) => c.querySelector('p').getBoundingClientRect().top - c.getBoundingClientRect().top));
    if (px > 0) root.style.setProperty('--dif-ovl', px.toFixed(2) + 'px');
  };
  align();
  if ('ResizeObserver' in window) new ResizeObserver(align).observe(grid);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(align);
  addEventListener('load', align);
})();
