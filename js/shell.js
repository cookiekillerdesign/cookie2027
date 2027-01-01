/* =====================================================================
   cookiekiller™ - shell: brief, legal sheet, Cursed Radio, toasts.
   Load on every page after js/fx.js. Builds its own markup, follows <html lang>,
   opens from [data-brief], [data-legal], [data-radio], any link to #brief/#privacy/#cookies/#terms
   (on any page of the site) and from the URL hash.  window.Shell = {openBrief, openLegal, setRadio, toast, closeAll}
   ===================================================================== */
'use strict';
(() => {
 const doc = document.documentElement, body = document.body;
 const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
 // on touch screens focus goes to the dialog itself, so no focus ring flashes around a button nobody pressed
 const TOUCH = matchMedia('(hover:none)').matches;
 const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
 const ru = () => (doc.lang || '').startsWith('ru');
 const MAIL = 'cookiekiller.design@gmail.com', TG = 'https://t.me/cookiekiller_design';

 /* ---------- words ---------- */
 const W = {
  en:{h:'Start a <em>project</em>', lead:'Five minutes. I answer with scope, date and price, usually within a day, 48 hours at most. 50% up front, 50% when you approve. All files and rights are yours.', who:'Who is it for?', what:'What do you need?', whatS:'pick any', when:'When is the release or show?', date:'Exact date, if there is one', bud:'Budget', music:'Link to the music, Instagram or website', src:'Where did you find me?', opt:'optional',
   about:'Band name, genre, references you like and hate', name:'Your name', contact:'Email or Telegram', send:'Send the brief', tg:'Telegram',
   needWhat:'Pick at least one thing you need.', needName:'How should I call you?', needContact:'I need an email or a Telegram handle to answer.', badMail:'This email doesn’t look right. It should be like name@band.com.', badNick:'A Telegram handle is @ and 4 to 32 letters, digits or _.', badOdd:'I need an email like name@band.com or a Telegram handle like @band.', askNick:'Is it your Telegram? Then with the @.', askTypo:'Looks like a typo in the email.', noMail:'This address can’t receive mail: check the part after the @.', fix:'Use', baked:'BAKED.', done:'Your mail app opened with the brief. Press send there - and it’s in the oven. Rather chat?', inTg:'Telegram is open, your brief is already in the message box - press send there.', copied:'The brief is long, so it is copied too: paste it into the chat.',
   tabs:['Privacy', 'Cookies', 'Terms'], radio:'Cursed Radio', onAir:'ON AIR · SPOTIFY', close:'Close', heat:'Heat'},
  ru:{h:'Начать <em>проект</em>', lead:'Пять минут. Отвечу объёмом, сроком и ценой, обычно за сутки, максимум за 48 часов. 50% вперёд, 50% - когда работа подтверждена. Все файлы и права твои.', who:'Для кого?', what:'Что нужно?', whatS:'можно несколько', when:'Когда релиз или концерт?', date:'Точная дата, если есть', bud:'Бюджет', music:'Ссылка на музыку, Instagram или сайт', src:'Откуда узнал обо мне?', opt:'по желанию',
   about:'Название, жанр, референсы: что нравится и что бесит', name:'Как тебя зовут', contact:'Почта или Telegram', send:'Отправить бриф', tg:'Telegram',
   needWhat:'Выбери хотя бы одно, что нужно.', needName:'Как к тебе обращаться?', needContact:'Нужна почта или Telegram, чтобы ответить.', badMail:'С почтой что-то не так. Нужно как name@band.com.', badNick:'Ник в Telegram - это @ и от 4 до 32 латинских букв, цифр или _.', badOdd:'Нужна почта вроде name@band.com или ник в Telegram вроде @band.', askNick:'Это ник в Telegram? Тогда с @.', askTypo:'Похоже на опечатку в почте.', noMail:'На этот адрес письма не дойдут: проверь то, что после @.', fix:'Исправить на', baked:'ИСПЕЧЕНО.', done:'Открылась почта с брифом. Нажми «отправить» - и он в печи. Удобнее в чате?', inTg:'Telegram открыт, бриф уже в поле сообщения - нажми там «отправить».', copied:'Бриф длинный, поэтому он ещё и скопирован: вставь его в чат.',
   tabs:['Конфиденциальность', 'Cookies', 'Условия'], radio:'Cursed Radio', onAir:'В ЭФИРЕ · SPOTIFY', close:'Закрыть', heat:'Жар'},
 };
 const t = k => W[ru() ? 'ru' : 'en'][k];
 /* [value stored with the lead, EN, RU]; the values are plain words, so the inbox reads without a legend */
 const OPTS = {
  who:[['artists', 'Artist / band', 'Артист / группа'], ['labels', 'Label / manager', 'Лейбл / менеджер'], ['brands', 'Brand / product', 'Бренд / продукт'], ['other', 'Something else', 'Другое']],
  what:[['logo', 'Band logo', 'Логотип'], ['cover', 'Cover art', 'Обложка'], ['canvas', 'Spotify Canvas', 'Spotify Canvas'], ['release', 'Release kit', 'Релиз целиком'], ['merch', 'Merch', 'Мерч'], ['poster', 'Gig poster', 'Афиша'], ['identity', 'Identity', 'Айдентика'], ['site', 'Website', 'Сайт'], ['product', 'App / product', 'Приложение / продукт'], ['unsure', 'Not sure yet', 'Пока не знаю']],
  when:[['2 weeks', 'Within 2 weeks', 'В течение 2 недель'], ['1 month', 'Within a month', 'В течение месяца'], ['2-3 months', 'In 2-3 months', 'Через 2-3 месяца'], ['no date', 'No date yet', 'Даты пока нет']],
  budget:[['90-200', '€90-200', '90-200 €'], ['200-500', '€200-500', '200-500 €'], ['500-1500', '€500-1,500', '500-1 500 €'], ['1500-4000', '€1,500-4,000', '1 500-4 000 €'], ['4000+', '€4,000+', '4 000 €+'], ['not sure', 'Help me decide', 'Помоги решить']],
  src:[['google', 'Google', 'Google / Яндекс'], ['blog', 'Your blog', 'Блог'], ['instagram', 'Instagram', 'Instagram'], ['behance', 'Behance', 'Behance'], ['friend', 'A friend', 'Посоветовали'], ['message', 'You wrote to me', 'Ты мне написал'], ['other', 'Elsewhere', 'Другое']],
 };
 const TG_SVG = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M228.88,26.19a9,9,0,0,0-9.16-1.57L17.06,103.93a14.22,14.22,0,0,0,2.43,27.21L72,141.45V200a15.92,15.92,0,0,0,10,14.83,15.91,15.91,0,0,0,17.51-3.73l25.32-26.26L165,220a15.88,15.88,0,0,0,10.51,4,16.3,16.3,0,0,0,5-.79,15.85,15.85,0,0,0,10.67-11.63L231.77,35A9,9,0,0,0,228.88,26.19ZM175.53,208,92.85,135.5l119-85.29Z"/></svg>';

 /* ---------- markup ---------- */
 const scrim = document.createElement('div'); scrim.className = 'sh-scrim';
 const brief = document.createElement('aside'); brief.className = 'sh-brief'; brief.id = 'brief';
 brief.setAttribute('role', 'dialog'); brief.tabIndex = -1; brief.setAttribute('aria-modal', 'true'); brief.setAttribute('aria-labelledby', 'sh-bh'); brief.setAttribute('data-lenis-prevent', '');
 const legal = document.createElement('div'); legal.className = 'sh-legal'; legal.id = 'legal';
 legal.setAttribute('role', 'dialog'); legal.tabIndex = -1; legal.setAttribute('aria-modal', 'true'); legal.setAttribute('aria-label', 'Legal'); legal.setAttribute('data-lenis-prevent', '');
 const radio = document.createElement('div'); radio.className = 'sh-radio'; radio.setAttribute('aria-hidden', 'true');
 const toastEl = document.createElement('div'); toastEl.className = 'sh-toast'; toastEl.setAttribute('role', 'status');
 body.append(scrim, brief, legal, radio, toastEl);

 /* the brief draft lives in localStorage until it is sent: a closed sheet, a reload or a lost tab never costs the typing */
 const draft = {
  key: 'ck-brief-draft',
  load() { try { const d = JSON.parse(localStorage.getItem(this.key) || '{}'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } },
  save(form) { try { const d = {}; for (const [k, v] of new FormData(form)) { const x = String(v).slice(0, 4000); if (OPTS[k]) (d[k] = d[k] || []).push(x); else d[k] = x; }
   localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) {} },
  clear() { try { localStorage.removeItem(this.key); } catch (e) {} }
 };
 const buildBrief = () => {
  const keep = {}; $$('input', brief).forEach(i => { if (i.type === 'checkbox' || i.type === 'radio') { if (i.checked) (keep[i.name] = keep[i.name] || []).push(i.value); } else keep[i.name] = i.value; });
  const ta = $('textarea', brief); if (ta) keep.about = ta.value;
  if (!Object.values(keep).some(v => v && v.length)) Object.assign(keep, draft.load());   // first build of this visit: bring back what was typed last time
  const q = (name, n, label, multi, sub, extra) => `<fieldset class="sh-q" style="--d:${n + 3}"><legend>${label}${sub ? ` <small>${sub}</small>` : ''}</legend><div class="sh-ch">${
   OPTS[name].map(o => `<label><input type="${multi ? 'checkbox' : 'radio'}" name="${name}" value="${o[0]}"${(keep[name] || []).includes(o[0]) ? ' checked' : ''}><span>${esc(ru() ? o[2] : o[1])}</span></label>`).join('')}</div>${extra || ''}</fieldset>`;
  const R = ru(), num = k => `<b class="sh-n">0${k}</b>`;
  brief.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="o" fill="#F58634" d=""/><path class="k" fill="#110B09" d=""/></svg>
  <button class="sh-x" type="button" data-sh-close aria-label="${t('close')}">✕</button>
  <div class="sh-side" aria-hidden="true">
   <div class="sh-big">${CKlean(t('h'))}</div>
   <p>${t('lead')}</p>
   <div class="sh-tk"><div class="sh-tk-h"><span>cookiekiller™</span><span>${R ? 'ЗАКАЗ' : 'ORDER'} #${String(Date.now()).slice(-4)}</span></div>
    <ul class="sh-tk-l"></ul>
    <div class="sh-heat"><span>${R ? 'ПЕЧЬ' : 'OVEN'}</span><i></i><b>0°</b></div></div>
   <img class="sh-stk" src="img/s-king.webp" alt="" width="360" height="336">
  </div>
  <form class="in sh-form" novalidate>
   <h2 id="sh-bh" class="sh-vh">${t('h').replace(/<[^>]+>/g, '')}</h2>
   ${q('who', 0, num(1) + t('who'))}${q('what', 1, num(2) + t('what'), true, t('whatS'))}${q('when', 2, num(3) + t('when'), false, '', `<label class="sh-f sh-date"><input name="date" type="date" min="${new Date().toISOString().slice(0, 10)}" value="${esc(keep.date || '')}"><span>${t('date')}</span></label>`)}${q('budget', 3, num(4) + t('bud'))}
   <fieldset class="sh-q sh-q-f" style="--d:7"><legend>${num(5)}${R ? 'Подробности' : 'The details'}</legend>
   <label class="sh-f" style="--d:7"><textarea name="about" rows="3" maxlength="3300" enterkeyhint="enter" autocapitalize="sentences">${esc(keep.about || '')}</textarea><span>${t('about')}</span></label>
   <label class="sh-f" style="--d:8"><input name="music" type="text" inputmode="url" autocapitalize="off" spellcheck="false" enterkeyhint="next" maxlength="300" value="${esc(keep.music || '')}"><span>${t('music')}</span></label>
   <label class="sh-f" style="--d:8"><input name="name" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="next" value="${esc(keep.name || '')}"><span>${t('name')}</span></label>
   <label class="sh-f" style="--d:9"><input name="contact" type="text" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="send" maxlength="200" aria-describedby="sh-fe" value="${esc(keep.contact || '')}"><span>${t('contact')}</span></label>
   <p class="sh-fe" id="sh-fe" role="alert" hidden></p>
   <input class="sh-hp" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true"></fieldset>
   ${q('src', 8, t('src'), false, t('opt'))}
   <p class="sh-err" role="alert" style="--d:10"></p>
   <p class="sh-consent" style="--d:11">${ru() ? 'Данные нужны, чтобы ответить тебе и подготовить предложение. Подробности - в <a href="/ru/privacy" data-legal="privacy">политике конфиденциальности</a>. Черновик сохраняется в твоём браузере.' : 'I use your details to answer you and prepare an offer. More in the <a href="/privacy" data-legal="privacy">privacy policy</a>. The draft is kept in your browser.'}</p>
   <div class="sh-send" style="--d:11"><button class="sh-btn go" type="submit"><span>${t('send')} →</span></button></div>
  </form>
  <div class="sh-done" role="status" tabindex="-1"><button class="sh-done-x" type="button" data-sh-close aria-label="${t('close')}">✕</button><div class="sh-done-in">
   <div class="rc-wrap"><div class="rc-slot" aria-hidden="true"></div><div class="rc-clip"><article class="rc">
    <header class="rc-h"><b>cookiekiller™</b><span>${ru() ? 'пекарня дизайна · Кишинёв' : 'design bakery · Chișinău'}</span></header>
    <div class="rc-no"><span>${ru() ? 'заказ' : 'order'}</span><b data-rc="no">#CK-0000</b></div>
    <dl class="rc-dl" data-rc="rows"></dl>
    <ol class="sh-next">${(ru() ? ['Читаю бриф и слушаю музыку', 'Присылаю объём, срок и цену, обычно за сутки', 'Ты говоришь «да», платишь 50%, и я начинаю'] : ['I read the brief and listen to the music', 'You get scope, date and price, usually within a day', 'You say yes, pay 50%, and I start']).map((x, i) => `<li><b>0${i + 1}</b><span>${x}</span></li>`).join('')}</ol>
    <div class="rc-bar" aria-hidden="true"></div><div class="rc-ty">${ru() ? 'спасибо, что выбрал печь, а не скуку' : 'thanks for choosing the oven over boring'}</div>
    <div class="st">${t('baked')}</div>
   </article></div></div>
   <p>${t('done')}</p>
   <div class="sh-send"><a class="sh-btn tg" href="${TG}" target="_blank" rel="noopener"><span>${t('tg')}</span>${TG_SVG}</a><button type="button" class="sh-btn ghost" data-sh-close><span>${ru() ? 'На сайт' : 'Back to site'}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div></div>`;
  heat(); filled();
 };
 const filled = () => $$('.sh-f', brief).forEach(f => f.classList.toggle('filled', !!$('input,textarea', f).value.trim()));
 const heat = () => {
  const f = new FormData($('form', brief)); const n = ['who', 'what', 'when', 'budget'].filter(k => f.getAll(k).length || k === 'when' && f.get('date')).length + ['name', 'contact'].filter(k => String(f.get(k) || '').trim()).length;
  const h = n / 6; $('.sh-heat', brief).style.setProperty('--h', h.toFixed(3)); brief.style.setProperty('--h', h.toFixed(3)); brief.dataset.n = n; $('.sh-heat b', brief).textContent = Math.round(h * 666) + '°';
  const R = ru(), L = (n, v) => { const o = OPTS[n].find(o => o[0] === v); return o ? (R ? o[2] : o[1]) : v; };
  const rows = [[R ? 'Для кого' : 'For', f.getAll('who').map(v => L('who', v))], [R ? 'Блюдо' : 'Dish', f.getAll('what').map(v => L('what', v))], [R ? 'Срок' : 'When', f.get('date') ? [f.get('date')] : f.getAll('when').map(v => L('when', v))], [R ? 'Бюджет' : 'Budget', f.getAll('budget').map(v => L('budget', v))], [R ? 'Кто' : 'Name', [String(f.get('name') || '').trim()].filter(Boolean)]];
  const ul = $('.sh-tk-l', brief);
  if (ul) ul.innerHTML = rows.map(([k, v]) => `<li class="${v.length ? 'on' : ''}"><span>${esc(k)}</span><i></i><b>${v.length ? esc(v.join(', ')) : '-'}</b></li>`).join('');
 };

 /* liquid edge for the brief panel: the left edge pours in, bulging, then settles flat */
 const run = (ms, fn) => new Promise(res => { const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / ms); fn(k); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
 const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
 const edge = (x, b) => `M100 0H${x.toFixed(2)}Q${(x - b).toFixed(2)} 50 ${x.toFixed(2)} 100H100Z`;
 const pour = (open) => {
  const o = $('path.o', brief), k = $('path.k', brief);
  if (RM) { o.setAttribute('d', open ? edge(0, 0) : edge(100, 0)); k.setAttribute('d', open ? edge(0, 0) : edge(100, 0)); return Promise.resolve(); }
  return run(open ? 720 : 560, p => {
   const a = io(Math.min(1, p / .85)), c = io(Math.max(0, (p - .12) / .88));
   const xo = open ? 100 - 100 * a : 100 * c, xk = open ? 100 - 100 * c : 100 * a;
   o.setAttribute('d', edge(xo, Math.sin(Math.PI * (open ? a : c)) * 14));
   k.setAttribute('d', edge(xk, Math.sin(Math.PI * (open ? c : a)) * 16));
  });
 };

 /* ---------- open / close ---------- */
 let lastFocus = null, current = null;
 /* how far a brief got when it was left unsent: the number of the last answered question (0 = none), never the answers. Once per opening. */
 let stepDue = false;
 const step = () => {
  if (!stepDue) return; stepDue = false; const form = $('form', brief); if (!form) return;
  const f = new FormData(form), v = k => f.getAll(k).some(x => String(x).trim());
  const n = [v('who'), v('what'), v('when') || v('date'), v('budget'), ['about', 'music', 'name', 'contact'].some(v)].lastIndexOf(true) + 1;
  window.CKtrack && CKtrack('brief_step', String(n));
 };
 addEventListener('pagehide', step);
 const lockOn = () => body.classList.add('lock');
 const lockOff = () => { if (!$('.ckm.open,.menu.open,.cs.open')) body.classList.remove('lock'); };   // a case sheet underneath keeps the page locked
 const closeMenus = () => { const m = $('.menu.open'); if (m) $('#burger')?.click(); const k = $('.ckm.open'); if (k) $('.ckm-x', k)?.click(); };   // its button moved from the dock to the header: the old selector closed nothing and the brief opened under the menu
 const openBrief = (who, what) => {
  who = {artist: 'artists', label: 'labels', brand: 'brands', product: 'brands'}[who] || who;   // ?type=artist works as well as artists
  if (current === brief) return; closeAll(true); closeMenus();
  lastFocus = document.activeElement; current = brief;
  buildBrief();
  if (who) { const r = $(`input[name=who][value="${who}"]`, brief); if (r) { r.checked = true; heat(); } }
  if (what && !$('input[name=what]:checked', brief)) { const w = $(`input[name=what][value="${what}"]`, brief); if (w) { w.checked = true; heat(); } }   // an article can suggest the dish; a saved draft wins
  $('.sh-done', brief).classList.remove('on');
  brief.classList.add('open'); scrim.classList.add('on'); lockOn();
  window.CKtrack && CKtrack('brief_open', who || ''); stepDue = true;
  setTimeout(() => { if (current === brief) brief.classList.add('ready'); }, RM ? 0 : 430);   // the questions slide in on the tail of the ink, not after it
  pour(true).then(() => { if (current !== brief) return; brief.classList.add('full'); if (!TOUCH) $('.sh-x', brief).focus({preventScroll:true}); else brief.focus({preventScroll:true}); });
 };
 const openLegal = key => {
  const show = () => {
   /* js/legal.js is the source; a text edited in the admin wins only while it belongs to the same revision (settings.legal[key] = {rev, en, ru}) */
   const B = window.CK_LEGAL, S = window.CK_SB && CK_SB.settings && CK_SB.settings.cached(), ed = S && S.legal && S.legal[key], lg = ru() ? 'ru' : 'en';
   const html = B && ((ed && ed.rev === B.rev && ed[lg]) || (B[lg] || {})[key]);
   if (!html) return;
   if (current !== legal) { closeAll(true); closeMenus(); lastFocus = document.activeElement; current = legal; }
   const tabs = ['privacy', 'cookies', 'terms'];
   legal.innerHTML = `<header><div class="sh-tabs" role="tablist">${tabs.map((k, i) => `<button type="button" role="tab" aria-selected="${k === key}" data-tab="${k}">${t('tabs')[i]}</button>`).join('')}<i></i></div>
    <button class="sh-x" type="button" data-sh-close aria-label="${t('close')}">✕</button><span class="prog"></span></header>
    <div class="body"><article class="doc">${html}</article></div>`;
   $$('.doc>*', legal).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 14)));
   const sel = $('[aria-selected=true]', legal), pill = $('.sh-tabs i', legal);
   pill.style.width = sel.offsetWidth + 'px'; pill.style.transform = `translateX(${sel.offsetLeft}px)`;
   const b = $('.body', legal); b.addEventListener('scroll', () => legal.style.setProperty('--lp', (b.scrollTop / Math.max(1, b.scrollHeight - b.clientHeight)).toFixed(3)), {passive:true});
   legal.style.setProperty('--lp', 0);
   $$('.doc h3', legal).forEach(h => { h.innerHTML = CKlean(h.innerHTML); });
   legal.classList.add('open'); lockOn();
   setTimeout(() => TOUCH ? legal.focus({preventScroll:true}) : sel.focus({preventScroll:true}), 400);
  };
  if (window.CK_LEGAL) show();
  else { const s = document.createElement('script'); s.src = 'js/legal.js?v=20270102a'; s.onload = show; s.onerror = () => { location.href = (ru() ? '/ru/' : '/') + key; }; document.head.append(s); }
 };
 const closeAll = quiet => {
  const was = current; current = null;
  if (was === brief) { const d = $('.sh-done.on', brief); if (d) setTimeout(() => { d.classList.remove('on'); const f = $('form', brief); if (f) f.reset(); draft.clear(); const er = $('.sh-err', brief); if (er) er.textContent = ''; heat(); filled(); }, 700); }   // wait for the close animation
  if (was === brief) { step(); brief.classList.remove('ready', 'full'); scrim.classList.remove('on'); pour(false).then(() => { if (current !== brief) brief.classList.remove('open'); }); }
  if (was === legal) legal.classList.remove('open');
  lockOff();
  if (/^#(brief|privacy|cookies|terms)(\?.*)?$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  if (!quiet && lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true});
 };

 /* ---------- brief: behaviour ---------- */
 const label = (n, v) => { const o = OPTS[n].find(o => o[0] === v); return o ? o[ru() ? 2 : 1] : v; };
 const briefText = () => {
  const f = new FormData($('form', brief)), v = k => String(f.get(k) || '').trim(), what = f.getAll('what').map(v => label('what', v)).join(', ') || '-', R = ru();
  const rows = [[R ? 'Для кого' : 'For', v('who') && label('who', v('who'))], [R ? 'Нужно' : 'Needs', what], [R ? 'Когда' : 'When', v('date') || v('when') && label('when', v('when'))], [R ? 'Бюджет' : 'Budget', v('budget') && label('budget', v('budget'))]];
  const end = [[R ? 'Музыка' : 'Music', v('music')], [R ? 'Имя' : 'Name', v('name')], [R ? 'Контакт' : 'Contact', v('contact')]], say = L => L.filter(r => r[1]).map(r => r.join(': ')).join('\n');
  const text = about => [R ? 'БРИФ · cookiekiller™' : 'BRIEF · cookiekiller™', say(rows), about, say(end)].filter(Boolean).join('\n\n');
  return {f, what, text: text(v('about')), short: n => text(v('about').slice(0, n) + (v('about').length > n ? '…' : ''))};
 };
 /* the contact is checked by the same rule as on the server (js/contact.js). A likely typo is offered as a one-tap correction; pressing Send again keeps it as typed. */
 const WHY = {empty: 'needContact', mail: 'badMail', at: 'badNick', odd: 'badOdd', nick: 'askNick', typo: 'askTypo', nomail: 'noMail'};
 let insist = '', refused = '';   // the typo the visitor confirmed; the address the server turned down
 const contactOf = () => { const raw = $('[name=contact]', brief).value.trim(), c = window.CKcontact ? CKcontact(raw) : raw.length < 4 ? {why: 'empty'} : {value: raw};
  return refused && raw === refused ? {why: 'nomail'} : c.why === 'typo' && raw === insist ? {value: c.value} : c; };
 const contactSay = c => { const p = $('#sh-fe', brief), bad = !!c.why; p.hidden = !bad; $('[name=contact]', brief).closest('.sh-f').classList.toggle('bad', bad); $('[name=contact]', brief).setAttribute('aria-invalid', bad);
  p.innerHTML = bad ? `${esc(t(WHY[c.why] || 'badMail'))}${c.fix ? ` <button type="button" data-fix="${esc(c.fix)}">${esc(t('fix'))} ${esc(c.fix)}</button>` : ''}` : ''; };
 /* what is missing, in the order of the form: one plain sentence and the cursor in the right place */
 const gaps = () => { const {f} = briefText(), v = k => String(f.get(k) || '').trim(); return [!f.getAll('what').length && 'needWhat', !v('name') && 'needName', WHY[contactOf().why]].filter(Boolean); };
 const valid = () => {
  const g = gaps(), er = $('.sh-err', brief);
  $('[name=name]', brief).closest('.sh-f').classList.toggle('bad', g.includes('needName')); const c = contactOf(); contactSay(c); if (c.why === 'typo') insist = $('[name=contact]', brief).value.trim();
  er.textContent = g.map(t).join(' ');
  $('[name=what]', brief).closest('fieldset').classList.toggle('bad', g.includes('needWhat'));
  if (g.length) { 
   toast(t(g[0]), true);   // on a phone the message under the form is off the screen: say it at the top too
   brief.classList.remove('shake'); void brief.offsetWidth; brief.classList.add('shake'); navigator.vibrate && navigator.vibrate([10, 40, 10]);
   $({needWhat: '[name=what]', needName: '[name=name]'}[g[0]] || '[name=contact]', brief).focus(); }
  return !g.length;
 };
 const rain = () => {
  if (RM) return; const box = $('.sh-done', brief), pics = ['img/ab/st-drip.webp', 'img/ab/st-star.webp', 'img/s-wink.webp', 'img/s-king.webp', 'img/ab/tag-poisoned.webp'];
  for (let i = 0; i < 16; i++) { const im = new Image(); im.src = pics[i % pics.length]; im.alt = ''; im.className = 'sh-rain';
   im.style.cssText = `left:${Math.random() * 90}%;--w:${50 + Math.random() * 70}px;--t:${1.6 + Math.random() * 1.4}s;--dl:${Math.random() * .6}s;--x:${(Math.random() - .5) * 160}px;--r:${(Math.random() - .5) * 720}deg`;
   box.append(im); setTimeout(() => im.remove(), 4000); }
 };
 const baked = f => { const d = $('.sh-done', brief);
  if (f) { const now = new Date(), p2 = n => String(n).padStart(2, '0');
   $('[data-rc=no]', d).textContent = `#CK-${p2(now.getDate())}${p2(now.getMonth() + 1)}-${String(Math.floor(Math.random() * 900) + 100)}`;
   const L = (n, v) => { const o = (OPTS[n] || []).find(o => o[0] === v); return o ? o[ru() ? 2 : 1] : v; };   // human labels on the receipt, not form codes
   const rows = [[ru() ? 'Клиент' : 'Client', f.get('name')], [ru() ? 'Что печём' : 'Baking', f.getAll('what').map(v => L('what', v)).join(' + ')], [ru() ? 'Когда' : 'When', f.get('date') || L('when', f.get('when'))], [ru() ? 'Бюджет' : 'Budget', L('budget', f.get('budget'))], [ru() ? 'Время' : 'Time', `${p2(now.getDate())}.${p2(now.getMonth() + 1)}.${now.getFullYear()} ${p2(now.getHours())}:${p2(now.getMinutes())}`]];
   $('[data-rc=rows]', d).innerHTML = rows.filter(r => String(r[1] || '').trim()).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(String(v).trim().slice(0, 80))}</dd></div>`).join(''); } d.classList.add('on'); rain(); navigator.vibrate && navigator.vibrate([12, 60, 24]); setTimeout(() => d.focus({preventScroll:true}), 700); };
 brief.addEventListener('change', heat);
 const recheck = () => { if ($('.sh-err', brief).textContent && !gaps().length) { $('.sh-err', brief).textContent = ''; $$('.bad', brief).forEach(x => x.classList.remove('bad')); } };
 /* leaving the field checks it at once; while typing only a shown message can go away */
 brief.addEventListener('focusout', e => { if (e.target.name === 'contact' && e.target.value.trim()) contactSay(contactOf()); });
 brief.addEventListener('mousedown', e => { if (e.target.closest('[data-fix]')) e.preventDefault(); });   // the cursor stays in the field, otherwise leaving it redraws the button under the finger
 brief.addEventListener('click', e => { const b = e.target.closest('[data-fix]'); if (!b) return; const i = $('[name=contact]', brief); i.value = b.dataset.fix; i.dispatchEvent(new Event('input', {bubbles: true})); i.focus(); });
 brief.addEventListener('input', e => { if (e.target.name === 'contact' && !$('#sh-fe', brief).hidden) { const c = contactOf(); if (!c.why) contactSay(c); } heat(); filled(); recheck(); const fm = e.target.form; if (fm) draft.save(fm); });
 brief.addEventListener('change', e => { recheck(); const fm = e.target.form; if (fm) draft.save(fm); });
 brief.addEventListener('submit', e => {
  e.preventDefault(); if (!valid()) return;
  const {f, text, what} = briefText();
  const href = `mailto:${MAIL}?subject=${encodeURIComponent(`Brief - ${what} - ${f.get('name')}`)}&body=${encodeURIComponent(text)}`;
  const err = $('.sh-err', brief);
  /* nothing reached me: say so plainly and hand over two routes that work on any phone - Telegram with the brief already copied, or email */
  const fail = (offline, why) => {
   window.CKtrack && CKtrack('brief_fail', 'brief ' + (navigator.onLine === false ? 'offline' : why || 'error'));
   err.innerHTML = `<b>${offline ? (ru() ? 'Отправить отсюда не вышло.' : 'Can’t send from here right now.') : (ru() ? 'Бриф не дошёл.' : 'The brief didn’t go through.')}</b> ${ru() ? 'Всё, что ты ввёл, сохранено. Выбери другой путь:' : 'Everything you typed is saved. Pick another way:'}
    <span class="sh-alt"><button type="button" class="sh-alt-tg" data-sh-copy>${ru() ? 'Отправить в Telegram' : 'Send in Telegram'}</button><a href="${esc(href)}">${ru() ? 'Отправить почтой' : 'Send by email'}</a></span>`;
   err.scrollIntoView({block: 'center', behavior: RM ? 'auto' : 'smooth'}); navigator.vibrate && navigator.vibrate([10, 40, 10]);
  };
  err.textContent = '';
  if (!(window.CK_SB && CK_SB.on)) return fail(true, 'off');
  const btn = $('.sh-btn.go', brief); btn.disabled = true; btn.setAttribute('aria-busy', 'true');
  const timeout = new Promise(r => setTimeout(() => r('timeout'), 15000));   // a hung request must not leave the button dead
  /* date, music and source travel inside the text, so the briefs table stays as it is */
  const x = k => String(f.get(k) || '').trim(), extra = [['Release / show date', x('date')], ['Music', x('music')], ['Found me', x('src')], ['Page', location.pathname], ['Campaign', new URLSearchParams(location.search).get('utm_source') || '']].filter(r => r[1]).map(r => r.join(': ')).join('\n');
  Promise.race([CK_SB.brief({ hp: x('website'), who: x('who'), what: f.getAll('what').map(String), when: x('date') || x('when'), budget: x('budget'),
   about: `${x('about').slice(0, 3300)}\n\n${extra}`.trim().slice(0, 4000), name: String(f.get('name')).trim().slice(0, 120), contact: contactOf().value || String(f.get('contact')).trim().slice(0, 200), lang: ru() ? 'ru' : 'en' }).catch(() => false), timeout])
   .then(ok => { btn.disabled = false; btn.removeAttribute('aria-busy');
    if (ok && ok.why) { refused = ok.why === 'nomail' ? String(f.get('contact')).trim() : ''; const c = {why: ok.why}; contactSay(c); err.textContent = t(WHY[c.why] || 'badMail'); toast(err.textContent, true); return $('[name=contact]', brief).focus(); }
    if (ok !== true) return fail(false, ok || 'error');
    stepDue = false;
    $('.sh-done p', brief).textContent = ru() ? 'Бриф у меня. Обычно отвечаю за сутки, максимум за 48 часов: объём, срок и цена. Горит? Напиши в Telegram.' : 'The brief is with me. I usually answer within a day, 48 hours at most: scope, date and price. On fire? Write in Telegram.';
    window.CKtrack && CKtrack('lead', 'brief'); baked(f); draft.clear(); e.target.reset(); heat(); filled(); });
 });
 /* the brief goes to Telegram as a ready message: t.me/<name>?text=… puts it into the input box. The address has a length limit, so a very long brief is
    shortened there and copied in full. Everything happens inside the click itself, otherwise Safari blocks the new tab. */
 const copyNow = text => { const x = document.createElement('textarea'), was = document.activeElement; x.value = text; x.readOnly = true; x.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; brief.append(x); x.select(); x.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} x.remove(); was && was.focus && was.focus({preventScroll: true}); return ok; };
 brief.addEventListener('click', e => {
  if (!e.target.closest('[data-sh-copy]') || !valid()) return;
  const b = briefText(), LIMIT = 6000; let text = b.text;
  for (let n = 2400; encodeURIComponent(text).length > LIMIT && n > 100; n -= 200) text = b.short(n);
  copyNow(b.text);
  window.open(`${TG}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  toast(t(text === b.text ? 'inTg' : 'copied')); window.CKtrack && CKtrack('telegram', 'brief');
 });

 /* ---------- legal tabs ---------- */
 legal.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b && b.getAttribute('aria-selected') !== 'true') openLegal(b.dataset.tab); });

 /* ---------- radio: "island" - opens expanded, folds to a pill that keeps playing, ✕ stops it ----------
    Sound is Spotify's embed, driven through its iFrame API (play/pause, position, seek). If that API can't load,
    the plain embed still plays and our transport controls simply stay hidden. */
 const IC = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/><text x="12" y="16.5" text-anchor="middle" font-size="6.5" font-weight="800" font-family="Onest,sans-serif">15</text></svg>',
  fwd: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1l5 5-5 5V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z"/><text x="12" y="16.5" text-anchor="middle" font-size="6.5" font-weight="800" font-family="Onest,sans-serif">15</text></svg>',
  fold: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 };
 /* playlist comes from the admin (settings.radio.playlist), falls back to the house mix */
 const radioId = () => { const v = window.CK_SB && CK_SB.settings && CK_SB.settings.cached(); const id = v && v.radio && v.radio.playlist;
  return /^[A-Za-z0-9]{10,40}$/.test(id || '') ? id : '37i9dQZF1EQpgT26jgbgRI'; };
 const EQ = '<span class="sh-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
 const st = { on: false, big: true, paused: true, buf: false, pos: 0, dur: 0, at: 0, ctrl: null, api: false };
 const fmtT = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
 const buildRadio = () => {
  const L = ru() ? { fold: 'Свернуть', stop: 'Выключить радио', open: 'Развернуть плеер', back: 'Назад 15 секунд', fwd: 'Вперёд 15 секунд', seek: 'Позиция трека', sub: 'Микс метала · Spotify' }
                 : { fold: 'Minimise', stop: 'Turn the radio off', open: 'Open the player', back: 'Back 15 seconds', fwd: 'Forward 15 seconds', seek: 'Track position', sub: 'Metal mix · Spotify' };
  radio.innerHTML = `
   <button type="button" class="isl-pill" data-isl-open aria-label="${L.open}"><span class="rec" aria-hidden="true"></span><span class="pt"><b>${t('radio')}</b><small data-isl-time>${t('onAir')}</small></span>${EQ}</button>
   <button type="button" class="isl-mini pp" data-isl-pp aria-label="Play">${IC.play}</button>
   <button type="button" class="isl-mini x" data-radio-close aria-label="${L.stop}">✕</button>
   <div class="isl-big">
    <header><span class="rec" aria-hidden="true"></span><div><b>${t('radio')}</b><small>${L.sub}</small></div>${EQ}
     <button type="button" data-isl-fold aria-label="${L.fold}">${IC.fold}</button><button type="button" data-radio-close aria-label="${L.stop}">✕</button></header>
    <div class="isl-tr" hidden>
     <div class="isl-bar"><span data-isl-cur>0:00</span><input type="range" min="0" max="1000" value="0" step="1" aria-label="${L.seek}" data-isl-seek><span data-isl-dur>0:00</span></div>
     <div class="isl-ctl"><button type="button" data-isl-skip="-15" aria-label="${L.back}">${IC.back}</button><button type="button" class="pp" data-isl-pp aria-label="Play">${IC.play}</button><button type="button" data-isl-skip="15" aria-label="${L.fwd}">${IC.fwd}</button></div>
    </div>
   </div>`;
  radio.querySelector('.isl-big').append(Object.assign(document.createElement('div'), { className: 'slot' }));
  paint();
 };
 /* language switch: relabel in place - moving or rebuilding the embed would reload it and cut the music */
 const relabel = () => {
  const L = ru() ? ['Свернуть', 'Выключить радио', 'Развернуть плеер', 'Назад 15 секунд', 'Вперёд 15 секунд', 'Позиция трека', 'Микс метала · Spotify']
                 : ['Minimise', 'Turn the radio off', 'Open the player', 'Back 15 seconds', 'Forward 15 seconds', 'Track position', 'Metal mix · Spotify'];
  $$('[data-isl-fold]', radio).forEach(b => b.setAttribute('aria-label', L[0])); $$('[data-radio-close]', radio).forEach(b => b.setAttribute('aria-label', L[1]));
  $$('[data-isl-open]', radio).forEach(b => b.setAttribute('aria-label', L[2])); $$('[data-isl-skip="-15"]', radio).forEach(b => b.setAttribute('aria-label', L[3]));
  $$('[data-isl-skip="15"]', radio).forEach(b => b.setAttribute('aria-label', L[4])); $$('[data-isl-seek]', radio).forEach(b => b.setAttribute('aria-label', L[5]));
  const sub = $('.isl-big header small', radio); if (sub) sub.textContent = L[6]; paint();
 };
 /* paint state into the DOM: classes, labels, times, slider */
 const paint = () => {
  /* equalizers everywhere move only while sound is actually coming out: not on pause, not while buffering.
     Without the Spotify API (plain embed) we can't know, so they fall back to "radio on" ("blind"). */
  const live = st.on && !st.paused && !st.buf;
  radio.classList.toggle('on', st.on); radio.classList.toggle('big', st.big); radio.classList.toggle('playing', live);
  const mark = h => { h.classList.toggle('ck-playing', live); h.classList.toggle('ck-radio-blind', st.on && !st.api); };
  mark(doc); try { const fd = stageEl && stageEl.contentDocument; if (fd) mark(fd.documentElement); } catch (x) {}
  radio.setAttribute('aria-hidden', !st.on);
  $$('[data-radio]').forEach(b => b.setAttribute('aria-pressed', st.on));
  try { const fd = stageEl && stageEl.contentDocument; if (fd) fd.querySelectorAll('[data-radio]').forEach(b => b.setAttribute('aria-pressed', st.on)); } catch (x) {}
  const tr = $('.isl-tr', radio); if (tr) tr.hidden = !st.api;
  $$('[data-isl-pp]', radio).forEach(b => { b.innerHTML = st.paused ? IC.play : IC.pause; b.setAttribute('aria-label', st.paused ? (ru() ? 'Играть' : 'Play') : (ru() ? 'Пауза' : 'Pause')); });
  tick();
 };
 const now = () => st.paused ? st.pos : Math.min(st.dur || Infinity, st.pos + (performance.now() - st.at));
 const tick = () => {
  const p = now(), sk = $('[data-isl-seek]', radio);
  const c = $('[data-isl-cur]', radio), d = $('[data-isl-dur]', radio), tm = $('[data-isl-time]', radio);
  if (c) c.textContent = fmtT(p); if (d) d.textContent = fmtT(st.dur);
  if (sk && !sk.matches(':active')) { sk.value = st.dur ? Math.round(p / st.dur * 1000) : 0; sk.style.setProperty('--v', (sk.value / 10) + '%'); }
  if (tm) tm.textContent = st.api && st.dur ? `${fmtT(p)} / ${fmtT(st.dur)}` : t('onAir');
 };
 setInterval(() => { if (st.on && !st.paused) tick(); }, 500);
 /* Spotify iFrame API: one shared loader; on failure fall back to the plain embed */
 const embed = () => {
  const slot = $('.slot', radio); if (!slot || slot.dataset.done) return; slot.dataset.done = '1';
  const uri = 'spotify:playlist:' + radioId();
  const plain = () => { if (!$('iframe', slot)) slot.innerHTML = '<iframe title="Cursed Radio - Spotify playlist" src="https://open.spotify.com/embed/playlist/' + radioId() + '?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>'; };
  const host = document.createElement('div'); slot.append(host);
  const fail = setTimeout(() => { if (!st.ctrl) { host.remove(); plain(); } }, 8000);
  window.onSpotifyIframeApiReady = API => API.createController(host, { uri, width: '100%', height: 80, theme: 'dark' }, ctrl => {
   clearTimeout(fail); st.ctrl = ctrl; st.api = true; paint();
   ctrl.addListener('playback_update', e => { const d = e.data || {}; st.paused = !!d.isPaused; st.buf = !!d.isBuffering; st.pos = d.position || 0; st.dur = d.duration || st.dur; st.at = performance.now(); paint(); });
  });
  const sc = document.createElement('script'); sc.src = 'https://open.spotify.com/embed/iframe-api/v1'; sc.async = true;
  sc.onerror = () => { clearTimeout(fail); host.remove(); plain(); }; document.head.append(sc);
 };
 let radioOn = false, stageEl = null;
 /* inside the stage frame (see "stage" below) the radio belongs to the top window: forward to it */
 const TOP = (() => { try { return window.top !== window && window.top.location.origin === location.origin && window.top.Shell ? window.top : null; } catch (x) { return null; } })();
 const setRadio = on => {
  if (TOP) { TOP.Shell.setRadio(on); return; }
  radioOn = on; st.on = on;
  if (!radio.firstChild) buildRadio();
  if (on) { st.big = true; embed(); }
  else if (st.ctrl) { try { st.ctrl.pause(); } catch (x) {} }
  else { const f = $('.slot iframe', radio); if (f) { const src = f.src; f.src = 'about:blank'; f.src = src; } }   // plain embed: reload to stop sound
  paint();
 };
 radio.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.matches('[data-radio-close]')) return setRadio(false);
  if (b.matches('[data-isl-fold]')) { st.big = false; paint(); return; }
  if (b.matches('[data-isl-open]')) { st.big = true; paint(); return; }
  if (b.matches('[data-isl-pp]') && st.ctrl) { st.ctrl.togglePlay(); return; }
  if (b.matches('[data-isl-skip]') && st.ctrl && st.dur) { st.ctrl.seek(Math.max(0, Math.min(st.dur, now() + +b.dataset.islSkip * 1000)) / 1000); }
 });
 radio.addEventListener('input', e => { const sk = e.target.closest('[data-isl-seek]'); if (!sk) return; sk.style.setProperty('--v', (sk.value / 10) + '%'); const c = $('[data-isl-cur]', radio); if (c) c.textContent = fmtT(sk.value / 1000 * st.dur); });
 radio.addEventListener('change', e => { const sk = e.target.closest('[data-isl-seek]'); if (sk && st.ctrl && st.dur) st.ctrl.seek(sk.value / 1000 * st.dur / 1000); });

 /* ---------- toast ---------- */
 let tt = 0;
 const toast = (msg, bad) => { toastEl.textContent = msg; toastEl.classList.toggle('bad', !!bad); toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 3200); };

 /* ---------- wiring (capture phase: runs before page transitions) ---------- */
 document.addEventListener('click', e => {
  if (e.button || e.metaKey || e.ctrlKey) return;
  if (e.target.closest('[data-sh-close]') || e.target === scrim) { e.preventDefault(); closeAll(); return; }
  const r = e.target.closest('[data-radio]'); if (r) { e.preventDefault(); e.stopPropagation(); setRadio(!(TOP ? TOP.Shell.radioOn() : radioOn)); return; }
  const b = e.target.closest('[data-brief]'); if (b) { e.preventDefault(); e.stopPropagation(); openBrief(b.dataset.brief, b.dataset.what); return; }
  const l = e.target.closest('[data-legal]'); if (l) { e.preventDefault(); e.stopPropagation(); openLegal(l.dataset.legal); return; }
  const a = e.target.closest('a[href*="#"]');
  if (a) { const u = new URL(a.href, location.href); const h = u.hash.slice(1);
   const key = h.split('?')[0];
   if (u.origin === location.origin && /^(brief|privacy|cookies|terms)$/.test(key)) { e.preventDefault(); e.stopPropagation(); key === 'brief' ? openBrief(new URLSearchParams(h.split('?')[1] || '').get('type') || undefined) : openLegal(key); } }
 }, true);
 addEventListener('keydown', e => {
  if (e.key === 'Escape' && current) { e.stopPropagation(); closeAll(); return; }
  if (e.key === 'Tab' && current) {
   const f = $$('a[href],button,input,textarea', current).filter(x => !x.disabled && x.offsetParent && !x.closest('.sh-done:not(.on)'));
   if (!f.length) return;
   if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
   else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
 }, true);
 // language switch rebuilds whatever is open
 new MutationObserver(() => { if (current === brief) buildBrief(); if (current === legal) openLegal($('[aria-selected=true]', legal).dataset.tab); if (radio.firstChild) relabel(); })
  .observe(doc, {attributes:true, attributeFilter:['lang']});
 // deep links: /#brief, /about.html#terms …
 // deep links: #brief, #brief?type=artists|brands (pre-selects who it is for), #privacy, #cookies, #terms
 const route = () => { const [h, q] = location.hash.slice(1).split('?'); if (h === 'brief') openBrief(new URLSearchParams(q || '').get('type') || undefined); else if (/^(privacy|cookies|terms)$/.test(h)) openLegal(h); };
 addEventListener('hashchange', route);
 /* ---------- stage: the radio keeps playing across pages ----------
    While the radio is on, a click on an internal link does not unload this window. The next page opens in a
    full-screen same-origin frame ("stage"); this window keeps only the radio. Pages inside the stage are ordinary
    page loads - no page code changes, nothing to clean up - and the address bar, title and Back follow the frame.
    Anything unusual (new tab, modifier keys, downloads, admin, other sites, hash-only links) navigates as before. */

 const internal = a => {
  if (!a || !a.href || a.target && a.target !== '_self' || a.hasAttribute('download')) return null;
  let u; try { u = new URL(a.href, location.href); } catch (x) { return null; }
  if (u.origin !== location.origin || /^\/admin/.test(u.pathname) || /\.(pdf|zip|png|jpe?g|webp|svg|mp4)$/i.test(u.pathname)) return null;
  if (u.pathname === location.pathname && u.search === location.search && u.hash) return null;   // same-page anchors stay native
  return u;
 };
 const syncFromStage = () => {
  try {
   const w = stageEl.contentWindow, d = stageEl.contentDocument; if (!d || !w.location.href.startsWith(location.origin)) return;
   document.title = d.title;
   const url = w.location.pathname + w.location.search + w.location.hash;
   if (url !== location.pathname + location.search + location.hash) history.replaceState({ stage: 1 }, '', url);
   if (d.documentElement.lang && d.documentElement.lang !== doc.lang) doc.lang = d.documentElement.lang;   // radio labels follow the page language
   d.querySelectorAll('[data-radio]').forEach(b => b.setAttribute('aria-pressed', st.on)); paint();
   new MutationObserver(() => { if (d.documentElement.lang !== doc.lang) doc.lang = d.documentElement.lang; }).observe(d.documentElement, { attributes: true, attributeFilter: ['lang'] });
   w.focus();
  } catch (x) {}
 };
 const enterStage = url => {
  stageEl = document.createElement('iframe');
  stageEl.className = 'ck-stage'; stageEl.title = document.title; stageEl.setAttribute('allow', 'autoplay; clipboard-write; fullscreen');
  stageEl.addEventListener('load', () => { doc.classList.add('ck-staged'); syncFromStage(); });
  stageEl.src = url.href; body.append(stageEl);
  history.pushState({ stage: 1 }, '', url.pathname + url.search + url.hash);
 };
 const leaveStage = () => { if (!stageEl) return; stageEl.remove(); stageEl = null; doc.classList.remove('ck-staged'); window.ckResetDoor && window.ckResetDoor(); };
 /* fx.js page transition hands the navigation here once its door has closed */
 window.ckGo = href => { if (TOP || !st.on || stageEl) return false; let u; try { u = new URL(href, location.href); } catch (x) { return false; } if (!internal({ href: u.href, hasAttribute: () => false })) return false; enterStage(u); return true; };
 if (!TOP) {
  document.addEventListener('click', e => {
   if (!st.on || stageEl || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
   const u = internal(e.target.closest('a')); if (!u) return;
   e.preventDefault(); enterStage(u);
  });
  addEventListener('popstate', e => { if (stageEl && !(e.state && e.state.stage)) leaveStage(); });   // Back past the first staged page: show this page again
 } else {
  /* inside the stage: other sites and the admin leave the frame and take the whole window */
  document.addEventListener('click', e => {
   const a = e.target.closest('a[href]'); if (!a || a.target === '_blank') return;
   let u; try { u = new URL(a.href, location.href); } catch (x) { return; }
   if (u.origin !== location.origin || /^\/admin/.test(u.pathname) || /^(mailto|tel):/.test(a.href)) a.target = '_top';
  }, true);
  doc.classList.add('ck-in-stage');
 }
 window.Shell = {openBrief, openLegal, setRadio, toast, closeAll, route, radioOn: () => radioOn};
 // pages with an intro call Shell.route() when it ends; others route now
 // (the home page's loader calls Shell.route() itself when the intro ends)
 if (doc.classList.contains('ck-in')) setTimeout(route, 1300);
 else if (!document.getElementById('ld')) route();
})();
