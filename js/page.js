/* =====================================================================
   cookiekiller® — the small runtime shared by Contacts, For labels and Prices.
   CKPage({ru, title, onLang}) does:
     · EN/RU copy from [data-i] (EN is read from the markup, RU comes in opt.ru; [data-html] keeps markup),
     · admin price overrides (settings.pricing = {key: {en, ru}}), re-rendered once fresh values arrive,
     · reveal on scroll for [data-rv],
     · the nav hiding on the way down, the background drift and the footer ice cream turning.
   Returns {lang(), apply()} so a page can redraw its own dynamic parts.
   ===================================================================== */
window.CKPage = opt => {
 'use strict';
 opt = opt || {};
 const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
 const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const RU = Object.assign({}, opt.ru), EN = {};
 $$('[data-i]').forEach(el => { const k = el.dataset.i; if (!(k in EN)) EN[k] = 'html' in el.dataset ? el.innerHTML : el.textContent; });

 let LANG = 'en';
 try { LANG = localStorage.getItem('ck6-lang') || ((navigator.language || '').startsWith('ru') ? 'ru' : 'en'); } catch (e) {}
 const lb = $('#lang');
 const apply = () => {
  document.documentElement.lang = LANG;
  $$('[data-i]').forEach(el => {
   const k = el.dataset.i, v = LANG === 'ru' && RU[k] != null ? RU[k] : EN[k];
   if (v == null) return;
   if ('html' in el.dataset) { if (el.innerHTML !== v) el.innerHTML = v; } else if (el.textContent !== v) el.textContent = v;
  });
  if (lb) { lb.textContent = LANG === 'ru' ? 'EN' : 'RU'; lb.setAttribute('aria-label', LANG === 'ru' ? 'Switch to English' : 'Переключить на русский'); }
  if (opt.title) document.title = opt.title[LANG === 'ru' ? 1 : 0];
  if (opt.onLang) opt.onLang(LANG);
 };
 if (lb) lb.addEventListener('click', () => { LANG = LANG === 'ru' ? 'en' : 'ru'; try { localStorage.setItem('ck6-lang', LANG); } catch (e) {} apply(); });

 /* prices edited in the admin override the built-in ones */
 const prices = () => {
  const o = window.CK_SB && CK_SB.settings && (CK_SB.settings.cached() || {}).pricing; if (!o) return false;
  Object.entries(o).forEach(([k, v]) => { if (v && v.en) EN[k] = v.en; if (v && v.ru) RU[k] = v.ru; }); return true;
 };
 prices();
 if (window.CK_SB && CK_SB.settings) CK_SB.settings.get().then(() => { if (prices()) apply(); });
 apply();

 /* reveal on enter */
 const rv = $$('[data-rv]');
 if ('IntersectionObserver' in window && !RM) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px', threshold: .12});
  rv.forEach(el => io.observe(el));
 } else rv.forEach(el => el.classList.add('in'));

 /* scroll: graffiti drifts inside its overscan, the ice cream turns, the nav hides on the way down */
 const bgv = $('#bgv'), ice = $('#ice'), nav = $('#nav'), oven = $('#oven');
 let lastY = scrollY, hidden = false, queued = false;
 const onScroll = () => {
  queued = false;
  const y = scrollY, dy = y - lastY; lastY = y;
  if (!RM) {
   const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
   if (bgv) bgv.style.transform = `translate3d(0,${(-Math.min(1, y / max) * innerHeight * .1).toFixed(1)}px,0)`;
   if (ice && oven) { const r = oven.getBoundingClientRect(); if (r.top < innerHeight) ice.style.transform = `rotate(${(-15.95 + (innerHeight - r.top) * .02).toFixed(2)}deg)`; }
  }
  if (!nav) return;
  if (y > 120 && dy > 4 && !hidden) { hidden = true; nav.classList.add('hide'); }
  else if ((dy < -4 || y < 120) && hidden) { hidden = false; nav.classList.remove('hide'); }
 };
 addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, {passive: true});

 return { lang: () => LANG, apply };
};
