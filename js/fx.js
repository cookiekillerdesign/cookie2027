/* page key from a path: /work, /ru/work, /work/<case> and legacy /work.html are all "work"; / and /ru are "index" */
const pageOf = path => (path.replace(/^\/ru(?=\/|$)/, '').match(/^\/([\w-]+?)(?:\.html)?(?:\/|$)/) || [, 'index'])[1];
/* =====================================================================
   cookiekiller™ - shared motion layer. Load after js/lenis.min.js, at the end of <body>.
   window.CK = { lenis, cover(href), close(label), slam(label), reveal(), lang(), arrived }
   - Lenis smooth scroll (off for reduced motion), paused while a dialog locks the body
   - Page transitions: four slats + a ticket naming the destination; the next page rises in under them
   - Scroll progress hairline, film grain, velocity skew on [data-skew], parallax on [data-speed],
     magnets on [data-magnet], a cursor for pages that have none
   One rAF loop drives everything; it only writes styles that changed.
   ===================================================================== */
'use strict';
(() => {
 const doc = document.documentElement;
 const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
 const $$ = (s, r = document) => [...r.querySelectorAll(s)];
 // the oven door is ~30% quicker on touch/narrow screens so navigation never waits much past 600ms
 const DUR = () => (window.CKDevice && (CKDevice.touch || CKDevice.narrow)) ? .68 : 1;
 const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
 const ru = () => (doc.lang || '').startsWith('ru');
 const NAMES = {index:['HOME', 'ГЛАВНАЯ'], about:['ABOUT', 'ОБО МНЕ'], work:['WORK', 'РАБОТЫ'], labels:['LABELS', 'ЛЕЙБЛАМ'], blog:['BLOG', 'БЛОГ'], contact:['CONTACTS', 'КОНТАКТЫ'], prices:['PRICES', 'ЦЕНЫ'], 'band-logos':['LOGOS', 'ЛОГОТИПЫ']};
 /* one address per language: at('/work') is /work or /ru/work, lang() opens the twin of this page */
 const at = path => !ru() ? path : path === '/' ? '/ru' : '/ru' + path;
 const lang = () => { const p = location.pathname.replace(/\.html$/, ''), l = document.querySelector(`link[rel=alternate][hreflang=${ru() ? 'en' : 'ru'}]`);
  cover((l ? new URL(l.href).pathname : /^\/ru(\/|$)/.test(p) ? p.slice(3) || '/' : '/ru' + (p === '/' ? '' : p)) + location.search + location.hash); };
 const nameOf = href => { const m = [, pageOf(new URL(href, location.href).pathname)]; const k = m ? m[1] : 'index'; return (NAMES[k] || NAMES.index)[/^\/ru(\/|$)/.test(new URL(href, location.href).pathname) ? 1 : 0]; };

 /* ---------- transition overlay: the oven door ---------- */
 const ov = document.createElement('div');
 ov.className = 'ckt'; ov.setAttribute('aria-hidden', 'true');
 ov.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="h" fill="#F58634" d=""/><path class="k" fill="#060404" d=""/></svg><div class="w"><b></b><small>COOKIEKILLER™ · 666°</small></div>';
 document.body.append(ov);
 const tagB = ov.querySelector('b'), heatP = ov.querySelector('.h'), inkP = ov.querySelector('.k');
 const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;          // in-out cubic
 const outE = t => 1 - Math.pow(1 - t, 4);
 // a panel whose edge sits at y (0 top … 100 bottom) and bulges by b at the centre
 const rising = (y, b) => `M0 100V${y.toFixed(2)}Q50 ${(y - b).toFixed(2)} 100 ${y.toFixed(2)}V100Z`;
 const leaving = (y, b) => `M0 0H100V${y.toFixed(2)}Q50 ${(y + b).toFixed(2)} 0 ${y.toFixed(2)}Z`;
 const FULL = 'M0 0H100V100H0Z', shut = d => { heatP.setAttribute('d', d); inkP.setAttribute('d', d); };
 const run = (ms, fn) => new Promise(res => { const t0 = performance.now(); const f = now => { const t = Math.min(1, (now - t0) / ms); fn(t); t < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
 const word = (y, o, sk) => { tagB.style.setProperty('--wy', y + '%'); tagB.style.setProperty('--wo', o); tagB.style.setProperty('--ws', sk + 'deg'); };

 const label = v => { if (v === '@logo') tagB.innerHTML = '<img class="lg" src="img/logo.svg" alt="cookiekiller™" width="177" height="52">'; else tagB.textContent = v; };
 // the home loader ends on it: the door drops from the top like a guillotine, heat first, and the logo jumps as it lands
 const slam = v => {
  label(v); word(0, 0, 0); shut(leaving(0, 0)); ov.className = 'ckt on';
  return run(300, t => { const f = Math.min(1, t / .86), k = Math.max(0, (t - .12) / .88);
   heatP.setAttribute('d', leaving(100 * f * f, Math.sin(Math.PI * f) * 10)); inkP.setAttribute('d', leaving(100 * k * k, Math.sin(Math.PI * k) * 12));
  }).then(() => { shut(FULL); word(0, 1, 0);
   tagB.animate && tagB.animate([{scale: 1.18, opacity: 0}, {scale: .97, opacity: 1, offset: .55}, {scale: 1, opacity: 1}], {duration: 260, easing: 'ease-out'}); });
 };
 // close the door: heat runs ahead, ink follows with a bulge that flattens as it lands; the word climbs in
 const close = v => {
  label(v);   // '@logo' puts the logo on the door instead of a word
  ov.className = 'ckt on';
  if (RM) { shut(FULL); word(0, 1, 0); return Promise.resolve(); }
  return run(900 * DUR(), t => {
   const th = ease(Math.min(1, t / .82)), tk = ease(Math.max(0, (t - .1) / .9));
   heatP.setAttribute('d', rising(100 - 100 * th, Math.sin(Math.PI * th) * 22));
   inkP.setAttribute('d', rising(100 - 100 * tk, Math.sin(Math.PI * tk) * 26));
   const tw = outE(Math.max(0, (t - .58) / .42));
   word(120 * (1 - tw), Math.min(1, tw * 1.6), -6 * (1 - tw));
  });
 };
 let leavingNow = false;
 const cover = href => {
  if (leavingNow) return; leavingNow = true;
  try { sessionStorage.setItem('ck-t', nameOf(href)); } catch (e) {}
  lenis && lenis.stop();
  close(nameOf(href)).then(() => { if (window.ckGo && window.ckGo(href)) return; location.href = href; });   // ckGo: the radio stage (shell.js) takes the navigation
 };
 // open the door on the new page: word flies up and out, the panel lifts with a sagging edge, the page rises
 const reveal = () => {
  ov.className = 'ckt on';
  shut(FULL);
  if (RM) { doc.classList.remove('ck-in'); ov.className = 'ckt'; return Promise.resolve(); }
  word(0, 1, 0);
  doc.classList.add('ck-rise');
  requestAnimationFrame(() => doc.classList.remove('ck-in'));
  return run(1150 * DUR(), t => {
   const tw = Math.min(1, t / .45); word(-130 * ease(tw), 1 - tw, 5 * tw);
   const tk = ease(Math.max(0, (t - .12) / .88)), th = ease(Math.max(0, (t - .2) / .8));
   inkP.setAttribute('d', leaving(100 - 100 * tk, Math.sin(Math.PI * tk) * 24));
   heatP.setAttribute('d', leaving(100 - 100 * th, Math.sin(Math.PI * th) * 20));
  }).then(() => { ov.className = 'ckt'; doc.classList.remove('ck-rise'); });
 };
 // phones: no black door over the finished counter - the red counter screen itself goes up with the same hot edge, so the hero is there sooner
 const lift = el => {
  label(''); word(0, 0, 0); shut(''); ov.className = 'ckt on';
  doc.classList.add('ck-rise');
  return run(760, t => {
   const k = ease(t), y = 100 - 100 * k;
   el.style.transform = `translate3d(0,${(-100 * k).toFixed(2)}%,0)`;
   heatP.setAttribute('d', `M0 ${(y - .4).toFixed(2)}H100V${y.toFixed(2)}Q50 ${(y + Math.sin(Math.PI * k) * 26).toFixed(2)} 0 ${y.toFixed(2)}Z`);
  }).then(() => { ov.className = 'ckt'; doc.classList.remove('ck-rise'); });
 };
 const arrived = doc.classList.contains('ck-in');
 if (arrived) {
  try { tagB.textContent = sessionStorage.getItem('ck-t') || ''; sessionStorage.removeItem('ck-t'); } catch (e) {}
  shut(FULL); ov.className = 'ckt on';
  doc.classList.add('ck-ready');   // the real door is up: drop the first-paint cover
 }
 window.ckResetDoor = () => { leavingNow = false; ov.className = 'ckt'; doc.classList.remove('ck-in', 'ck-rise'); lenis && lenis.start(); };
 // back/forward cache: never come back to a closed door
 addEventListener('pageshow', e => { if (e.persisted) { leavingNow = false; ov.className = 'ckt'; doc.classList.remove('ck-in', 'ck-rise'); lenis && lenis.start(); } });

 document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download') || a.closest('[data-no-ck]')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !/^\/(ru\/?)?([\w-]+(\.html)?)?$/.test(url.pathname)) return;
  if (url.pathname === location.pathname) return;           // same page: hashes are handled by the page
  e.preventDefault(); cover(url.href);
 });

 /* ---------- Lenis ---------- */
 let lenis = null;
 if (!RM && window.Lenis) {
  lenis = new window.Lenis({lerp:.085, wheelMultiplier:.95, smoothWheel:true, anchors:true});
  $$('.drawer,.menu,.radio-card,[role=dialog]').forEach(el => el.setAttribute('data-lenis-prevent', ''));   // only windows that scroll by themselves; .sheet is the ink page under an article
  const sync = () => { (document.body.classList.contains('lock') || leavingNow) ? lenis.stop() : lenis.start(); };
  new MutationObserver(sync).observe(document.body, {attributes:true, attributeFilter:['class']}); sync();
 }

 /* ---------- small living layers ---------- */
 const bar = document.createElement('div'); bar.className = 'ckp'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
 if (!RM && !matchMedia('(max-width:999px)').matches && !(navigator.connection && navigator.connection.saveData)) { const g = document.createElement('div'); g.className = 'ckg';
  // grain is a tiny alpha-noise tile drawn once; no blend modes, so the GPU only slides one layer
  const cv = document.createElement('canvas'); cv.width = cv.height = 160; const cx = cv.getContext('2d'), im = cx.createImageData(160, 160);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() * 26; }
  cx.putImageData(im, 0, 0); g.style.backgroundImage = `url(${cv.toDataURL()})`; g.setAttribute('aria-hidden', 'true'); document.body.append(g); }
 let cur = null;
 if (FINE && !document.getElementById('cur')) { cur = document.createElement('div'); cur.className = 'ckc'; cur.setAttribute('aria-hidden', 'true'); cur.innerHTML = '<i></i>'; document.body.append(cur); }

 const MQP = matchMedia('(max-width:999px)');
 MQP.addEventListener('change', () => pars.forEach(p => { p.y = 0; p.el.style.translate = ''; }));
 const skews = $$('[data-skew]'), pars = $$('[data-speed]').map(el => ({el, s:+el.dataset.speed, y:0}));
 const mags = FINE && !RM ? $$('[data-magnet]').map(el => ({el, x:0, y:0, tx:0, ty:0})) : [];
 const P = {cx:-99, cy:-99, kx:-99, ky:-99};
 let sk = 0, skT = 0, lastY = scrollY, lastSp = -1, lastSk = 99, parY = -1, parH = -1;

 /* the dot hides when the pointer leaves this document (another window, a cross-origin player, the stage frame)
    and snaps back on the next move, so it can never sit frozen far from the real pointer */
 let curOff = true, curT = 0;
 const curHide = () => { curOff = true; if (cur) cur.style.opacity = '0'; };
 const curAt = e => { P.cx = e.clientX; P.cy = e.clientY; if (curOff) { curOff = false; P.kx = P.cx; P.ky = P.cy; if (cur) cur.style.opacity = ''; } };
 if (FINE) { addEventListener('wheel', curAt, {passive:true}); addEventListener('pointerdown', curAt, {passive:true});
  document.addEventListener('pointerout', e => { if (!e.relatedTarget || e.relatedTarget.tagName === 'IFRAME') curHide(); }, {passive:true});
  addEventListener('blur', curHide); document.addEventListener('visibilitychange', () => document.hidden && curHide()); }
 if (FINE) addEventListener('pointermove', e => {
  curAt(e);
  if (cur) cur.classList.toggle('big', !!e.target.closest('a,button,[role=button],label'));
  mags.forEach(m => { const r = m.el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
   const near = Math.abs(dx) < r.width * .75 && Math.abs(dy) < r.height * 1.1; m.tx = near ? Math.max(-8, Math.min(8, dx * .1)) : 0; m.ty = near ? Math.max(-6, Math.min(6, dy * .14)) : 0; });
 }, {passive:true});

 const loop = t => {
  lenis && lenis.raf(t);
  const y = lenis ? lenis.scroll : scrollY, vh = innerHeight;
  // progress
  const max = Math.max(1, document.documentElement.scrollHeight - vh), sp = clamp(y / max, 0, 1);
  if (Math.abs(sp - lastSp) > .0005) { bar.style.setProperty('--sp', sp.toFixed(4)); lastSp = sp; }
  // velocity skew, eased so it settles softly
  if (skews.length && !RM) {
   const v = lenis ? lenis.velocity : y - lastY;
   skT = clamp(v * .14, -4.5, 4.5); sk += (skT - sk) * .12;
   if (Math.abs(sk - lastSk) > .01) { doc.style.setProperty('--sk', sk.toFixed(3)); lastSk = sk; }
  }
  lastY = y;
  // parallax: offset from the centre of the screen, scaled by data-speed (layout position, not the moved one)
  // parallax is a desktop luxury: on phones the stickers sit in a row and must stay put
  // parallax only does work when something moved (scroll or resize), not every idle frame
  if (!RM && !MQP.matches && pars.length && (y !== parY || vh !== parH)) { parY = y; parH = vh; pars.forEach(p => { const r = p.el.getBoundingClientRect(), c = r.top - p.y + r.height / 2 - vh / 2;
   if (r.bottom < -vh || r.top > vh * 2) return;
   // rest position = where the designer put it: offsets count from the first screen (or from the screen edge for things below the fold)
   if (p.c0 == null) p.c0 = c + y; const ref = Math.max(-vh / 2, Math.min(vh / 2, p.c0)); const ny = -(c - ref) * p.s; if (Math.abs(ny - p.y) > .2) { p.y = ny; p.el.style.translate = `0 ${ny.toFixed(1)}px`; } }); }
  // magnets
  mags.forEach(m => { m.x += (m.tx - m.x) * .16; m.y += (m.ty - m.y) * .16; m.el.style.translate = `${m.x.toFixed(1)}px ${m.y.toFixed(1)}px`; });
  // cursor
  // time-based easing: the same feel at 30, 60 or 144 fps, and a slow frame can't leave the dot behind
  if (cur && !curOff) { const dt = Math.min(100, t - (curT || t)), k = 1 - Math.pow(.7, dt / 16.7 || 1); P.kx += (P.cx - P.kx) * k; P.ky += (P.cy - P.ky) * k; cur.style.transform = `translate3d(${P.kx.toFixed(1)}px,${P.ky.toFixed(1)}px,0)`; }
  curT = t;
  requestAnimationFrame(loop);
 };
 requestAnimationFrame(loop);


 /* ---------- MOBILE: dock + menu + tap feedback ---------- */
 const MQ = matchMedia('(max-width:999px)');
 const L = {menu:['Menu','Меню'], go:['Let’s Work','Заказать'], home:['Home','Главная'], work:['Work','Работы'], about:['About','Обо мне'], prices:['Prices','Цены'], labels:['For labels','Лейблам'], blog:['Blog','Блог'], contacts:['Contacts','Контакты'], radio:['Radio','Радио']};
 const T = k => L[k][ru() ? 1 : 0];
 const here = pageOf(location.pathname);
 const pageRadio = document.querySelector('[data-radio]');
 const dock = document.createElement('div');
 dock.className = 'ckd'; dock.setAttribute('role', 'toolbar'); dock.setAttribute('aria-label', 'Quick actions');
 const pageLang = document.querySelector('.nav .b-lang');
 dock.innerHTML = (pageRadio ? `<button class="r" type="button" aria-pressed="false"><svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 1.5c.4 2.6-1 4-2.3 5.4C6.4 8.4 5 9.9 5 12.4a5 5 0 0 0 10 0c0-1.9-.9-3.2-1.9-4.3.1 1.3-.4 2.4-1.4 2.9.4-2.3-.4-4.6-1.7-6.3-.3-1.1 0-2.2 0-3.2Z"/></svg><span>${T('radio')}</span></button>` : '')
  + `<a class="g" href="${at('/')}#brief">${T('go')} </a>`
  + (pageLang ? `<button class="l" type="button" aria-label="Language"><span class="a">EN</span><span class="b">RU</span></button>` : '');
 /* the menu button lives in the header now (white, top-right); the language switch moved down into the dock */
 const mHead = document.createElement('button'); mHead.className = 'm ckm-b'; mHead.type = 'button'; mHead.setAttribute('aria-expanded', 'false'); mHead.setAttribute('aria-controls', 'ckm'); mHead.setAttribute('aria-label', T('menu')); mHead.innerHTML = '<i></i>';
 (document.querySelector('.nav .nav-r') || document.querySelector('.nav') || document.body).append(mHead);
 const menu = document.createElement('div');
 menu.className = 'ckm'; menu.id = 'ckm'; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', T('menu'));
 /* phone menu: the three pages that sell are gig tickets with a tear-off stub, the rest are plain words; the ticket of the page you are on is already torn */
 const ARROW = '<svg viewBox="0 0 24 24"><path d="M3.5 12H19M12.5 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 // a used ticket is stamped with the dead cookie from the logo
 const COOKIE = '<svg class="ck" viewBox="0 0 48 48"><path fill="currentColor" d="M27.5 2.3a6.2 6.2 0 0 0 8 6.9 6.3 6.3 0 0 0 7.3 6.3 5 5 0 0 0 3 4.3A22 22 0 1 1 27.5 2.3z"/><path d="M12.5 21.5l7 7m0-7l-7 7M27 21.5l7 7m0-7l-7 7" fill="none" stroke="var(--c)" stroke-width="4" stroke-linecap="round"/></svg>';
 const item = (href, k, i, n, ticket) => `<a href="${href}" data-k="${k}" style="--i:${i}"${here === n ? ' aria-current="page"' : ''}><span class="t"><b>${T(k)}</b></span>${ticket ? `<span class="st" aria-hidden="true">${here === n ? COOKIE : ARROW}</span>` : ''}</a>`;
 const rows = list => list.map(([h, k, n, i, ticket]) => item(at(h), k, i, n, ticket)).join('');
 // the logo is the way home; what sells goes large, the rest sits in one smaller row
 menu.innerHTML = `<a class="ckm-l" href="${at('/')}" aria-label="cookiekiller™ - ${T('home')}"${here === 'index' ? ' aria-current="page"' : ''}><img src="/img/logo.svg" alt="" width="177" height="52"></a>
  <nav><div class="big">${rows([['/work', 'work', 'work', 0, true], ['/prices', 'prices', 'prices', 1, true], ['/labels', 'labels', 'labels', 2, true]])}</div><div class="sml">${rows([['/about', 'about', 'about', 3], ['/blog', 'blog', 'blog', 4], ['/contact', 'contacts', 'contact', 5]])}</div></nav>
  <div class="foot"><div class="soc"><a href="https://t.me/cookiekiller_design" target="_blank" rel="noopener">Telegram</a><a href="https://instagram.com/cookiekiller.design" target="_blank" rel="noopener">Instagram</a></div>
  <div class="lg"><a href="${at('/')}#privacy">${ru() ? 'Конфиденциальность' : 'Privacy'}</a><a href="${at('/')}#cookies">Cookies</a><a href="${at('/')}#terms">${ru() ? 'Условия' : 'Terms'}</a></div></div>`;
 document.body.append(menu, dock);
 doc.classList.add('ck-dock');
 const mBtn = mHead, rBtn = dock.querySelector('.r'), gBtn = dock.querySelector('.g'), lBtn = dock.querySelector('.l');
 if (lBtn) { const sync = () => lBtn.dataset.on = ru() ? 'ru' : 'en'; sync(); lBtn.addEventListener('click', () => pageLang.click()); new MutationObserver(sync).observe(doc, {attributes: true, attributeFilter: ['lang']}); }
 let menuOn = false;
 const setMenu = on => {
  menuOn = on; const r = mBtn.getBoundingClientRect();
  // the circle starts at the button: move the closed circle there first, without animating the move
  if (on) menu.style.transition = 'none';
  menu.style.setProperty('--ox', `${r.left + r.width / 2}px`); menu.style.setProperty('--oy', `${r.top + r.height / 2}px`);
  if (on) { void menu.offsetWidth; getComputedStyle(menu).clipPath; menu.style.transition = ''; }
  menu.classList.toggle('open', on); mBtn.setAttribute('aria-expanded', on);
  /* the header can sit in another stacking context, so the menu carries its own close icon right over the header one */
  let mx = menu.querySelector('.ckm-x');
  if (!mx) { mx = document.createElement('button'); mx.type = 'button'; mx.className = 'ckm-x'; mx.setAttribute('aria-label', ru() ? 'Закрыть меню' : 'Close menu'); mx.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'; mx.addEventListener('click', () => { setMenu(false); mBtn.focus(); }); menu.append(mx); }
  Object.assign(mx.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px'});
  document.body.classList.toggle('lock', on || !!document.querySelector('.sheet.open,.drawer.open'));
  // keyboard users land on the first link; on touch the panel itself takes focus, so no focus ring paints over "Home"
  if (on) setTimeout(() => { if (matchMedia('(hover:hover) and (pointer:fine)').matches) menu.querySelector('a').focus({preventScroll:true}); else { menu.tabIndex = -1; menu.focus({preventScroll:true, focusVisible:false}); } }, 300);
 };
 mBtn.addEventListener('click', () => setMenu(!menuOn));
 menu.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return;
  if (!a.querySelector('.st') || a.hasAttribute('aria-current') || RM) return setMenu(false);
  a.classList.add('torn'); setTimeout(() => { setMenu(false); setTimeout(() => a.classList.remove('torn'), 800); }, 320); });
 addEventListener('keydown', e => { if (e.key === 'Escape' && menuOn) { setMenu(false); mBtn.focus(); } });
 // same-page hashes (e.g. #oven on About) scroll smoothly instead of reloading
 menu.addEventListener('click', e => { const a = e.target.closest('a[href*="#"]'); if (!a) return; const u = new URL(a.href, location.href);
  if (u.pathname === location.pathname && u.hash) { const t = document.querySelector(u.hash); if (t) { e.preventDefault(); setTimeout(() => lenis ? lenis.scrollTo(t, {offset:-20}) : t.scrollIntoView({behavior:'smooth'}), 350); } } });
 if (rBtn) {
  rBtn.addEventListener('click', () => pageRadio.click());
  new MutationObserver(() => rBtn.setAttribute('aria-pressed', pageRadio.getAttribute('aria-pressed'))).observe(pageRadio, {attributes:true, attributeFilter:['aria-pressed']});
 }
 const pageBrief = document.querySelector('[data-brief]');
 gBtn.addEventListener('click', e => { if (pageBrief) { e.preventDefault(); e.stopPropagation(); pageBrief.click(); } });
 // the dock slides in once the page has settled; it tucks in a little while you scroll down
 const showDock = () => dock.classList.add('on');
 if (document.getElementById('ld') && !arrived) { const ld = document.getElementById('ld'); new MutationObserver((_, o) => { if (ld.classList.contains('gone')) { o.disconnect(); setTimeout(showDock, 1150); } }).observe(ld, {attributes:true}); }
 else setTimeout(showDock, arrived ? 1100 : 500);
 // drawers and sheets of the page own the screen: the dock steps out of their way
 new MutationObserver(() => dock.classList.toggle('hid', document.body.classList.contains('lock') && !menuOn)).observe(document.body, {attributes:true, attributeFilter:['class']});
 // top bar: away while scrolling down past the first screen, back when scrolling up
 const topNav = document.getElementById('nav');
 if (topNav && document.documentElement.scrollHeight > innerHeight * 1.5) { let ny = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - ny) < 6) return; const away = y > ny && y > 160; topNav.classList.toggle('ck-away', away); document.documentElement.classList.toggle('ck-nav-away', away); ny = y; }, {passive:true}); }
 let dockY = scrollY;
 addEventListener('scroll', () => { const y = scrollY; dock.classList.toggle('tuck', y > dockY + 2 && y > 200); dockY = y; }, {passive:true});
 // labels follow the language switch
 new MutationObserver(() => {
  mBtn.setAttribute('aria-label', T('menu')); gBtn.textContent = T('go') + ' '; if (rBtn) rBtn.querySelector('span').textContent = T('radio');
  menu.querySelectorAll('nav a').forEach(a => { a.querySelector('b').textContent = T(a.dataset.k); });
 }).observe(doc, {attributes:true, attributeFilter:['lang']});
 // tap feedback: a quick squish and a tick of haptics where the phone supports it
 if (!RM) {
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; const t = e.target.closest('a,button,label,.tk,.step'); if (!t) return;
   t.classList.add('ck-tap', 'ck-press'); navigator.vibrate && t.matches('a,button') && navigator.vibrate(6); }, {passive:true});
  const up = () => document.querySelectorAll('.ck-press').forEach(t => { t.classList.remove('ck-press'); setTimeout(() => t.classList.remove('ck-tap'), 500); });
  addEventListener('pointerup', up, {passive:true}); addEventListener('pointercancel', up, {passive:true});
 }

 window.CK = {lenis, cover, close, slam, reveal, lift, lang, arrived};
 // pages without their own loader lift the curtain straight away
 if (arrived && !document.getElementById('ld')) reveal();
})();

