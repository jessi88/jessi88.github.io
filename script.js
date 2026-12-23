/* The page: scrolling, colours, sound and the two popups. The drawing itself is in yarn.js. */
(function () {
  const $ = (q, el = document) => el.querySelector(q), all = (q, el = document) => [...el.querySelectorAll(q)];
  const page = $('#page'), behind = $('#behind'), cv = $('#drawing'), sc = $('#scroller'), root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let fx, wd, snd, scene = 0, swap, from, panel = null, kept = null;
  try { kept = localStorage.getItem('look'); } catch (e) {}

  /* cat: the cat that sits and runs; lie: the cat that waits; sq: the squirrel; cold and warm: the climate ring */
  const DAY = { paper: '#EFE9F2', ink: '#2A0F3F', cat: '#4A1C78', lie: '#BC48B0', yarn: '#007F70', sq: '#B84715', nut: '#4A1C78', cold: '#4A1C78', warm: '#CF5418', hot: '#00705F', mark: '#4A1C78' };
  const DARK = { dark: true, paper: '#0D1330', ink: '#EEF1FF', cat: '#8EA6FF', lie: '#FFB59E', yarn: '#FF4B58', sq: '#FFB75A', nut: '#8EA6FF', cold: '#4F72F5', warm: '#FFB0A0', hot: '#FF8A92', mark: '#8EA6FF' };
  const isDark = () => (kept ? kept === 'dark' : dark.matches), colors = () => (isDark() ? DARK : DAY);

  // ---- colours: the visitor's own choice, or what their device asks for
  function look() {
    const c = colors(), label = c.dark ? 'Switch to daylight version' : 'Switch to dark version', b = $('#look');
    root.dataset.look = c.dark ? 'dark' : 'day'; b.setAttribute('aria-label', label); b.title = label; $('meta[name=theme-color]').content = c.paper;
    if (!fx) return;
    wd.inks([c.ink, c.cat, c.yarn]); clearTimeout(swap); cv.style.transition = 'none'; cv.style.opacity = calm.matches ? 1 : 0; fx.palette(c);
    swap = setTimeout(() => { cv.style.transition = calm.matches ? 'none' : 'opacity .6s'; cv.style.opacity = 1; }, 60);
  }
  $('#look').addEventListener('click', () => { kept = isDark() ? 'day' : 'dark'; try { localStorage.setItem('look', kept); } catch (e) {} look(); });
  dark.addEventListener('change', () => { if (!kept) look(); });
  look();

  // ---- the drawing, the dotted headlines and the sound
  snd = window.Sound('Kalimba');
  fx = window.World(cv, { world: 'Yarn', stage: page, palette: colors(), paper: '#E4E8EE', inkA: '#1626C4', inkB: '#F0361C', calm: calm.matches, onKnock: (v) => snd.knock(v) });
  wd = window.Words(page, fx, [colors().ink, colors().cat, colors().yarn]); wd.calm(calm.matches);
  calm.addEventListener('change', () => { fx.calm(calm.matches); wd.calm(calm.matches); });
  $('#sound').addEventListener('click', (e) => { const on = snd.toggle(), b = e.currentTarget; b.setAttribute('aria-pressed', on); $('path', b).setAttribute('d', on ? 'M2 10c3-9 6-9 9 0s6 9 9 0 6-9 10 0' : 'M2 10h28'); });
  const at = (e) => { const r = page.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  page.addEventListener('pointermove', (e) => { fx.move(...at(e)); wd.move(e.clientX, e.clientY); });
  page.addEventListener('pointerleave', () => wd.leave());
  page.addEventListener('click', (e) => { if (panel || e.target.closest('a,button')) return; fx.click(...at(e)); wd.click(e.clientX, e.clientY); });

  // ---- sections
  const acorns = all('.scenes button');
  function onScroll() {
    const v = sc.scrollTop / sc.clientHeight, i = Math.round(v); fx.scroll(v); if (i === scene) return;
    scene = i; acorns.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  function go(i) { const h = $('h1,h2', sc.children[i]); h.focus({ preventScroll: true }); sc.scrollTo({ top: i * sc.clientHeight, behavior: calm.matches ? 'auto' : 'smooth' }); }
  sc.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  acorns.forEach((b, i) => b.addEventListener('click', () => go(i))); $('#home').addEventListener('click', () => go(0));

  // ---- popups
  const list = $('#projects ul'), links = all('a', list), pics = all('#projects .big img');
  function pick(i) { list.classList.toggle('picking', i !== null); links.forEach((a, k) => a.classList.toggle('on', k === i)); pics.forEach((p, k) => p.classList.toggle('on', k === (i || 0))); }
  links.forEach((a, i) => { a.addEventListener('mouseenter', () => pick(i)); a.addEventListener('focus', () => pick(i)); }); list.addEventListener('mouseleave', () => pick(null));
  function open(id) { from = document.activeElement; panel = $('#' + id); pick(null); panel.hidden = false; panel.scrollTop = 0; behind.inert = true; $('[data-close]', panel).focus(); }
  function close() {
    if (!panel) return; panel.hidden = true; panel = null; behind.inert = false; if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (from && from.isConnected && from !== document.body) from.focus({ preventScroll: true });
  }
  all('[data-open]').forEach((b) => b.addEventListener('click', () => open(b.dataset.open))); all('[data-close]').forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  // links such as jessi88.github.io/#about open a popup directly
  function hash() { const id = location.hash.slice(1); if (id === 'about' || id === 'projects') { if (panel) panel.hidden = true; open(id); } }
  addEventListener('hashchange', hash); hash();
})();
