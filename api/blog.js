/* cookiekiller® blog: complete HTML from the server, so search engines and AI assistants read every word without scripts.
   /blog · /blog/<slug> · /ru/blog · /ru/blog/<slug> · /blog/rss.xml · /ru/blog/rss.xml  (see vercel.json) */
const {SITE, list, full, has, pathOf, SERVICES, pricer, pricing} = require('./_site');
const md = require('../js/md.js'), {esc, lean} = md;
const {W, loc, abs, date, cut, page, author, org, crumbs, send: reply, CACHE} = require('./_layout');
/* the name goes last and only when the whole title still fits a search result */
const brand = s => s.length > 45 ? s : s + ' · cookiekiller®';
const edited = p => p.updated_at && p.published_at && new Date(p.updated_at) - new Date(p.published_at) > 864e5;

const CATS = {artists: ['Artists & labels', 'Артистам и лейблам'], brands: ['Brands & products', 'Брендам и продуктам'], process: ['Process', 'Процесс'], life: ['Life', 'Жизнь']};
/* a card; without a picture it gets a typographic cover in the colour of its topic */
const cover = (p, ru, eager) => p.cover_url
 ? `<img src="${esc(p.cover_url)}" alt="${esc((ru ? p.cover_alt_r || p.cover_alt : p.cover_alt || p.cover_alt_r) || '')}" width="1600" height="1000" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
 : `<span class="nocov c-${esc(p.cat)}" aria-hidden="true"><b>${esc((ru ? p.title_r : p.title).split(/\s+/).slice(0, 3).join(' '))}</b></span>`;
const card = (p, ru, i, h) => `<article class="rc-c" data-c="${esc(p.cat)}"><a href="${pathOf(p, ru)}"><span class="rc-m">${cover(p, ru, i < 2)}<span class="bd">${CATS[p.cat][ru ? 1 : 0]}</span></span><${h} class="rc-t">${lean(esc(ru ? p.title_r : p.title))}</${h}></a><p>${esc(cut(ru ? p.lead_r : p.lead, 130))}</p></article>`;

const index = (posts, ru) => { const t = W[ru ? 'ru' : 'en'], L = posts.filter(p => has(p, ru)), n = c => L.filter(p => p.cat === c).length, path = ru ? '/ru/blog' : '/blog';
 return page({cls: 'b-index', path, other: ru ? '/blog' : '/ru/blog', title: t.title, desc: t.desc, noindex: !L.length, alt: [['en', '/blog'], ['ru', '/ru/blog'], ['x-default', '/blog']],
  ld: [crumbs(ru, [[t.blog, path]]), {'@context': 'https://schema.org', '@type': 'Blog', '@id': SITE + path + '#blog', name: t.title, description: t.desc, url: SITE + path, inLanguage: ru ? 'ru' : 'en', author, publisher: org,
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
  title: brand((ru ? seo.tr : seo.t) || g('title')), og: g('title'), desc, img, alt: both ? [['en', pathOf(p, false)], ['ru', pathOf(p, true)], ['x-default', pathOf(p, false)]] : [], article: {at: p.published_at, mod},
  ld: [crumbs(ru, [[t.blog, loc('/blog', ru)], [g('title'), path]]), {'@context': 'https://schema.org', '@type': 'BlogPosting', '@id': url + '#post', mainEntityOfPage: url, headline: g('title'), description: desc, inLanguage: ru ? 'ru' : 'en', datePublished: p.published_at, dateModified: mod || p.published_at,
    image: [abs(p.cover_url || '/og.jpg')].concat(p.og_url ? [abs(p.og_url)] : []), author, publisher: org, articleSection: CATS[p.cat][ru ? 1 : 0], wordCount: b.words, ...(seo[ru ? 'qr' : 'q'] ? {keywords: seo[ru ? 'qr' : 'q']} : {})}]
   .concat(faq.length ? [{'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({'@type': 'Question', name: md.plain(f[0]), acceptedAnswer: {'@type': 'Answer', text: md.plain(f[1].replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => price(k)))}}))}] : []),
  main: `<article class="post">
 <header class="p-head">
  <nav class="p-cr" aria-label="Breadcrumbs"><a href="${loc('/', ru)}">${t.home}</a><i aria-hidden="true">/</i><a href="${ru ? '/ru/blog' : '/blog'}">${t.blog}</a><i aria-hidden="true">/</i><span>${CATS[p.cat][ru ? 1 : 0]}</span></nav>
  <h1>${lean(esc(g('title')))}</h1>
  <p class="p-meta"><a href="${loc('/about', ru)}">${t.by} Cookie</a><span><time datetime="${esc(p.published_at)}">${date(p.published_at, ru)}</time></span>${mod ? `<span>${t.upd} <time datetime="${esc(mod)}">${date(mod, ru)}</time></span>` : ''}<span>${mins} ${t.min}</span></p>
 </header>
 <div class="sheet">
  <div class="p-cov">${cover(p, ru, true)}</div>
  <div class="p-short"><b>${t.short}</b><p>${esc(lead)}</p></div>
  <div class="p-body${b.toc.length > 2 ? '' : ' no-toc'}">
   ${b.toc.length > 2 ? `<aside class="toc"><details open><summary><span>${lean(t.toc)}</span></summary>
    <ol>${b.toc.map(x => `<li><a href="${esc(path)}#${x.id}"><span>${esc(x.t)}</span></a></li>`).join('')}</ol></details>
    <div class="ht" aria-hidden="true"><span>${t.heat}</span><i></i><b>0°</b></div>${s ? `
    <a class="tk-go" href="${loc('/', ru)}#brief" data-brief="${s.who}" data-what="${s.what}"><span>${s.n[ru ? 1 : 0]}<small>${t.from} ${esc(price(p.service))}${s.month ? ' ' + t.month : ''}</small></span><b>${t.order} →</b></a>` : ''}</aside>` : ''}
   <div class="txt">