/* Nav links: letters that roll (hover: green, press: orange) and the spotlight over the current page.
   The real text lives in a visually-hidden span that keeps data-i, so the page's EN/RU switch keeps working;
   the letters are rebuilt from it whenever it changes. */
(() => {
 const still = matchMedia('(prefers-reduced-motion: reduce)').matches, links = [...document.querySelectorAll('.nav-l a')], bar = links[0] && links[0].closest('.nav');
 if (!bar) return;
 const build = (a, src) => {
  const t = src.textContent.trim(), old = a.querySelector('.rl');
  const rl = document.createElement('span'); rl.className = 'rl'; rl.setAttribute('aria-hidden', 'true');
  rl.innerHTML = [...t].map((c, i) => c === ' ' ? '<i class="sp"> </i>' : `<i style="--i:${i}"><b>${c}</b><b>${c}</b><b>${c}</b></i>`).join('');
  old ? old.replaceWith(rl) : a.append(rl);
 };

 const spot = document.createElement('div'); spot.className = 'nav-spot'; spot.setAttribute('aria-hidden', 'true');
 spot.innerHTML = '<i><span class="beam"></span><span class="lamp"></span></i>'; bar.prepend(spot);
 const rig = spot.firstChild, beam = rig.firstChild, home = links.find(a => a.getAttribute('aria-current') === 'page');
 let at = null, x = 0;   // the lit link and where the lamp hangs, in the bar's own pixels
 const strike = () => { spot.classList.add('on'); if (!still) { spot.classList.remove('strike'); void spot.offsetWidth; spot.classList.add('strike'); } };
 const aim = a => {
  if (!a.offsetWidth) return;   // the bar shows no links on phones
  x = a.offsetLeft + a.offsetWidth / 2;
  rig.style.setProperty('--x', x + 'px');
  beam.style.setProperty('--a', (Math.atan((a.offsetWidth / 2 + 16) / (bar.offsetHeight + 16)) * 180 / Math.PI).toFixed(1) + 'deg');   // wide enough to cover the word
 };
 const light = a => {
  const from = x, lit = at; at = a; aim(a);
  if (!lit) return strike();
  if (still || from === x) return;
  spot.classList.remove('strike');
  const d = Math.sign(x - from), ms = 460;   // the beam trails behind the lamp, swings past and settles
  rig.animate([{transform: `translate3d(${from}px,0,0)`}, {transform: `translate3d(${x}px,0,0)`}], {duration: ms, easing: 'cubic-bezier(.55,0,.1,1)'});
  beam.animate([{rotate: '0deg'}, {rotate: d * 20 + 'deg', offset: .3}, {rotate: d * -8 + 'deg', offset: .68}, {rotate: '0deg'}], {duration: ms * 1.5, easing: 'ease-in-out'});
 };

 let cool;
 const reset = () => { clearTimeout(cool); links.forEach(a => a.classList.remove('hot')); if (home) { if (at !== home) light(home); } else { at = null; spot.classList.remove('on', 'strike'); } };
 links.forEach(a => {
  if (a.dataset.split) return; a.dataset.split = 1;
  const src = document.createElement('span'); src.className = 'rl-t';
  src.textContent = a.textContent.trim();
  if (a.dataset.i) { src.dataset.i = a.dataset.i; a.removeAttribute('data-i'); }
  a.textContent = ''; a.append(src); build(a, src);
  new MutationObserver(() => build(a, src)).observe(src, {childList: true, characterData: true, subtree: true});
  a.addEventListener('click', e => {
   if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // a new tab: this page keeps its light
   links.forEach(l => l.classList.toggle('hot', l === a)); light(a);
   clearTimeout(cool); cool = setTimeout(reset, 2500);   // the page did not change: back to where we are
  });
 });
 addEventListener('pageshow', e => { if (e.persisted) reset(); });
 new ResizeObserver(() => { if (at) aim(at); }).observe(bar.querySelector('.nav-l'));   // other language, late font, another window size
 if (home) light(home);
})();

