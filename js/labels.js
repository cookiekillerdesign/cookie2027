/* =====================================================================
   cookiekiller® — For labels: the parts only this page has.
     1. "What you get": pick a deliverable, its preview takes the stage;
        cycles every 4 s until the visitor takes over (hover, focus or tap holds it).
     2. Roster: on a mouse, the logo of the row under the cursor follows it.
     3. Roster ↔ admin: works unpublished in the admin leave the list,
        new artist works published there join it. Without Supabase the
        built-in list stays as it is.
   ===================================================================== */
(() => {
 'use strict';
 const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const lang = () => document.documentElement.lang === 'ru' ? 'ru' : 'en';

 /* ---------- 1. the kit ---------- */
 const kit = document.querySelector('.kit');
 if (kit) {
  const rows = [...kit.querySelectorAll('.kr')], st = [...kit.querySelectorAll('.ks')], bar = kit.querySelector('.kbar i');
  let k = 0, t = null, user = false, paused = false;
  const show = n => {
   k = n;
   rows.forEach((r, i) => r.setAttribute('aria-selected', i === n));
   st.forEach((s, i) => s.toggleAttribute('data-on', i === n));
   const rail = rows[0].parentNode;   /* phone: the chip rail scrolls the picked one into view */
   if (rail.scrollWidth > rail.clientWidth + 4) rail.scrollTo({left: rows[n].offsetLeft - rows[0].offsetLeft, behavior: RM ? 'auto' : 'smooth'});
   if (bar) { kit.classList.remove('run'); void bar.offsetWidth; if (!user && !RM) kit.classList.add('run'); }
  };
  const take = i => { user = true; clearInterval(t); show(i); };
  kit.addEventListener('pointerenter', () => paused = true);
  kit.addEventListener('pointerleave', () => paused = false);
  kit.addEventListener('focusin', () => paused = true);
  kit.addEventListener('focusout', e => { if (!kit.contains(e.relatedTarget)) paused = false; });
  rows.forEach((r, i) => {
   r.addEventListener('click', () => take(i));
   r.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) take(i); });
  });
  new IntersectionObserver(([e]) => {
   clearInterval(t);
   if (e.isIntersecting && !user && !RM) { show(k); t = setInterval(() => { if (!user && !paused) show((k + 1) % rows.length); }, 4000); }
  }, {threshold: .3}).observe(kit);
 }

 /* ---------- 2. roster peek ---------- */
 const list = document.getElementById('roster');
 if (!list) return;
 const fine = matchMedia('(hover:hover) and (pointer:fine)');
 const peek = document.createElement('span');
 peek.className = 'th lb-peek'; peek.setAttribute('aria-hidden', 'true');
 peek.innerHTML = '<img alt="" width="800" height="450" decoding="async">';
 document.body.append(peek);
 const pimg = peek.firstChild;
 let x = 0, y = 0, px = 0, py = 0, raf = 0, on = false;
 const loop = () => {
  px += (x - px) * (RM ? 1 : .18); py += (y - py) * (RM ? 1 : .18);
  peek.style.transform = `translate3d(${px + 28}px,${py - peek.offsetHeight / 2}px,0)`;
  raf = on || Math.abs(x - px) > .5 ? requestAnimationFrame(loop) : 0;
 };
 const hide = () => { on = false; peek.classList.remove('on'); };
 list.addEventListener('pointermove', e => {
  if (!fine.matches) return;
  x = e.clientX; y = e.clientY;
  const a = e.target.closest('a[data-img]');
  if (!a) return hide();
  if (pimg.getAttribute('src') !== a.dataset.img) { pimg.src = a.dataset.img; peek.classList.toggle('crop', a.dataset.crop === '1'); }
  if (!on) { if (!peek.classList.contains('on')) { px = x; py = y; } on = true; peek.classList.add('on'); }
  if (!raf) raf = requestAnimationFrame(loop);
 });
 list.addEventListener('pointerleave', hide);
 addEventListener('scroll', hide, {passive: true});

 /* ---------- 3. roster ↔ admin ---------- */
 if (!window.CK_SB || !CK_SB.works) return;
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
 const renumber = () => [...list.children].filter(li => !li.hidden).forEach((li, i) => { const n = li.querySelector('.n'); if (n) n.textContent = String(i + 1).padStart(2, '0'); });
 const added = [];
 const relabel = () => { const l = lang(); added.forEach(({el, w}) => { el.textContent = (l === 'ru' && w.kr) || w.k || ''; }); };
 CK_SB.works().then(ws => {
  if (!ws) return;   /* Supabase off or failed: keep the built-in roster */
  const pub = new Map(ws.map(w => [w.id, w]));
  [...list.children].forEach(li => { if (!pub.has(li.dataset.w)) li.hidden = true; });
  const have = new Set([...list.children].map(li => li.dataset.w));
  ws.filter(w => w.a === 'artists' && w.f !== 'art' && !have.has(w.id) && w.t).forEach(w => {
   const li = document.createElement('li');
   li.dataset.w = w.id;
   const img = w.srcS ? `<span class="th" aria-hidden="true"><img src="${esc(w.srcS)}" alt="" width="800" height="450" loading="lazy" decoding="async"></span>` : '';
   li.innerHTML = `<a class="rw rs" href="/work#${encodeURIComponent(w.id)}"${w.srcS ? ` data-img="${esc(w.srcS)}" data-crop="0"` : ''}><span class="n"></span><span class="t"><span class="big">${esc(w.t)}</span><span class="sub"></span></span>${img}<span class="go" aria-hidden="true">→</span></a>`;
   list.append(li);
   added.push({el: li.querySelector('.sub'), w});
  });
  relabel(); renumber();
 });
 const lb = document.getElementById('lang');
 if (lb) lb.addEventListener('click', relabel);   /* runs after the page's own switch, so the language is already set */
})();