${b.html}
${faq.length ? `<section class="faq" aria-labelledby="faq-h"><h2 id="faq-h">${lean(t.faq)}</h2>${faq.map(f => `<details><summary><h3>${md.inline(f[0], o)}</h3></summary><p>${md.inline(f[1], o)}</p></details>`).join('')}</section>` : ''}
    <div class="p-share"><button type="button" data-copy="${esc(url)}" data-ok="${t.copied}">${t.copyL}</button><a href="https://t.me/share/url?url=${share}&amp;text=${encodeURIComponent(g('title'))}" target="_blank" rel="noopener">Telegram</a></div>
   </div>
  </div>
 </div>
 <aside class="p-cta" aria-labelledby="cta-h"><div><h2 class="ln" id="cta-h">${lean(t.cta)}</h2><p>${t.ctaP}</p></div>
  <div class="p-cta-r">${s ? `<p class="pr"><span>${s.n[ru ? 1 : 0]}</span><b><i>${t.from}</i> ${esc(price(p.service))}${s.month ? ` <i>${t.month}</i>` : ''}</b></p>` : ''}<p class="bt"><a class="go" href="${loc('/', ru)}#brief" data-brief="${s ? s.who : ''}" data-what="${s ? s.what : ''}">${t.order} →</a><a class="tg" href="https://t.me/cookiekiller_design" target="_blank" rel="noopener">${t.tg}</a></p><p class="mo"><a href="${loc(s && s.page || '/prices', ru)}">${s && s.page ? (ru ? 'Подробно об услуге' : 'About this service') : (ru ? 'Все цены' : 'All prices')} →</a></p></div>
  <img src="img/s-wink.webp" alt="" width="300" height="300" loading="lazy" aria-hidden="true"></aside>
 ${works.length ? `<section class="p-works" aria-labelledby="pw"><h2 class="ln" id="pw">${lean(t.works)}</h2><div>${works.map(w => `<a href="${loc('/work/' + esc(w.id), ru)}"><img src="${esc(w.thumb_url || w.img_url)}" alt="${esc(w.t)}" loading="lazy" decoding="async"><b>${esc(w.t)}</b><span>${esc(ru ? w.kr || w.k : w.k)}</span></a>`).join('')}</div></section>` : ''}