/* Cursed Radio pill: EQ bars + a label that tunes to "666 FM" on hover; live state is driven by aria-pressed. */
document.querySelectorAll('.b-radio').forEach(b => {
 if (b.dataset.fx) return; b.dataset.fx = 1;
 const sp = b.querySelector('span'); if (!sp) return;
 const t = sp.textContent.trim(); b.setAttribute('aria-label', t);
 sp.className = 'rd-l'; sp.setAttribute('aria-hidden', 'true');
 sp.innerHTML = `<span class="rd-a">${t}</span><span class="rd-b">666 FM · ON AIR</span>`;
 const eq = document.createElement('i'); eq.className = 'rd-eq'; eq.setAttribute('aria-hidden', 'true');
 eq.innerHTML = '<b></b><b></b><b></b><b></b>'; b.append(eq);
});

/* Header utilities: language + radio share one capsule next to the CTA (navigation · settings · action). */
document.querySelectorAll('.nav').forEach(n => {
 const l = n.querySelector('.b-lang'), r = n.querySelector('.b-radio');
 if (!l || !r || n.querySelector('.b-util')) return;
 const u = document.createElement('div'); u.className = 'b-util';
 l.before(u); u.append(l, r); r.title = r.getAttribute('aria-label') || 'Cursed Radio';
});

