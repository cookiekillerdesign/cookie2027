/* =====================================================================
   cookiekiller® - mobile layer. Load LAST (after js/shell.js and the page script).
   Desktop stays pixel-for-pixel: every visual behaviour here is gated by CKDevice
   (touch / narrow). What it adds:
   1. scroll lock that really holds on iOS (body.lock → position:fixed, scroll restored)
   2. inert background + focus trap for every overlay (case, brief, legal, dock menu)
   3. case sheet: system "Back" closes it (pushState), swipe-down to close with rubber-band
   4. full-size image preloaded on the first touch of a card
   5. filter strip: the pressed chip scrolls into view
   6. dock hides on scroll down / returns on scroll up, with hysteresis
   7. on-screen keyboard: the focused field stays visible (visualViewport → --kb)
   8. toasts close with a swipe up
   ===================================================================== */
'use strict';
(() => {
 const D = window.CKDevice || {touch: false, narrow: false, reducedMotion: false, on() {}};
 const doc = document.documentElement, body = document.body;
 const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
 const mobile = () => D.touch || D.narrow;
 const lenis = () => window.CK && window.CK.lenis;
 const OVERLAYS = '.cs.open,.sh-brief.open,.sh-legal.open,.ckm.open';

 /* ---------- 1. iOS-proof scroll lock ----------
    overflow:hidden on <body> does not stop iOS Safari from scrolling the page under a sheet.
    Pin the body where it is and give the scroll position back on unlock. */
 let lockedY = null;
 const lock = on => {
  if (on && lockedY === null && D.touch) {
   lockedY = scrollY;
   Object.assign(body.style, {position: 'fixed', top: -lockedY + 'px', left: '0', right: '0', width: '100%'});
  } else if (!on && lockedY !== null) {
   const y = lockedY; lockedY = null;
   Object.assign(body.style, {position: '', top: '', left: '', right: '', width: ''});
   scrollTo(0, y); lenis() && lenis().scrollTo(y, {immediate: true, force: true});
  }
 };

 /* ---------- 2. inert background + focus trap ---------- */
 const BG = () => [$('#main'), $('#nav'), $('#oven'), $('.bgv')].filter(Boolean);
 const syncInert = () => {
  const any = !!$(OVERLAYS), top = $('.sh-brief.open,.sh-legal.open');
  BG().forEach(el => { el.inert = any; });
  const cs = $('#cs'); if (cs) cs.inert = !!top;                 // the brief can open on top of a case
  const dock = $('.ckd'); if (dock) dock.inert = !!(top || $('.cs.open'));
 };
 new MutationObserver(() => { lock(body.classList.contains('lock')); syncInert(); }).observe(body, {attributes: true, attributeFilter: ['class'], subtree: false});
 // overlays toggle their own class; watch them too
 const watchOverlay = el => el && new MutationObserver(syncInert).observe(el, {attributes: true, attributeFilter: ['class']});
 ['#cs', '#brief', '#legal', '#ckm'].forEach(s => watchOverlay($(s)));

 // the dock menu had no focus trap: keep Tab inside it while it is open
 addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const m = $('.ckm.open'); if (!m) return;
  const f = [...$$('a[href],button', m), $('.ckd .m')].filter(x => x && x.offsetParent);
  if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
 });

 /* ---------- 3. case sheet: Back closes it, swipe down closes it ---------- */
 const cs = $('#cs');
 if (cs) {
  let pushed = false, skipPop = false;
  const close = () => { const x = $('[data-cs-close]', cs); x && x.click(); };
  new MutationObserver(() => {
   const open = cs.classList.contains('open');
   if (open && !pushed) { pushed = true; history.pushState({ckCase: 1}, '', location.href); }
   if (!open && pushed) { pushed = false; skipPop = true; history.back(); }   // closed by ✕/Esc/swipe: drop our entry
   if (!open) { cs.style.translate = ''; cs.style.transition = ''; }
  }).observe(cs, {attributes: true, attributeFilter: ['class']});
  addEventListener('popstate', () => {
   if (skipPop) { skipPop = false; if (/^#(?!brief|privacy|cookies|terms)[\w-]+$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); return; }   // the entry under ours still carried #case: a reload would reopen it
   if (cs.classList.contains('open')) { pushed = false; close(); }
  });

  // swipe down from the top of the sheet: follows the finger, rubber-bands past the threshold, closes on release
  const TH = 110;
  let y0 = null, dy = 0;
  cs.addEventListener('touchstart', e => {
   if (!D.touch || e.touches.length > 1) return;
   const inner = e.target.closest('.cs-g,.cs-info');                   // ≥1100px the columns scroll themselves
   if (cs.scrollTop > 0 || (inner && inner.scrollTop > 0)) { y0 = null; return; }
   y0 = e.touches[0].clientY; dy = 0; cs.style.transition = 'none';
  }, {passive: true});
  cs.addEventListener('touchmove', e => {
   if (y0 === null) return;
   dy = e.touches[0].clientY - y0;
   if (dy <= 0 || cs.scrollTop > 0) { cs.style.translate = ''; return; }
   const r = dy < TH ? dy : TH + (dy - TH) * .35;                       // rubber-band
   cs.style.translate = `0 ${r.toFixed(1)}px`;
  }, {passive: true});
  const end = () => {
   if (y0 === null) return; y0 = null;
   cs.style.transition = 'translate .45s cubic-bezier(.16,1,.3,1)';
   if (dy > TH) { navigator.vibrate && !D.reducedMotion && navigator.vibrate(8); close(); }
   else cs.style.translate = '';
  };
  cs.addEventListener('touchend', end, {passive: true});
  cs.addEventListener('touchcancel', end, {passive: true});
 }

 /* ---------- 4. full image starts loading on the first touch of a card ---------- */
 const warmed = new Set();
 document.addEventListener('pointerdown', e => {
  const img = e.target.closest('.pv-c') && e.target.closest('.pv-c').querySelector('img');
  if (!img) return;
  const full = img.getAttribute('src').replace(/s\.webp$/, '.webp');
  if (warmed.has(full)) return; warmed.add(full);
  const l = document.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = full; document.head.append(l);
 }, {passive: true});

 /* ---------- 5. filter strip: keep the active chip in view ---------- */
 const strip = $('#pv-f');
 if (strip) strip.addEventListener('click', () => requestAnimationFrame(() => {
  const b = $('[aria-pressed=true]', strip); if (!b || strip.scrollWidth <= strip.clientWidth) return;
  const x = b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2;
  strip.scrollTo({left: x, behavior: D.reducedMotion ? 'auto' : 'smooth'});
 }));

 /* ---------- 6. dock: away on the way down, back on the way up (hysteresis) ---------- */
 let lastY = scrollY, acc = 0;
 addEventListener('scroll', () => {
  const dock = $('.ckd'); if (!dock || !mobile()) return;
  const y = scrollY, d = y - lastY; lastY = y;
  acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
  const nearEnd = y + innerHeight > doc.scrollHeight - 80;
  if (y < 120 || nearEnd || acc < -16) dock.classList.remove('ck-hide');
  else if (acc > 48) dock.classList.add('ck-hide');
 }, {passive: true});

 /* ---------- 7. on-screen keyboard ---------- */
 const vv = window.visualViewport;
 if (vv) {
  const kb = () => doc.style.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop).toFixed(0) + 'px');
  vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); kb();
 }
 document.addEventListener('focusin', e => {
  if (!D.touch || !e.target.matches('input,textarea')) return;
  setTimeout(() => e.target.scrollIntoView({block: 'center', behavior: D.reducedMotion ? 'auto' : 'smooth'}), 320);
 });

 /* ---------- 8. toasts: swipe up to dismiss ---------- */
 const toast = $('.sh-toast');
 if (toast) {
  let t0 = null;
  toast.addEventListener('touchstart', e => { t0 = e.touches[0].clientY; }, {passive: true});
  toast.addEventListener('touchmove', e => { if (t0 !== null && e.touches[0].clientY - t0 < -24) { toast.classList.remove('on'); t0 = null; } }, {passive: true});
  toast.addEventListener('touchend', () => { t0 = null; }, {passive: true});
 }
})();