</article>
${rel.length ? `<section class="p-next" aria-labelledby="pn"><h2 class="ln" id="pn">${lean(t.next)}</h2><div class="b-grid three">${rel.map(x => card(x, ru, 9, 'h3')).join('')}</div></section>` : ''}`}, ru); };

const rss = (posts, ru) => { const t = W[ru ? 'ru' : 'en'], x = s => esc(s).replace(/&#39;/g, '&apos;');
 return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${x(t.title)}</title><link>${SITE}${ru ? '/ru' : ''}/blog</link><description>${x(t.desc)}</description><language>${ru ? 'ru' : 'en'}</language><atom:link href="${SITE}${ru ? '/ru' : ''}/blog/rss.xml" rel="self" type="application/rss+xml"/>\n${posts.filter(p => has(p, ru)).slice().sort((a, b) => a.published_at < b.published_at ? 1 : -1).slice(0, 30).map(p => { const u = SITE + pathOf(p, ru); return `<item><title>${x(ru ? p.title_r : p.title)}</title><link>${u}</link><guid>${u}</guid><pubDate>${new Date(p.published_at).toUTCString()}</pubDate><description>${x(cut(ru ? p.lead_r : p.lead, 400))}</description></item>`; }).join('\n')}\n</channel></rss>`; };

const note = (ru, code) => { const t = W[ru ? 'ru' : 'en']; return page({cls: 'b-index', path: ru ? '/ru/blog' : '/blog', other: ru ? '/blog' : '/ru/blog', title: (code === 404 ? '404' : '503') + ' · cookiekiller®', desc: t.desc, noindex: true,
 main: `<section class="b-empty"><h1 class="ln">${lean(code === 404 ? (ru ? 'ЭТОТ РЕЦЕПТ СГОРЕЛ' : 'THIS RECIPE BURNED') : (ru ? 'ПЕЧЬ ОСТЫЛА' : 'THE OVEN WENT COLD'))}</h1><p>${code === 404 ? (ru ? 'Такой статьи нет. Остальные на месте.' : 'There is no such article. The rest are still here.') : (ru ? 'Блог сейчас не загрузился. Обнови страницу через минуту.' : 'The blog did not load. Refresh in a minute.')}</p><a class="b-back" href="${ru ? '/ru/blog' : '/blog'}">${t.blog} →</a></section>`}, ru); };

module.exports = async (req, res) => {
 const q = req.query || Object.fromEntries(new URL(req.url, SITE).searchParams), ru = q.lang === 'ru', slug = String(q.slug || '');
 const send = (code, body, cache, type) => reply(res, ru, code, body, cache, type);
 try {
  const posts = await list();
  const keep = posts.down ? 'public, s-maxage=60' : CACHE;
  if (q.feed) return send(200, rss(posts, ru), keep, 'application/rss+xml; charset=utf-8');
  /* prices inside the short answers on cards follow the price list too */
  const prices = await pricing(), P = [pricer(prices, false), pricer(prices, true)], fill = p => ({...p, lead: String(p.lead).replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => P[0](k)), lead_r: String(p.lead_r).replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => P[1](k))});
  const L = posts.map(fill);
  if (!slug) return send(200, index(L, ru), keep);
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return send(404, note(ru, 404), 'public, s-maxage=60');
  let p = posts.find(x => (ru ? x.slug_r : x.slug) === slug && has(x, ru));
  if (!p) {
   const moved = posts.find(x => has(x, ru) && ((x.old_slugs || []).includes(slug) || x.slug === slug || x.slug_r === slug));
   if (moved) { res.statusCode = 301; res.setHeader('Location', pathOf(moved, ru)); res.setHeader('Cache-Control', 'public, s-maxage=300'); return res.end(); }
   if (posts.down) throw new Error('unknown address while the database is silent');   // it may be an article that lives only there: 503, not 404
   return send(404, note(ru, 404), 'public, s-maxage=30');
  }
  p = await full(p); if (!p) return send(404, note(ru, 404), 'public, s-maxage=30');
  const ids = (p.works || []).filter(x => /^[a-z0-9-]{2,60}$/.test(x)).slice(0, 6);
  let works = []; if (ids.length) try { works = await require('./_site').rest(`works?select=id,t,k,kr,img_url,thumb_url&published=eq.true&id=in.(${ids.join(',')})`); } catch (e) {}
  return send(200, article(p, L, works, prices, ru), keep);
 } catch (e) { console.error('blog', e && e.message); res.setHeader('Retry-After', '60'); return send(503, note(ru, 503), 'no-store'); }
};