/* Language switch: visible copy "re-tunes" - letters scramble through Latin/Cyrillic/glyphs and lock in left to right,
   the RU/EN button flips. Triggered by <html lang> changing, so it works with every page's own i18n code. */
(() => {
 if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const GU = 'ABCDEFGHJKLMNPRSTUVXYZАБВГДЖЗИЛПФЦЧШЭЮЯ0123456789#%&*', GLo = 'abcdeghknoprstuvxyzабвгджзиклнопрстуфцчшэюя';   // keep each letter's case so lines don't jump in width
 const html = document.documentElement; let prev = html.lang, busy = [];
 const leaves = () => {
  const out = [];
  document.querySelectorAll('[data-i]').forEach(el => {
   const r = el.getBoundingClientRect();
   if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
   // running text re-wraps while letters scramble and pushes everything below it (layout shift): it fades in instead
   if (el.textContent.length > 48 && window.CKDevice && CKDevice.narrow) { el.animate([{opacity: 0}, {opacity: 1}], {duration: 450, easing: 'ease-out'}); return; }
   (el.children.length ? el.querySelectorAll('*') : [el]).forEach(n => {
    if (!n.children.length && n.textContent.trim() && n.textContent.length < 140 && !n.closest('svg')) out.push(n);
   });
  });
  return out;
 };
 const run = () => {
  busy.forEach(cancelAnimationFrame); busy = [];
  document.querySelectorAll('.b-lang').forEach(b => { b.classList.remove('lang-flip'); void b.offsetWidth; b.classList.add('lang-flip'); });
  leaves().forEach((n, k) => {
   const fin = n.textContent, len = fin.length, t0 = performance.now() + k * 18, dur = 380 + Math.min(len, 40) * 12;
   const step = now => {
    const p = Math.max(0, (now - t0) / dur);
    if (p >= 1) { n.textContent = fin; return; }
    const lock = Math.floor(p * len); let s = '';
    for (let i = 0; i < len; i++) { const c = fin[i]; const set = c.toLowerCase() === c && c.toUpperCase() !== c ? GLo : GU; s += i < lock || /\s|[.,!?-–-]/.test(c) ? c : set[(Math.random() * set.length) | 0]; }
    n.textContent = s; busy.push(requestAnimationFrame(step));
   };
   busy.push(requestAnimationFrame(step));
  });
  html.classList.remove('lang-swap'); void html.offsetWidth; html.classList.add('lang-swap');
 };
 // the page sets its saved language while loading: that is not a switch, so nothing scrambles (no layout shift on arrival)
 const t0 = performance.now();
 new MutationObserver(() => { if (html.lang !== prev) { prev = html.lang; if (performance.now() - t0 > 1500) run(); } }).observe(html, {attributes: true, attributeFilter: ['lang']});
})();


