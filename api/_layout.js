/* The frame every server-rendered page shares: head, header, footer, language links, structured data helpers.
   Used by api/blog.js and api/pages.js. */
const {SITE} = require('./_site');
const md = require('../js/md.js'), {esc, lean} = md;
const V = '20261229b';

const W = {
 en: {skip: 'Skip to content', nav: ['Work', 'About', 'Prices', 'For labels', 'Blog', 'Contacts'], go: 'Let’s Work', lang: 'Переключить на русский', home: 'Home', blog: 'Blog',
  h1: 'RECIPES,', h2: 'NO SECRETS.', lead: 'How logos, covers, merch, websites and products get made: prices, formats, checklists and mistakes. Written by the person who bakes them.',
  title: 'Design blog for bands, labels and brands · cookiekiller™', desc: 'Prices, formats, checklists and honest advice on band logos, cover art, merch, websites and product design. Written by Cookie, designer at cookiekiller™.',
  all: 'All', filter: 'Topics', min: 'min read', short: 'SHORT ANSWER', toc: 'In this recipe', heat: 'BAKED', faq: 'ASKED A LOT', by: 'by', upd: 'updated', from: 'from', month: '/ month',
  cta: 'HUNGRY FOR THIS?', ctaP: 'Send a five-minute brief. I reply with scope, date and price, usually within a day. 50% up front, full rights are yours.', order: 'Let’s work', tg: 'Ask in Telegram', works: 'FROM THE OVEN', next: 'NEXT ON THE MENU', emptyH: 'STILL IN THE OVEN', emptyP: 'The first recipes are baking. Come back soon, or ask me directly.',
  f1: 'HUNGRY FOR', f2: 'MORE?', fp: '50% up front, 50% when you approve the work. All files and all rights are yours.', fb: 'LET’S WORK', copy: 'Baked before heaven burns', more: ['Band logos'], legal: ['Privacy policy', 'Cookies', 'Terms of use'], copyL: 'Copy link', copied: 'Link copied', menu: 'Main'},
 ru: {skip: 'К содержанию', nav: ['Работы', 'Обо мне', 'Цены', 'Лейблам', 'Блог', 'Контакты'], go: 'Заказать', lang: 'Switch to English', home: 'Главная', blog: 'Блог',
  h1: 'РЕЦЕПТЫ', h2: 'БЕЗ СЕКРЕТОВ.', lead: 'Как делаются логотипы, обложки, мерч, сайты и продукты: цены, форматы, чек-листы и ошибки. Пишет тот, кто их печёт.',
  title: 'Блог о дизайне для групп, лейблов и брендов · cookiekiller™', desc: 'Цены, форматы, чек-листы и честные советы о логотипах групп, обложках, мерче, сайтах и дизайне продуктов. Пишет Cookie, дизайнер cookiekiller™.',
  all: 'Все', filter: 'Темы', min: 'мин', short: 'КОРОТКИЙ ОТВЕТ', toc: 'В этом рецепте', heat: 'ИСПЕЧЕНО', faq: 'ЧАСТО СПРАШИВАЮТ', by: 'автор', upd: 'обновлено', from: 'от', month: '/ месяц',
  cta: 'ХОЧЕШЬ ТАКОЕ ЖЕ?', ctaP: 'Заполни бриф за пять минут. Отвечу объёмом, сроком и ценой, обычно за сутки. Предоплата 50%, все права твои.', order: 'Заказать', tg: 'Спросить в Telegram', works: 'ИЗ ПЕЧИ', next: 'ДАЛЬШЕ В МЕНЮ', emptyH: 'ЕЩЁ В ПЕЧИ', emptyP: 'Первые рецепты пекутся. Загляни позже или спроси меня напрямую.',
  f1: 'ГОЛОДЕН', f2: 'ЕЩЁ?', fp: '50% вперёд, 50% - когда работа подтверждена. Все файлы и все права твои.', fb: 'ЗАКАЗАТЬ', copy: 'Испечено, пока горят небеса', more: ['Логотипы групп'], legal: ['Конфиденциальность', 'Cookies', 'Условия'], copyL: 'Скопировать ссылку', copied: 'Ссылка скопирована', menu: 'Основное меню'},
};
/* the same page in the other language: "/" ↔ "/ru", "/work" ↔ "/ru/work" */
const loc = (path, ru) => !ru ? path : path === '/' ? '/ru' : '/ru' + path;
const both = path => [['en', path], ['ru', loc(path, true)], ['x-default', path]];
const abs = u => /^https?:/.test(u) ? u : SITE + '/' + String(u).replace(/^\//, '');
const json = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const date = (d, ru) => new Date(d).toLocaleDateString(ru ? 'ru-RU' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Chisinau'}).replace(' г.', '');
const cut = (s, n) => { s = md.plain(s); if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, c.lastIndexOf(' ')).replace(/[,.;:-]+$/, '') + '…'; };

const page = (o, ru) => { const t = W[ru ? 'ru' : 'en'], url = SITE + o.path, img = abs(o.img || '/og-stage.jpg');
 const nav = ['/work', '/about', '/prices', '/labels', '/blog', '/contact'].map(h => loc(h, ru)), cur = o.cur ?? '/blog';
 return `<!DOCTYPE html>
<html lang="${ru ? 'ru' : 'en'}" data-path="${esc(o.path)}">
<head>
<meta charset="utf-8">
<base href="/">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">
<script src="js/device.js?v=20261207b"></script>
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
${o.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="max-image-preview:large">'}
<link rel="canonical" href="${esc(url)}">
${(o.alt || []).map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${esc(SITE + h)}">`).join('\n')}
<link rel="alternate" type="application/rss+xml" title="cookiekiller™ ${t.blog}" href="${SITE}${ru ? '/ru' : ''}/blog/rss.xml">
<meta property="og:type" content="${o.article ? 'article' : 'website'}">
<meta property="og:site_name" content="cookiekiller™">
<meta property="og:locale" content="${ru ? 'ru_RU' : 'en_US'}">
<meta property="og:title" content="${esc(o.og || o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${o.article ? `<meta property="article:published_time" content="${esc(o.article.at)}">\n${o.article.mod ? `<meta property="article:modified_time" content="${esc(o.article.mod)}">\n` : ''}` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F42D16">
<link rel="icon" href="/favicon.ico?v=3" sizes="32x32">
<link rel="icon" href="/favicon.svg?v=3" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3">
<link rel="manifest" href="/site.webmanifest">
${o.preload ? `<link rel="preload" as="image" ${o.preload} fetchpriority="high">\n` : ''}<link rel="preload" href="type/antonck-lat.woff2" as="font" type="font/woff2" crossorigin>${ru ? '\n<link rel="preload" href="type/antonck-cyr.woff2" as="font" type="font/woff2" crossorigin>' : ''}
<link rel="preload" href="type/onest-var${ru ? '-cyr' : ''}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/blog.css?v=${V}">${o.css ? `\n<link rel="stylesheet" href="css/${o.css}?v=${V}">` : ''}
<link rel="stylesheet" href="css/fx.css?v=${V}">
<link rel="stylesheet" href="css/shell.css?v=${V}">
<script>try{if(sessionStorage.getItem('ck-t'))document.documentElement.classList.add('ck-in')}catch(e){}</script>
<link rel="stylesheet" href="css/mobile.css?v=${V}">
<link rel="stylesheet" href="css/a11y.css?v=${V}">
${(o.ld || []).map(json).join('\n')}
</head>
<body class="${o.cls}">
<script>document.documentElement.classList.add('js')</script>
<a class="skip" href="${esc(o.path)}#main">${t.skip}</a>
<div class="bgv" id="bgv" aria-hidden="true"></div>
<header class="nav" id="nav">
 <a class="logo" href="${loc('/', ru)}" aria-label="cookiekiller™ - ${t.home}"><img src="img/logo.svg" alt="cookiekiller™ - Too Sweet For Salvation" width="177" height="52"></a>
 <nav class="nav-l" aria-label="${t.menu}">${nav.map((h, i) => `<a href="${h}"${h === loc(cur, ru) ? ' aria-current="page"' : ''}>${t.nav[i]}</a>`).join('')}</nav>
 <div class="nav-r">
  <button class="b-lang" type="button" id="lang" data-to="${esc(o.other)}" aria-label="${t.lang}">${ru ? 'EN' : 'RU'}</button>
  <button class="b-radio" type="button" data-radio aria-pressed="false" aria-label="Cursed Radio"><img src="img/ab/fire-fill.svg" alt="" width="20" height="20"><span>Cursed Radio</span></button>
  <a class="b-go" href="${loc('/', ru)}#brief" data-brief="${o.who || ''}" data-what="${o.what || ''}">${t.go}</a>
 </div>
