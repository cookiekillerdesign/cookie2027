/* =====================================================================
   cookiekiller® — device capabilities. Load FIRST (before lenis/fx/shell).
   One source of truth for every module: what the visitor can do, not what they "are".
   window.CKDevice = { touch, finePointer, reducedMotion, saveData, lowEnd, flat, narrow, on(fn) }
   - touch / finePointer come from (pointer) media queries, never from userAgent
   - lowEnd: ≤4 GB memory or ≤4 cores (when the browser tells), or Save-Data
   - flat: no heavy 3D (lowEnd or reduced motion)
   Every value is live: on(fn) is called with the whole object whenever any of them changes
   (a tablet gets a mouse, OS motion setting flips, the window crosses 1024px…).
   Adds html classes: ck-touch / ck-fine / ck-rm / ck-low / ck-flat for CSS.
   ===================================================================== */
'use strict';
(() => {
 const mq = q => matchMedia(q);
 const Q = {
  touch: mq('(pointer: coarse)'),
  finePointer: mq('(hover: hover) and (pointer: fine)'),
  reducedMotion: mq('(prefers-reduced-motion: reduce)'),
  narrow: mq('(max-width: 1024px)'),
 };
 const nav = navigator, conn = nav.connection || {};
 const hw = () => ((nav.deviceMemory && nav.deviceMemory <= 4) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4));
 const subs = new Set();
 const D = {on: fn => { subs.add(fn); return () => subs.delete(fn); }};
 const read = () => {
  D.touch = Q.touch.matches;
  D.finePointer = Q.finePointer.matches;
  D.reducedMotion = Q.reducedMotion.matches;
  D.narrow = Q.narrow.matches;
  D.saveData = !!conn.saveData;
  // hardware hints alone mislabel fast desktops with 4 cores, so they only count on touch devices
  D.lowEnd = D.saveData || (D.touch && !!hw());
  D.flat = D.lowEnd || D.reducedMotion;
  const c = document.documentElement.classList;
  c.toggle('ck-touch', D.touch); c.toggle('ck-fine', D.finePointer); c.toggle('ck-rm', D.reducedMotion);
  c.toggle('ck-low', D.lowEnd); c.toggle('ck-flat', D.flat);
 };
 const emit = () => { read(); subs.forEach(fn => { try { fn(D); } catch (e) { console.error(e); } }); };
 Object.values(Q).forEach(m => m.addEventListener('change', emit));
 conn.addEventListener && conn.addEventListener('change', emit);
 read();
 window.CKDevice = D;
})();