/* Language button: shows both languages, the current one lit ("EN / RU"), instead of only the one it switches to.
   Pages still own the click and the aria-label; this only redraws the face whenever <html lang> or the button changes. */
(() => {
 const draw = () => document.querySelectorAll('.b-lang').forEach(b => {
  const ru = (document.documentElement.lang || '').startsWith('ru');
  const want = `<span class="lg${ru ? '' : ' on'}">EN</span><i aria-hidden="true">/</i><span class="lg${ru ? ' on' : ''}">RU</span>`;
  if (b.innerHTML !== want) b.innerHTML = want;
 });
 const mo = new MutationObserver(draw);
 document.querySelectorAll('.b-lang').forEach(b => mo.observe(b, {childList: true}));
 new MutationObserver(draw).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
 draw(); addEventListener('DOMContentLoaded', draw); setTimeout(draw, 0);
})();


/* Warm the portfolio: on any other page, once idle, fetch the Work page and the first thumbnails of its menu so the jump to Work is instant. */
(() => {
 if (pageOf(location.pathname) === 'work' || navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''))) return;
 const go = () => {
  const l = document.createElement('link'); l.rel = 'prefetch'; l.href = document.documentElement.lang === 'ru' ? '/ru/work' : '/work'; document.head.append(l);
  let ws = []; try { ws = JSON.parse(localStorage.getItem('ck-works') || '[]') || []; } catch (e) {}   // the live menu remembered from the last visit to Work
  ws.slice(0, 6).forEach((w, i) => w.srcS && setTimeout(() => { const im = new Image(); im.decoding = 'async'; im.src = w.srcS; }, i * 60));
 };
 'requestIdleCallback' in window ? requestIdleCallback(go, {timeout: 4000}) : setTimeout(go, 2500);
})();
/* every page's oven footer reveals its buttons via .in - set it here once, so no page can forget (About sets it too) */
(() => { const o = document.getElementById('oven'); if (!o) return;
 if (!('IntersectionObserver' in window)) { o.classList.add('in'); return; }
 const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.classList.add('in'); io.disconnect(); } }, {threshold: .15}); io.observe(o); })();

/* slanted titles: every word leans on its own baseline, so all lines of a wrapped title keep one left edge.
   CKlean(html) for templates; [data-lean] for elements whose text the page sets itself (language switch included). */
window.CKlean = h => String(h).split(/(<[^>]+>)/).map(x => x[0] === '<' ? x : x.replace(/\S+/g, w => `<span class="sk">${w}</span>`)).join('');
document.querySelectorAll('[data-lean]').forEach(el => {
 const split = () => { if (el.textContent.trim() && !el.querySelector('.sk')) el.innerHTML = window.CKlean(el.innerHTML); };
 split(); new MutationObserver(split).observe(el, {childList: true});
});