</header>
<main id="main">
${o.main}
</main>
<footer class="oven" id="oven" aria-labelledby="oven-h">
 <img class="ice" id="ice" src="img/tx-ice-847.webp" srcset="img/tx-ice-500.webp 500w, img/tx-ice-847.webp 847w" sizes="(max-width:600px) 260px, 62vw" alt="" width="847" height="1540" aria-hidden="true" loading="lazy">
 <div class="oven-c">
  <h2 class="ln" id="oven-h">${lean(t.f1)} <em>${lean(t.f2)}</em></h2>
  <p>${t.fp}</p>
  <div class="btns">
   <a class="btn go" href="${loc('/', ru)}#brief" data-brief="${o.who || ''}"><span>${t.fb}</span></a>
   <a class="btn tg" href="https://t.me/cookiekiller_design" target="_blank" rel="noopener"><span>telegram</span><img src="img/ab/telegram-logo-fill.svg" alt="" width="36" height="36"></a>
   <a class="btn ig" href="https://instagram.com/cookiekiller.design" target="_blank" rel="noopener"><span>instagram</span><img src="img/ab/instagram-logo-fill.svg" alt="" width="36" height="36"></a>
  </div>
 </div>
 <div class="foot">
  <p>© ${new Date().getUTCFullYear()} cookiekiller™ · ${t.copy}</p>
  <nav aria-label="Legal"><a href="${loc('/band-logos', ru)}">${t.more[0]}</a><i aria-hidden="true">/</i><a href="${loc('/prices', ru)}">${t.nav[2]}</a><i aria-hidden="true">/</i><a href="${loc('/privacy', ru)}" data-legal="privacy">${t.legal[0]}</a><i aria-hidden="true">/</i><a href="${loc('/cookies', ru)}" data-legal="cookies">${t.legal[1]}</a><i aria-hidden="true">/</i><a href="${loc('/terms', ru)}" data-legal="terms">${t.legal[2]}</a></nav>
 </div>
