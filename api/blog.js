/* cookiekiller® blog: complete HTML from the server, so search engines and AI assistants read every word without scripts.
   /blog · /blog/<slug> · /ru/blog · /ru/blog/<slug> · /blog/rss.xml · /ru/blog/rss.xml  (see vercel.json) */
const {SITE, list, full, has, pathOf, SERVICES, pricer, pricing} = require('./_site');
const md = require('../js/md.js'), {esc, lean} = md;
const V = '20261224c';

const CATS = {artists: ['Artists & labels', 'Артистам и лейблам'], brands: ['Brands & products', 'Брендам и продуктам'], process: ['Process', 'Процесс'], life: ['Life', 'Жизнь']};
const W = {
 en: {skip: 'Skip to content', nav: ['Work', 'About', 'Prices', 'For labels', 'Blog', 'Contacts'], go: 'Let’s Work', lang: 'Переключить на русский', home: 'Home', blog: 'Blog',
  h1: 'RECIPES,', h2: 'NO SECRETS.', lead: 'How logos, covers, merch, websites and products get made: prices, formats, checklists and mistakes. Written by the person who bakes them.',
  title: 'Design blog for bands, labels and brands · cookiekiller®', desc: 'Prices, formats, checklists and honest advice on band logos, cover art, merch, websites and product design. Written by Cookie, designer at cookiekiller®.',
  all: 'All', filter: 'Topics', min: 'min read', short: 'SHORT ANSWER', toc: 'In this recipe', heat: 'BAKED', faq: 'ASKED A LOT', by: 'by', upd: 'updated', from: 'from', month: '/ month',
  cta: 'HUNGRY FOR THIS?', ctaP: 'Send a five-minute brief. I reply with scope, timing and price, usually within a day.', order: 'Let’s work', tg: 'Ask in Telegram', works: 'FROM THE OVEN', next: 'NEXT ON THE MENU', emptyH: 'STILL IN THE OVEN', emptyP: 'The first recipes are baking. Come back soon, or ask me directly.',
  f1: 'HUNGRY FOR', f2: 'MORE?', fp: 'Your band, label or brand could be next on the menu.', fb: 'LET’S WORK', copy: 'Baked before heaven burns', legal: ['Privacy policy', 'Cookies', 'Terms of use'], copyL: 'Copy link', copied: 'Link copied', menu: 'Main'},
 ru: {skip: 'К содержанию', nav: ['Работы', 'Обо мне', 'Цены', 'Лейблам', 'Блог', 'Контакты'], go: 'Заказать', lang: 'Switch to English', home: 'Главная', blog: 'Блог',
  h1: 'РЕЦЕПТЫ', h2: 'БЕЗ СЕКРЕТОВ.', lead: 'Как делаются логотипы, обложки, мерч, сайты и продукты: цены, форматы, чек-листы и ошибки. Пишет тот, кто их печёт.',
  title: 'Блог о дизайне для групп, лейблов и брендов · cookiekiller®', desc: 'Цены, форматы, чек-листы и честные советы о логотипах групп, обложках, мерче, сайтах и дизайне продуктов. Пишет Cookie, дизайнер cookiekiller®.',
  all: 'Все', filter: 'Темы', min: 'мин', short: 'КОРОТКИЙ ОТВЕТ', toc: 'В этом рецепте', heat: 'ИСПЕЧЕНО', faq: 'ЧАСТО СПРАШИВАЮТ', by: 'автор', upd: 'обновлено', from: 'от', month: '/ месяц',
  cta: 'ХОЧЕШЬ ТАКОЕ ЖЕ?', ctaP: 'Заполни бриф за пять минут. Отвечу с объёмом, сроками и ценой, обычно в течение суток.', order: 'Заказать', tg: 'Спросить в Telegram', works: 'ИЗ ПЕЧИ', next: 'ДАЛЬШЕ В МЕНЮ', emptyH: 'ЕЩЁ В ПЕЧИ', emptyP: 'Первые рецепты пекутся. Загляни позже или спроси меня напрямую.',
  f1: 'ГОЛОДЕН', f2: 'ЕЩЁ?', fp: 'Твоя группа, лейбл или бренд может стать следующим блюдом в меню.', fb: 'ЗАКАЗАТЬ', copy: 'Испечено, пока горят небеса', legal: ['Конфиденциальность', 'Cookies', 'Условия'], copyL: 'Скопировать ссылку', copied: 'Ссылка скопирована', menu: 'Основное меню'},
};
const abs = u => /^https?:/.test(u) ? u : SITE + '/' + String(u).replace(/^\//, '');
const json = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const date = (d, ru) => new Date(d).toLocaleDateString(ru ? 'ru-RU' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Chisinau'}).replace(' г.', '');
const cut = (s, n) => { s = md.plain(s); if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, c.lastIndexOf(' ')).replace(/[,.;:-]+$/, '') + '…'; };
const edited = p => p.updated_at && p.published_at && new Date(p.updated_at) - new Date(p.published_at) > 864e5;

const page = (o, ru) => { const t = W[ru ? 'ru' : 'en'], url = SITE + o.path, img = abs(o.img || '/og.jpg');
 const nav = ['/work', '/about', '/about#price', '/labels', ru ? '/ru/blog' : '/blog', '/contact'];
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
<link rel="alternate" type="application/rss+xml" title="cookiekiller® ${t.blog}" href="${SITE}${ru ? '/ru' : ''}/blog/rss.xml">
<meta property="og:type" content="${o.article ? 'article' : 'website'}">
<meta property="og:site_name" content="cookiekiller®">
<meta property="og:locale" content="${ru ? 'ru_RU' : 'en_US'}">
<meta property="og:title" content="${esc(o.og || o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${o.article ? `<meta property="article:published_time" content="${esc(o.article.at)}">\n${o.article.mod ? `<meta property="article:modified_time" content="${esc(o.article.mod)}">\n` : ''}` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F42D16">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="type/antonck.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="type/onest-var${ru ? '-cyr' : ''}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/blog.css?v=${V}">
<link rel="stylesheet" href="css/fx.css?v=${V}">
<link rel="stylesheet" href="css/shell.css?v=20261224a">
<script>try{if(sessionStorage.getItem('ck-t'))document.documentElement.classList.add('ck-in')}catch(e){}</script>
<link rel="stylesheet" href="css/mobile.css?v=20261224a">
<link rel="stylesheet" href="css/a11y.css?v=20261224a">
${(o.ld || []).map(json).join('\n')}
</head>
<body class="${o.cls}">
<script>document.documentElement.classList.add('js')</script>
<a class="skip" href="${esc(o.path)}#main">${t.skip}</a>
<div class="bgv" id="bgv" aria-hidden="true"></div>
<header class="nav" id="nav">
 <a class="logo" href="/" aria-label="cookiekiller® - ${t.home}"><img src="img/logo.svg" alt="cookiekiller® - Too Sweet For Salvation" width="177" height="52"></a>
 <nav class="nav-l" aria-label="${t.menu}">${nav.map((h, i) => `<a href="${h}"${i === 4 ? ' aria-current="page"' : ''}>${t.nav[i]}</a>`).join('')}</nav>
 <div class="nav-r">
  <button class="b-lang" type="button" id="lang" data-to="${esc(o.other)}" aria-label="${t.lang}">${ru ? 'EN' : 'RU'}</button>
  <button class="b-radio" type="button" data-radio aria-pressed="false" aria-label="Cursed Radio"><img src="img/ab/fire-fill.svg" alt="" width="20" height="20"><span>Cursed Radio</span></button>
  <a class="b-go" href="/#brief" data-brief="${o.who || ''}" data-what="${o.what || ''}">${t.go}</a>
 </div>
</header>
<main id="main">
${o.main}
</main>
<footer class="oven" id="oven" aria-labelledby="oven-h">
 <img class="ice" id="ice" src="img/tex-icecream.webp" alt="" width="847" height="1540" aria-hidden="true" loading="lazy">
 <div class="oven-c">
  <h2 class="ln" id="oven-h">${lean(t.f1)} <em>${lean(t.f2)}</em></h2>
  <p>${t.fp}</p>
  <div class="btns">
   <a class="btn go" href="/#brief" data-brief="${o.who || ''}"><span>${t.fb}</span></a>
   <a class="btn tg" href="https://t.me/cookiekiller_design" target="_blank" rel="noopener"><span>telegram</span><img src="img/ab/telegram-logo-fill.svg" alt="" width="36" height="36"></a>
   <a class="btn ig" href="https://instagram.com/cookiekiller.design" target="_blank" rel="noopener"><span>instagram</span><img src="img/ab/instagram-logo-fill.svg" alt="" width="36" height="36"></a>
  </div>
 </div>
 <div class="foot">
  <p>© ${new Date().getUTCFullYear()} cookiekiller® · ${t.copy}</p>
  <nav aria-label="Legal"><a href="/#privacy" data-legal="privacy">${t.legal[0]}</a><i aria-hidden="true">/</i><a href="/#cookies" data-legal="cookies">${t.legal[1]}</a><i aria-hidden="true">/</i><a href="/#terms" data-legal="terms">${t.legal[2]}</a></nav>
 </div>
</footer>
<script>{const z=()=>{const w=document.documentElement.clientWidth;document.body.style.zoom=w>1920?(w/1920).toFixed(4):''};z();addEventListener('resize',z)}</script>
<script src="js/lenis.min.js?v=20261207a"></script>
<script src="js/fx.js?v=${V}"></script>
<script src="js/sb.js?v=20261224a"></script>
<script src="js/shell.js?v=${V}"></script>
<script src="js/mobile.js?v=20261207b" defer></script>
<script src="js/blog.js?v=${V}" defer></script>
</body>
</html>`; };

/* a card; without a picture it gets a typographic cover in the colour of its topic */
const cover = (p, ru, eager) => p.cover_url
 ? `<img src="${esc(p.cover_url)}" alt="${esc((ru ? p.cover_alt_r || p.cover_alt : p.cover_alt || p.cover_alt_r) || '')}" width="1600" height="1000" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
 : `<span class="nocov c-${esc(p.cat)}" aria-hidden="true"><b>${esc((ru ? p.title_r : p.title).split(/\s+/).slice(0, 3).join(' '))}</b></span>`;
const card = (p, ru, i, h) => `<article class="rc-c" data-c="${esc(p.cat)}"><a href="${pathOf(p, ru)}"><span class="rc-m">${cover(p, ru, i < 2)}<span class="bd">${CATS[p.cat][ru ? 1 : 0]}</span></span><${h} class="rc-t">${lean(esc(ru ? p.title_r : p.title))}</${h}></a><p>${esc(cut(ru ? p.lead_r : p.lead, 130))}</p></article>`;

const author = {'@type': 'Person', '@id': SITE + '/about#cookie', name: 'Cookie', url: SITE + '/about', jobTitle: 'Designer', sameAs: ['https://instagram.com/cookiekiller.design', 'https://t.me/cookiekiller_design']};
const org = {'@type': 'Organization', '@id': SITE + '/#org', name: 'cookiekiller®', url: SITE + '/', logo: {'@type': 'ImageObject', url: SITE + '/og.jpg'}};
const crumbs = (ru, last) => ({'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[W[ru ? 'ru' : 'en'].home, '/'], [W[ru ? 'ru' : 'en'].blog, ru ? '/ru/blog' : '/blog']].concat(last ? [last] : []).map(([name, h], i) => ({'@type': 'ListItem', position: i + 1, name, item: SITE + h}))});

const index = (posts, ru) => { const t = W[ru ? 'ru' : 'en'], L = posts.filter(p => has(p, ru)), n = c => L.filter(p => p.cat === c).length, path = ru ? '/ru/blog' : '/blog';
 return page({cls: 'b-index', path, other: ru ? '/blog' : '/ru/blog', title: t.title, desc: t.desc, noindex: !L.length, alt: [['en', '/blog'], ['ru', '/ru/blog'], ['x-default', '/blog']],
  ld: [crumbs(ru), {'@context': 'https://schema.org', '@type': 'Blog', '@id': SITE + path + '#blog', name: t.title, description: t.desc, url: SITE + path, inLanguage: ru ? 'ru' : 'en', author, publisher: org,
   blogPost: L.slice(0, 30).map(p => ({'@type': 'BlogPosting', headline: ru ? p.title_r : p.title, url: SITE + pathOf(p, ru), datePublished: p.published_at}))}],
  main: `<section class="b-hero" aria-labelledby="bh">
 <h1 id="bh" class="ln"><span>${lean(t.h1)}</span> <span class="k">${lean(t.h2)}</span></h1>
 <p>${t.lead}</p>
 <span class="stk s1" aria-hidden="true"><img src="img/ab/tag-poisoned.webp" alt="" width="361" height="142"></span>
 <span class="stk s2" aria-hidden="true"><img src="img/ab/st-star.webp" alt="" width="183" height="192"></span>
</section>
${L.length ? `<div class="b-bar" role="group" aria-label="${t.filter}"><button type="button" data-f="all" aria-pressed="true">${t.all}<sup>${L.length}</sup></button>${Object.keys(CATS).filter(n).map(c => `<button type="button" data-f="${c}" aria-pressed="false">${CATS[c][ru ? 1 : 0]}<sup>${n(c)}</sup></button>`).join('')}</div>
<section class="b-grid" id="grid" aria-label="${t.blog}">${L.map((p, i) => card(p, ru, i, 'h2')).join('\n')}</section>`
 : `<section class="b-empty"><h2 class="ln">${lean(t.emptyH)}</h2><p>${t.emptyP}</p></section>`}`}, ru); };

const article = (p, posts, works, prices, ru) => { const t = W[ru ? 'ru' : 'en'], g = k => (ru ? p[k + '_r'] : p[k]) || '', seo = p.seo || {}, path = pathOf(p, ru), price = pricer(prices, ru), o = {price, site: SITE, path};
 const lead = md.plain(g('lead').replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => price(k))), b = md.render(g('body'), o), live = new Set(posts.flatMap(x => [has(x, false) && pathOf(x, false), has(x, true) && pathOf(x, true)])), mins = Math.max(1, Math.round((b.words + 60) / 190));
 b.html = b.html.replace(/<a href="(\/(?:ru\/)?blog\/[a-z0-9-]+)">([\s\S]*?)<\/a>/g, (m, h, t) => live.has(h) ? m : t);   // a link to an article that is not out yet stays plain text
 const faq = (p.faq || []).map(f => ru ? [f.qr, f.ar] : [f.q, f.a]).filter(f => f[0] && f[1]), both = has(p, true) && has(p, false), s = SERVICES[p.service];
 const desc = cut((ru ? seo.dr : seo.d) || lead, 165), img = p.og_url || p.cover_url, mod = edited(p) ? p.updated_at : '';
 const rel = posts.filter(x => x.slug !== p.slug && has(x, ru)).map(x => [x, (x.cat === p.cat ? 2 : 0) + (x.service && x.service === p.service ? 1 : 0)]).sort((a, c) => c[1] - a[1]).slice(0, 3).map(x => x[0]);
 const url = SITE + path, share = encodeURIComponent(url);
 return page({cls: 'b-post', path, other: both ? pathOf(p, !ru) : (ru ? '/blog' : '/ru/blog'), who: s ? s.who : p.cat === 'brands' ? 'brands' : p.cat === 'artists' ? 'artists' : '', what: s ? s.what : '',
  title: ((ru ? seo.tr : seo.t) || g('title')) + ' · cookiekiller®', og: g('title'), desc, img, alt: both ? [['en', pathOf(p, false)], ['ru', pathOf(p, true)], ['x-default', pathOf(p, false)]] : [], article: {at: p.published_at, mod},
  ld: [crumbs(ru, [g('title'), path]), {'@context': 'https://schema.org', '@type': 'BlogPosting', '@id': url + '#post', mainEntityOfPage: url, headline: g('title'), description: desc, inLanguage: ru ? 'ru' : 'en', datePublished: p.published_at, dateModified: mod || p.published_at,
    image: [abs(p.cover_url || '/og.jpg')].concat(p.og_url ? [abs(p.og_url)] : []), author, publisher: org, articleSection: CATS[p.cat][ru ? 1 : 0], wordCount: b.words, ...(seo[ru ? 'qr' : 'q'] ? {keywords: seo[ru ? 'qr' : 'q']} : {})}]
   .concat(faq.length ? [{'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({'@type': 'Question', name: md.plain(f[0]), acceptedAnswer: {'@type': 'Answer', text: md.plain(f[1].replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => price(k)))}}))}] : []),
  main: `<article class="post">
 <header class="p-head">
  <nav class="p-cr" aria-label="Breadcrumbs"><a href="/">${t.home}</a><i aria-hidden="true">/</i><a href="${ru ? '/ru/blog' : '/blog'}">${t.blog}</a><i aria-hidden="true">/</i><span>${CATS[p.cat][ru ? 1 : 0]}</span></nav>
  <h1>${lean(esc(g('title')))}</h1>
  <p class="p-meta"><a href="/about">${t.by} Cookie</a><span><time datetime="${esc(p.published_at)}">${date(p.published_at, ru)}</time></span>${mod ? `<span>${t.upd} <time datetime="${esc(mod)}">${date(mod, ru)}</time></span>` : ''}<span>${mins} ${t.min}</span></p>
 </header>
 <div class="sheet">
  <div class="p-cov">${cover(p, ru, true)}</div>
  <div class="p-short"><b>${t.short}</b><p>${esc(lead)}</p></div>
  <div class="p-body${b.toc.length > 2 ? '' : ' no-toc'}">
   ${b.toc.length > 2 ? `<aside class="toc"><details open><summary><span>${lean(t.toc)}</span></summary>
    <ol>${b.toc.map(x => `<li><a href="${esc(path)}#${x.id}"><span>${esc(x.t)}</span></a></li>`).join('')}</ol></details>
    <div class="ht" aria-hidden="true"><span>${t.heat}</span><i></i><b>0°</b></div>${s ? `
    <a class="tk-go" href="/#brief" data-brief="${s.who}" data-what="${s.what}"><span>${s.n[ru ? 1 : 0]}<small>${t.from} ${esc(price(p.service))}${s.month ? ' ' + t.month : ''}</small></span><b>${t.order} →</b></a>` : ''}</aside>` : ''}
   <div class="txt">
${b.html}
${faq.length ? `<section class="faq" aria-labelledby="faq-h"><h2 id="faq-h">${lean(t.faq)}</h2>${faq.map(f => `<details><summary><h3>${md.inline(f[0], o)}</h3></summary><p>${md.inline(f[1], o)}</p></details>`).join('')}</section>` : ''}
    <div class="p-share"><button type="button" data-copy="${esc(url)}" data-ok="${t.copied}">${t.copyL}</button><a href="https://t.me/share/url?url=${share}&amp;text=${encodeURIComponent(g('title'))}" target="_blank" rel="noopener">Telegram</a></div>
   </div>
  </div>
 </div>
 <aside class="p-cta" aria-labelledby="cta-h"><div><h2 class="ln" id="cta-h">${lean(t.cta)}</h2><p>${t.ctaP}</p></div>
  <div class="p-cta-r">${s ? `<p class="pr"><span>${s.n[ru ? 1 : 0]}</span><b><i>${t.from}</i> ${esc(price(p.service))}${s.month ? ` <i>${t.month}</i>` : ''}</b></p>` : ''}<p class="bt"><a class="go" href="/#brief" data-brief="${s ? s.who : ''}" data-what="${s ? s.what : ''}">${t.order} →</a><a class="tg" href="https://t.me/cookiekiller_design" target="_blank" rel="noopener">${t.tg}</a></p></div>
  <img src="img/s-wink.webp" alt="" width="300" height="300" loading="lazy" aria-hidden="true"></aside>
 ${works.length ? `<section class="p-works" aria-labelledby="pw"><h2 class="ln" id="pw">${lean(t.works)}</h2><div>${works.map(w => `<a href="/work#${esc(w.id)}"><img src="${esc(w.thumb_url || w.img_url)}" alt="${esc(w.t)}" loading="lazy" decoding="async"><b>${esc(w.t)}</b><span>${esc(ru ? w.kr || w.k : w.k)}</span></a>`).join('')}</div></section>` : ''}
</article>
${rel.length ? `<section class="p-next" aria-labelledby="pn"><h2 class="ln" id="pn">${lean(t.next)}</h2><div class="b-grid three">${rel.map(x => card(x, ru, 9, 'h3')).join('')}</div></section>` : ''}`}, ru); };

const rss = (posts, ru) => { const t = W[ru ? 'ru' : 'en'], x = s => esc(s).replace(/&#39;/g, '&apos;');
 return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${x(t.title)}</title><link>${SITE}${ru ? '/ru' : ''}/blog</link><description>${x(t.desc)}</description><language>${ru ? 'ru' : 'en'}</language><atom:link href="${SITE}${ru ? '/ru' : ''}/blog/rss.xml" rel="self" type="application/rss+xml"/>\n${posts.filter(p => has(p, ru)).slice().sort((a, b) => a.published_at < b.published_at ? 1 : -1).slice(0, 30).map(p => { const u = SITE + pathOf(p, ru); return `<item><title>${x(ru ? p.title_r : p.title)}</title><link>${u}</link><guid>${u}</guid><pubDate>${new Date(p.published_at).toUTCString()}</pubDate><description>${x(cut(ru ? p.lead_r : p.lead, 400))}</description></item>`; }).join('\n')}\n</channel></rss>`; };

const note = (ru, code) => { const t = W[ru ? 'ru' : 'en']; return page({cls: 'b-index', path: ru ? '/ru/blog' : '/blog', other: ru ? '/blog' : '/ru/blog', title: (code === 404 ? '404' : '503') + ' · cookiekiller®', desc: t.desc, noindex: true,
 main: `<section class="b-empty"><h1 class="ln">${lean(code === 404 ? (ru ? 'ЭТОТ РЕЦЕПТ СГОРЕЛ' : 'THIS RECIPE BURNED') : (ru ? 'ПЕЧЬ ОСТЫЛА' : 'THE OVEN WENT COLD'))}</h1><p>${code === 404 ? (ru ? 'Такой статьи нет. Остальные на месте.' : 'There is no such article. The rest are still here.') : (ru ? 'Блог сейчас не загрузился. Обнови страницу через минуту.' : 'The blog did not load. Refresh in a minute.')}</p><a class="b-back" href="${ru ? '/ru/blog' : '/blog'}">${t.blog} →</a></section>`}, ru); };

module.exports = async (req, res) => {
 const q = req.query || Object.fromEntries(new URL(req.url, SITE).searchParams), ru = q.lang === 'ru', slug = String(q.slug || '');
 const send = (code, body, cache, type) => { res.statusCode = code; res.setHeader('Content-Type', type || 'text/html; charset=utf-8'); res.setHeader('Content-Language', ru ? 'ru' : 'en'); res.setHeader('Cache-Control', cache); res.end(body); };
 const CACHE = 'public, max-age=0, s-maxage=60, stale-while-revalidate=600';
 try {
  const posts = await list();
  if (q.feed) return send(200, rss(posts, ru), CACHE, 'application/rss+xml; charset=utf-8');
  /* prices inside the short answers on cards follow the price list too */
  const prices = await pricing(), P = [pricer(prices, false), pricer(prices, true)], fill = p => ({...p, lead: String(p.lead).replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => P[0](k)), lead_r: String(p.lead_r).replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => P[1](k))});
  const L = posts.map(fill);
  if (!slug) return send(200, index(L, ru), CACHE);
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return send(404, note(ru, 404), 'public, s-maxage=60');
  let p = posts.find(x => (ru ? x.slug_r : x.slug) === slug && has(x, ru));
  if (!p) {
   const moved = posts.find(x => has(x, ru) && ((x.old_slugs || []).includes(slug) || x.slug === slug || x.slug_r === slug));
   if (moved) { res.statusCode = 301; res.setHeader('Location', pathOf(moved, ru)); res.setHeader('Cache-Control', 'public, s-maxage=300'); return res.end(); }
   return send(404, note(ru, 404), 'public, s-maxage=30');
  }
  p = await full(p); if (!p) return send(404, note(ru, 404), 'public, s-maxage=30');
  const ids = (p.works || []).filter(x => /^[a-z0-9-]{2,60}$/.test(x)).slice(0, 6);
  let works = []; if (ids.length) try { works = await require('./_site').rest(`works?select=id,t,k,kr,img_url,thumb_url&published=eq.true&id=in.(${ids.join(',')})`); } catch (e) {}
  return send(200, article(p, L, works, prices, ru), CACHE);
 } catch (e) { console.error('blog', e && e.message); res.setHeader('Retry-After', '60'); return send(503, note(ru, 503), 'no-store'); }
};
