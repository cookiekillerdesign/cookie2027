/* cookiekiller™ - blog behaviour: filters, reveal, contents highlight, video on click, language, footer motion. The pages work without it. */
'use strict';
(() => {
 const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], doc = document.documentElement;
 const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, ru = doc.lang === 'ru';
 $('#lang').addEventListener('click', e => { const to = e.currentTarget.dataset.to + location.search; window.CK ? CK.cover(new URL(to, location.href).href) : (location.href = to); });

 /* topics: ?topic=artists is shareable, the canonical stays the full list */
 const bar = $('.b-bar'), grid = $('#grid');
 if (bar) {
  const pick = (f, push) => { if (!$(`[data-f="${f}"]`, bar)) f = 'all';
   $$('button', bar).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
   const go = () => { $$('.rc-c', grid).forEach(c => { c.hidden = f !== 'all' && c.dataset.c !== f; if (push) c.classList.add('in'); }); grid.classList.toggle('flt', f !== 'all'); };
   if (push && document.startViewTransition && !RM) document.startViewTransition(go); else go();
   if (push) history.replaceState(null, '', location.pathname + (f === 'all' ? '' : '?topic=' + f)); };
  bar.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { pick(b.dataset.f, true); b.scrollIntoView({block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth'}); } });
  const q = new URLSearchParams(location.search).get('topic'); if (/^[a-z]+$/.test(q || '')) pick(q);
 }

 /* prices on a phone: the two price lists become tabs, so it is one short card instead of fourteen rows in a row */
 const tabs = $$('.c-tabs [role=tab]');
 if (tabs.length) {
  const mq = matchMedia('(max-width:760px)'); let cur = 0;
  const pick = n => { cur = n; tabs.forEach((t, i) => { const on = i === n, p = document.getElementById(t.getAttribute('aria-controls')); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; p.hidden = mq.matches && !on; mq.matches ? p.setAttribute('role', 'tabpanel') : p.removeAttribute('role'); }); };
  tabs.forEach((t, i) => t.addEventListener('click', () => pick(i)));
  $('.c-tabs').addEventListener('keydown', e => { if (!/^Arrow(Left|Right)$/.test(e.key)) return; pick(1 - cur); tabs[cur].focus(); });
  mq.addEventListener('change', () => pick(cur)); pick(0);
 }

 const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px', threshold: .08});
 $$('.rc-c,.stk,.oven,.p-cta').forEach(x => io.observe(x));

 /* contents: folded on phones, follows the reading on desktop, the oven reaches 666° at the last line */
 const toc = $('.toc');
 if (toc) {
  const fold = $('details', toc), ht = $('.ht', toc), txt = $('.txt');
  if (matchMedia('(max-width:1099px)').matches) fold.open = false;
  const links = new Map($$('li a', toc).map(a => [decodeURIComponent(a.hash.slice(1)), a])), hs = $$('.txt h2[id]').filter(h => links.has(h.id));
  /* the ticket stays under the header; when it is taller than the screen it slides up just enough to show its button */
  const seat = () => { toc.style.top = Math.min(104, innerHeight - toc.offsetHeight - 16) + 'px'; }; seat(); new ResizeObserver(seat).observe(toc); addEventListener('resize', seat);
  let cur = null, q = false;
  const mark = () => { q = false; const r = txt.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height)); ht.style.setProperty('--h', k.toFixed(3)); $('b', ht).textContent = Math.round(k * 666) + '°'; let h = hs[0]; for (const x of hs) if (x.getBoundingClientRect().top < innerHeight * .35) h = x; const a = links.get(h.id); if (a !== cur) { cur && cur.removeAttribute('aria-current'); a.setAttribute('aria-current', 'true'); cur = a; } };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(mark); } }, {passive: true}); if (hs.length) mark();
 }

 /* release calendar on the prices page: seven leaves counted from one date. It opens on a Friday four weeks ahead, so the leaves are real from the start */
 const cal = $('.cal');
 if (cal) {
  const field = $('#cal-d'), leaves = $$('.leaf', cal), note = $('.tight', cal), lang = ru ? 'ru' : 'en-GB';
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const now = plus(new Date(), 0), start = plus(now, 28), clean = s => s.replace('.', '');
  const draw = (day, turn) => {
   let late = false;
   leaves.forEach((li, i) => {
    const n = +li.dataset.d, d = plus(day, n), past = iso(d) < iso(now), t = $('time', li); late = late || past && n < 0;
    li.classList.toggle('late', past); t.dateTime = iso(d);
    t.innerHTML = `<b>${d.getDate()}</b><small>${clean(d.toLocaleDateString(lang, {month: 'short'}))} · ${clean(d.toLocaleDateString(lang, {weekday: 'short'}))}</small>`;
    if (turn && !RM) t.animate([{transform: 'perspective(500px) rotateX(-88deg)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 420, delay: i * 45, easing: 'cubic-bezier(.34,1.4,.64,1)', fill: 'backwards'});
   });
   late = late && iso(day) >= iso(now); if (note.hasChildNodes() !== late) note.innerHTML = late ? note.dataset.t : '';
  };
  const first = plus(start, (5 - start.getDay() + 7) % 7);
  field.value = iso(first); field.min = iso(now); field.closest('label').hidden = false; draw(first);
  field.closest('label').addEventListener('click', e => { if (e.target === field && field.showPicker) try { field.showPicker(); } catch (x) {} });   // the whole field opens the calendar, not only its icon
  field.addEventListener('change', () => { const [y, m, d] = field.value.split('-').map(Number); if (y > 2000 && y < 2100) draw(new Date(y, m - 1, d, 12), true); });
 }

 document.addEventListener('click', async e => {
  const y = e.target.closest('[data-yt]');   // nothing is loaded from YouTube until the visitor asks for it
  if (y) { e.preventDefault(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${y.dataset.yt}?autoplay=1`; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.title = 'YouTube'; y.replaceWith(f); return; }
  const c = e.target.closest('[data-copy]');
  if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); window.Shell && Shell.toast ? Shell.toast(c.dataset.ok) : (c.textContent = c.dataset.ok); } catch (x) { prompt('', c.dataset.copy); } }
 });

 if (!RM) { const bgv = $('#bgv'), ice = $('#ice'), oven = $('#oven'); let q = false;
  const f = () => { q = false; const max = Math.max(1, doc.scrollHeight - innerHeight); bgv.style.transform = `translate3d(0,${(-Math.min(1, scrollY / max) * innerHeight * .1).toFixed(1)}px,0)`;
   const r = oven.getBoundingClientRect(); if (r.top < innerHeight) ice.style.transform = `rotate(${(-15.95 + (innerHeight - r.top) * .02).toFixed(2)}deg)`; };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(f); } }, {passive: true}); f(); }
})();