</footer>
<script>{const z=()=>{const w=document.documentElement.clientWidth;document.body.style.zoom=w>1920?(w/1920).toFixed(4):''};z();addEventListener('resize',z)}</script>
<script src="js/lenis.min.js?v=20261207a"></script>
<script src="js/fx.js?v=${V}"></script>
<script src="js/contact.js?v=${V}"></script>
<script src="js/sb.js?v=${V}"></script>
<script src="js/shell.js?v=${V}"></script>
<script src="js/mobile.js?v=20261207b" defer></script>
<script src="js/blog.js?v=${V}" defer></script>
<script src="js/track.js?v=${V}" defer></script>
</body>
</html>`; };

const author = {'@type': 'Person', '@id': SITE + '/about#cookie', name: 'Cookie', url: SITE + '/about', jobTitle: 'Designer', sameAs: ['https://instagram.com/cookiekiller.design', 'https://t.me/cookiekiller_design']};
const org = {'@type': 'Organization', '@id': SITE + '/#org', name: 'cookiekiller™', url: SITE + '/', logo: {'@type': 'ImageObject', url: SITE + '/icon-512.png'}};
const crumbs = (ru, items) => ({'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[W[ru ? 'ru' : 'en'].home, loc('/', ru)]].concat(items).map(([name, h], i) => ({'@type': 'ListItem', position: i + 1, name, item: SITE + h}))});

const CACHE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=600';
const send = (res, ru, code, body, cache, type) => { res.statusCode = code; res.setHeader('Content-Type', type || 'text/html; charset=utf-8'); res.setHeader('Content-Language', ru ? 'ru' : 'en'); res.setHeader('Cache-Control', cache); res.end(body); };

const local = (o, ru) => ru ? page(o, ru).replace(/href="\/#brief"/g, 'href="/ru#brief"') : page(o, ru);   // a brief link opened in a new tab stays in the page language
/* the offer under an article, a case and the logo page: a gig ticket. The body asks to write, the torn-off stub carries the price and leads to the price list.
   --w = width of the price in em, so any amount from €70 to 2 990 € fills the stub. */
const wide = s => [...String(s)].reduce((n, c) => n + (/\d/.test(c) ? .47 : /€/.test(c) ? .52 : .2), 0).toFixed(2);
const ticket = (ru, {head, s, price, soft}) => { const t = W[ru ? 'ru' : 'en'], l = +ru, own = s && s.page;
 return `<aside class="p-cta" aria-labelledby="cta-h">
 <div class="tk-a"><div>
  <h2 class="ln" id="cta-h">${lean(head || t.cta)}</h2>
  <p>${t.ctaP}</p>
  <div class="btns"><a class="btn go" href="${loc('/', ru)}#brief" data-brief="${s ? s.who : ''}" data-what="${s ? s.what : ''}"><span>${t.fb}</span></a><a class="btn tg" href="https://t.me/cookiekiller_design" target="_blank" rel="noopener"><span>telegram</span><img src="img/ab/telegram-logo-fill.svg" alt="" width="36" height="36"></a></div>
  ${soft ? `<a class="tk-s" href="${soft[0]}">${soft[1]} →</a>` : ''}
 </div></div>
 <a class="tk-b" href="${loc(own || '/prices', ru)}"><div>
  <b class="n">${lean(s ? s.n[l] : ['The brief', 'Бриф'][l])}</b>
  <span class="f">${s ? (s.month ? ['a month, from', 'в месяц от'][l] : t.from) : ['minutes to fill in', 'минут на заполнение'][l]}</span>
  <strong style="--w:${wide(s ? price : '5')}">${esc(s ? price : '5')}</strong>
  <span class="m">${own ? ['What is included', 'Что входит'][l] : ['All prices', 'Все цены'][l]} →</span>
  <img src="img/s-wink.webp" alt="" width="300" height="300" loading="lazy" aria-hidden="true">
 </div></a>
</aside>`; };

module.exports = {V, W, loc, both, abs, date, cut, page: local, author, org, crumbs, CACHE, send, ticket};
