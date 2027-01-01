/* Server-rendered pages that sell: /prices, /band-logos and one page per case, /work/<id>. Each has a Russian twin under /ru.
   Full HTML from the server, so search engines read the prices, the answers and every case without scripts. */
const {SITE, rest, list, has, pathOf, SERVICES, pricer, pricing, works} = require('./_site');
const md = require('../js/md.js'), {esc, lean} = md;
const {W, loc, both, abs, cut, page, author, org, crumbs, send, CACHE, ticket} = require('./_layout');
const {META, MONEY, TIME, PRICES, LOGOS, CASE, CAL} = require('./_copy');
const {srcset, probe} = require('./_img'), {card: postCard} = require('./_post-card');
const LEGAL = require('../js/legal.js');

const AR = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TG = 'https://t.me/cookiekiller_design';
const fill = (s, price) => String(s).replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => price(k));
const num = p => +String(p).replace(/[^\d]/g, '');
const euro = (n, ru) => { const s = String(n).replace(/\B(?=(\d{3})+$)/g, ru ? '\u00a0' : ','); return ru ? s + '\u00a0€' : '€' + s; };
const meta = (path, l, price) => { const [title, desc] = META[path][l ? 'ru' : 'en']; return {title: fill(title, price), desc: fill(desc, price)}; };
const service = (key, l, price, path, desc) => { const s = SERVICES[key]; return {'@context': 'https://schema.org', '@type': 'Service', name: s.n[l], serviceType: s.n[l], description: desc, url: SITE + path, provider: author, areaServed: 'Worldwide',
 offers: {'@type': 'Offer', priceCurrency: 'EUR', priceSpecification: {'@type': 'PriceSpecification', priceCurrency: 'EUR', minPrice: num(price(key))}}}; };
const faqLd = rows => ({'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: rows.map(([q, a]) => ({'@type': 'Question', name: q, acceptedAnswer: {'@type': 'Answer', text: a}}))});
const brief = s => `href="/#brief" data-brief="${s.who || ''}" data-what="${s.what || ''}"`;
const details = (rows, open) => rows.map(([q, a], i) => `<details${open && !i ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n');
/* the soft step for people who are not ready to write: the release checklist, offered only once the article is published */
const checklist = (posts, ru) => posts.find(p => p.slug === 'release-artwork-checklist' && has(p, ru));
const offer = (ru, s, price, posts, head) => { const soft = checklist(posts, ru); return ticket(ru, {head, s: {...SERVICES[s], page: ''}, price: price(s), soft: soft && [pathOf(soft, ru), LOGOS.soft[+ru]]}); };
/* the type of work; an empty field in the admin falls back to the service name instead of an empty badge */
const kindName = (w, ru) => (ru ? w.kr : w.k) || SERVICES[KIND(w)].n[+ru];
/* case card: the same card as in the blog, so the wall keeps one rhythm */
const card = (w, ru, i, tag = 'h3') => `<article class="rc-c"><a href="${loc('/work/' + esc(w.id), ru)}"><span class="rc-m"><img src="${esc(w.thumb_url || w.img_url)}" alt="${esc(w.t + ' - ' + kindName(w, ru))}" width="1600" height="900" ${i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"><span class="bd">${esc(kindName(w, ru))}</span></span><${tag} class="rc-t">${lean(esc(w.t))}</${tag}></a>${(ru ? w.dr || w.d : w.d) ? `<p>${esc(cut(ru ? w.dr || w.d : w.d, 130))}</p>` : ''}</article>`;

/* ---------- /prices ---------- */
/* seven tear-off leaves. Without scripts they show the days left; js/blog.js turns them into real dates */
const calendar = (ru, soft) => { const l = +ru, C = CAL;
 return `<section class="cal" aria-labelledby="cal-h">
 <div class="cal-t"><h2 class="ln" id="cal-h">${lean(C.h[l])}</h2><div><p>${C.lead[l]}</p><label class="cal-d" hidden><span>${C.date[l]}</span><input type="date" id="cal-d"></label></div></div>
 <ol class="cal-w" tabindex="0" aria-labelledby="cal-h">${C.days.map(([d, t]) => `<li class="leaf${d ? '' : ' zero'}" data-d="${d}" data-late="${C.late[l]}"><span class="top">${d ? 'T' + (d < 0 ? '-' : '+') + Math.abs(d) : C.zero[l]}</span><time><b>${Math.abs(d)}</b><small>${!d ? C.date[l] : d > 0 ? C.after[l] : C.left[l]}</small></time><span class="job">${t[l]}</span></li>`).join('')}</ol>
 <div class="cal-b">${soft ? `<a class="cta" href="${pathOf(soft, ru)}"><span class="cta-l">${C.go[l]}</span><span class="cta-a" aria-hidden="true">${AR}</span></a>` : ''}<p class="tight" role="status" data-t="${esc(C.tight[l])}"></p></div>
</section>`; };

const prices = (ru, price, posts) => { const l = +ru, soft = checklist(posts, ru), t = W[ru ? 'ru' : 'en'], C = PRICES, path = loc('/prices', ru), m = meta('/prices', ru, price), money = MONEY.map(x => x[l]);
 const cost = k => `<span class="pr" data-i="${SERVICES[k].k}"><i>${t.from}</i>${esc(price(k))}<em>${TIME[k][l]}</em></span>`;
 /* the facts under a package price. The saving is counted from the live price list and hides itself when there is none */
 const facts = p => { const apart = (p.apart || []).reduce((n, k) => n + num(price(k)), 0), save = apart - num(price(p.key));
  return `<dl class="facts"><div><dt>${C.ready[l]}</dt><dd>${TIME[p.key][l]}</dd></div>${save > 0 ? `<div><dt>${esc(p.sum[l])}</dt><dd>${euro(apart, ru)}</dd></div><div class="save"><dt>${C.save[l]}</dt><dd>${euro(save, ru)}</dd></div>` : ''}</dl>`; };
 const plan = (p, cls, mo, tag = mo ? 'h3' : 'h2') => `<article class="plan${p.hot ? ' hot' : ''}${cls || ''}" aria-labelledby="pl-${p.key}"${p.id ? ` id="${p.id}"` : ''}>
  <span class="tag${p.hot ? '' : ' mute'}">${esc(p.tag[l])}</span>
  <${tag} id="pl-${p.key}" data-i="n-${SERVICES[p.key].k}">${lean(typeof p.n === 'string' ? p.n : p.n[l])}</${tag}>
  <p class="for">${esc(p.for[l])}</p>
  <ul>${p.li[l].map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  ${mo ? `<a class="terms" href="${path}#rules">${C.terms[l]}</a>` : ''}
  <div class="cost">${mo ? '' : `<span>${t.from}</span>`}<b data-i="${SERVICES[p.key].k}">${esc(price(p.key))}</b>${mo ? `<span>${t.month}</span>` : ''}</div>
  ${mo ? '' : facts(p)}
  <a class="cta" ${brief(p)}><span class="cta-l">${LOGOS.go[l]}</span><span class="cta-a" aria-hidden="true">${AR}</span></a>
 </article>`;
 return page({cls: 'b-index pg-prices', cur: '/prices', css: 'pages.css', path, other: loc('/prices', !ru), alt: both('/prices'), ...m,
  ld: [crumbs(ru, [[t.nav[2], path]]), faqLd(money), ...['band-logo', 'cover', 'artist-site'].map(k => service(k, l, price, path, C.cols[0].rows.find(r => r[0] === k)[1][l]))],
  main: `<section class="b-hero" aria-labelledby="bh"><h1 id="bh" class="ln"><span>${lean(C.h[l][0])}</span> <span class="k">${lean(C.h[l][1])}</span></h1><p>${C.lead[l]}</p>
 <span class="stk s1" aria-hidden="true"><img src="img/ab/tag-bakery.webp" alt="" width="648" height="328"></span></section>
<div class="price">
 <div class="plans three-up">${C.packs.map(p => plan(p)).join('\n')}</div>
 <div class="sub-h"><h2 class="ln">${lean(C.one[l][0])}</h2><p>${C.one[l][1]}</p></div>
 <div class="c-tabs" role="tablist" aria-label="${C.one[l][0]}">${C.cols.map((c, i) => `<button type="button" role="tab" id="ct-${i + 1}" aria-controls="course-${i + 1}" aria-selected="${!i}">${c.h[l]}</button>`).join('')}</div>
 <div class="courses">${C.cols.map((c, i) => `<div class="course" id="course-${i + 1}"><h3>${lean(c.h[l])}</h3>${c.rows.map(([k, d]) => `<a class="dish" ${brief(SERVICES[k])}><span class="row"><span class="nm" data-i="n-${SERVICES[k].k}">${esc(SERVICES[k].n[l])}</span>${cost(k)}</span><span class="in">${esc(d[l])}</span><span class="go" aria-hidden="true"></span></a>`).join('')}</div>`).join('')}</div>
 <div class="sub-h"><h2 class="ln">${lean(C.sub[l][0])}</h2><p>${C.sub[l][1]}</p></div>
 <div class="plans">${C.plans.map(p => plan(p, '', true)).join('\n')}</div>
 <div class="rules" id="rules"><h2 class="ln">${lean(C.rulesH[l])}</h2>${details(C.rules.map(x => x[l]))}</div>
 <div class="rules light" id="rights"><h2 class="ln">${lean(C.faqH[l])}</h2>${details(money, true)}</div>
</div>
${calendar(ru, soft)}`}, ru); };

/* ---------- /band-logos ---------- */
const logos = (ru, price, W_, posts) => { const l = +ru, t = W[ru ? 'ru' : 'en'], C = LOGOS, path = loc('/band-logos', ru), m = meta('/band-logos', ru, price);
 const mine = W_.filter(w => w.f === 'logo' && w.a === 'artists').slice(0, 9), faq = C.faq.map(x => x[l]).concat(MONEY.slice(0, 6).map(x => x[l]));
 const read = ['how-much-does-a-band-logo-cost', 'unreadable-metal-logo', 'what-files-should-a-designer-give-you'].map(s => posts.find(p => p.slug === s && has(p, ru))).filter(Boolean);
 return page({cls: 'b-index pg-logos', cur: '/work', css: 'pages.css', path, other: loc('/band-logos', !ru), alt: both('/band-logos'), ...m, who: 'artists', what: 'logo', img: mine[0] && /^https/.test(mine[0].img_url) ? mine[0].img_url : '',
  ld: [crumbs(ru, [[SERVICES['band-logo'].n[l], path]]), service('band-logo', l, price, path, C.lead[l]), faqLd(faq)],
  main: `<section class="b-hero" aria-labelledby="bh"><h1 id="bh" class="ln"><span>${lean(C.h[l][0])}</span> <span class="k">${lean(C.h[l][1])}</span></h1><p>${C.lead[l]}</p>
 <div class="h-go"><a class="h-b" ${brief(SERVICES['band-logo'])}>${C.go[l]} →</a><a class="h-p" href="${loc('/prices', ru)}"><small>${t.from}</small><b>${esc(price('band-logo'))}</b></a></div>
 <span class="stk s1" aria-hidden="true"><img src="img/ab/tag-poisoned.webp" alt="" width="361" height="142"></span></section>
${mine.length ? `<section class="b-grid${mine.length < 3 ? ' few' : ''}" aria-label="${C.worksH[l]}">${mine.map((w, i) => card(w, ru, i, 'h2')).join('\n')}</section>` : ''}
<div class="sheet flat"><div class="txt">
 <h2>${lean(C.whoH[l])}</h2>
 <ul class="who">${C.who.map(x => `<li><b>${esc(x[l][0])}</b><span>${esc(x[l][1])}</span></li>`).join('')}</ul>
 <h2>${lean(C.getH[l])}</h2>
 <div class="tbl"><table><tbody>${C.get.map(x => `<tr><td>${esc(x[l][0])}</td><td>${esc(x[l][1])}</td></tr>`).join('')}</tbody></table></div>
 <p class="tip">${esc(fill(C.priceT[l], price))}</p>
 <h2>${lean(C.stepsH[l])}</h2>
 <ol class="how">${C.steps.map(x => `<li><strong>${esc(x[l][0])}</strong><span>${esc(x[l][1])}</span></li>`).join('')}</ol>
 <section class="faq" aria-labelledby="faq-h"><h2 id="faq-h">${lean(C.faqH[l])}</h2>${faq.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join('')}</section>
</div></div>
${offer(ru, 'band-logo', price, posts)}
${read.length ? `<section class="p-next" aria-labelledby="rd"><h2 class="ln" id="rd">${lean(C.readH[l])}</h2><div class="b-grid three">${read.map(p => postCard({...p, lead: fill(p.lead, price), lead_r: fill(p.lead_r, price)}, ru, 9, 'h3')).join('')}</div></section>` : ''}`}, ru); };

/* ---------- /work/<id> ---------- */
/* story text as written in the admin: blank line = paragraph, line break kept, "1." / "-" lines = lists, "1. Title" + text = sub-heading, **bold**.
   Same rules as the case sheet in work.html. Everything is escaped first. */
const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const prose = raw => String(raw).replace(/\r\n?/g, '\n').trim().split(/\n\s*\n/).map(b => { const L = b.split('\n').map(x => x.trim()).filter(Boolean), li = (re, tag) => `<${tag}>${L.map(x => `<li>${inl(x.replace(re, ''))}</li>`).join('')}</${tag}>`;
 if (L.length > 1 && L.every(x => /^\d+[.)]\s+/.test(x))) return li(/^\d+[.)]\s+/, 'ol');
 if (L.length && L.every(x => /^[-•*]\s+/.test(x))) return li(/^[-•*]\s+/, 'ul');
 const m = L[0] && L[0].match(/^\d+[.)]\s+(.+)$/);
 return m ? `<h3>${inl(m[1])}</h3>${L.length > 1 ? `<p>${L.slice(1).map(inl).join('<br>')}</p>` : ''}` : `<p>${L.map(inl).join('<br>')}</p>`; }).join('');
/* the admin stores every cover twice: full (up to 2400 px) and a 960 px thumbnail */
const COV = '(max-width:768px) 320px, 1060px';
const KIND = w => w.a === 'brands' ? ({logo: 'logo', web: 'product'}[w.f] || 'branding') : ({logo: 'band-logo', art: 'cover', web: 'artist-site'}[w.f] || 'band-logo');
const SHOT = '(max-width:768px) 92vw, 1240px', BACK = ` onerror="this.onerror=null;this.removeAttribute('srcset')"`;   // the resizer is down or out of quota: the original file
const caseOf = async (w, W_, ru, price, posts) => { const l = +ru, C = CASE, p = '/work/' + w.id, path = loc(p, ru), st = w.story || {}, key = KIND(w), k = kindName(w, ru);
 const parts = C.story.map(([f, h]) => [h[l], String((ru ? st[f + '_r'] || st[f] : st[f] || st[f + '_r']) || '').trim()]).filter(x => x[1]), d = String((ru ? w.dr || w.d : w.d || w.dr) || '').trim();
 const lead = d || (parts[0] ? cut(parts[0][1], 260) : ''), all = (w.gallery || []).filter(u => u !== w.img_url), more = W_.filter(x => x.id !== w.id).sort((a, b) => (b.f === w.f) - (a.f === w.f)).slice(0, 3);
 const [c0, ...sz] = await Promise.all([w.img_url, ...all].map(probe));
 const gal = all.map((u, i) => ({u, s: sz[i]})).filter(x => !(c0 && x.s && x.s.id === c0.id));   // the cover uploaded once more as the first slide is not shown twice
 const cov = esc(srcset(w.img_url)) || (w.thumb_url && w.thumb_url !== w.img_url ? `${esc(w.thumb_url)} 960w, ${esc(w.img_url)} 2000w` : '');
 const s = SERVICES[key], title = `${w.t}: ${k.charAt(0).toLowerCase() + k.slice(1)}`;
 return page({cls: 'b-post pg-case', cur: '/work', css: 'pages.css', path, other: loc(p, !ru), alt: both(p), title: title.length > 45 ? title : title + ' · cookiekiller™', og: title, desc: cut(lead || `${title}. ${ru ? 'Дизайн' : 'Design by'} cookiekiller™.`, 160), img: w.img_url, preload: `href="${esc(w.img_url)}"${cov ? ` imagesrcset="${cov}" imagesizes="${COV}"` : ''}`, noindex: !lead,   // a case without a word of text is not worth a search result yet
  who: s.who, what: s.what,
  ld: [crumbs(ru, [[C.work[l], loc('/work', ru)], [w.t, path]]), {'@context': 'https://schema.org', '@type': 'CreativeWork', name: w.t, genre: k, description: lead || title, url: SITE + path, image: [abs(w.img_url)], creator: author, publisher: org, inLanguage: ru ? 'ru' : 'en', ...(w.year ? {dateCreated: String(w.year)} : {})}],
  main: `<article class="post"><header class="p-head">
  <nav class="p-cr" aria-label="Breadcrumbs"><a href="${loc('/', ru)}">${W[ru ? 'ru' : 'en'].home}</a><i aria-hidden="true">/</i><a href="${loc('/work', ru)}">${C.work[l]}</a></nav>
  <h1>${lean(esc(w.t))}</h1><p class="p-meta"><span>${esc(k)}</span>${w.year ? `<span>${esc(w.year)}</span>` : ''}</p></header>
 <div class="sheet"><div class="p-cov"><img src="${esc(w.img_url)}"${cov ? ` srcset="${cov}" sizes="${COV}"${BACK}` : ''} alt="${esc(w.t + ' - ' + k)}" width="1600" height="900" fetchpriority="high"></div>
  ${lead ? `<div class="p-short"><b>${C.short[l]}</b><p>${inl(lead)}</p></div>` : ''}
  ${parts.length ? `<div class="p-body no-toc"><div class="txt">${parts.map(([h, v]) => `<h2>${lean(h)}</h2>${prose(v)}`).join('')}</div></div>` : ''}
  ${gal.length ? `<div class="shots">${gal.map(({u, s: z}, i) => { const set = esc(srcset(u, z && z.w)); return `<img src="${esc(u)}"${set ? ` srcset="${set}" sizes="${SHOT}"${BACK}` : ''} alt="${esc(w.t)} - ${i + 2}" width="${z ? z.w : 1600}" height="${z ? z.h : 900}" loading="lazy" decoding="async">`; }).join('')}</div>` : ''}
  ${/^https:\/\//.test(w.link || '') ? `<p class="p-share"><a href="${esc(w.link)}" target="_blank" rel="noopener">${C.link[l]} ↗</a></p>` : ''}
 </div>
 ${offer(ru, key, price, posts, C.want[l])}</article>
${more.length ? `<section class="p-next" aria-labelledby="pn"><h2 class="ln" id="pn">${lean(C.more[l])}</h2><div class="b-grid three">${more.map(x => card(x, ru, 9)).join('')}</div></section>` : ''}`}, ru); };

/* ---------- /privacy, /cookies, /terms ---------- */
/* the same texts as in the sheet (js/legal.js, or the admin's edit of the same revision), as pages of their own: a link to send, readable without scripts */
const DOCS = ['privacy', 'cookies', 'terms'];
const edited = async () => { try { const r = await rest('settings?select=value&key=eq.legal'); return (r[0] && r[0].value) || {}; } catch (e) { return {}; } };
const legal = async (k, ru) => { const own = (await edited())[k], lg = ru ? 'ru' : 'en', p = '/' + k, path = loc(p, ru), m = META[p][lg];
 const src = (own && own.rev === LEGAL.rev && own[lg]) || LEGAL[lg][k], name = d => (LEGAL[lg][d].match(/<h3>([^<]*)/) || [])[1], h = (src.match(/<h3>([\s\S]*?)<\/h3>/) || [, name(k)])[1], upd = (src.match(/<p class="upd">([\s\S]*?)<\/p>/) || [, ''])[1];
 const text = src.replace(/<h3>[\s\S]*?<\/h3>/, '').replace(/<p class="upd">[\s\S]*?<\/p>/, '').replace(/<(\/?)h4>/g, '<$1h2>').replace(/ data-legal="[a-z]+"/g, '');
 return page({cls: 'b-post pg-legal', cur: '', css: 'pages.css', path, other: loc(p, !ru), alt: both(p), title: m[0], desc: m[1], ld: [crumbs(ru, [[h, path]])],
  main: `<article class="post"><header class="p-head"><h1>${lean(h)}</h1><p class="p-meta"><span>${upd}</span></p></header>
 <div class="sheet"><nav class="lg-nav" aria-label="${ru ? 'Документы' : 'Documents'}">${DOCS.map(d => `<a href="${loc('/' + d, ru)}"${d === k ? ' aria-current="page"' : ''}>${name(d)}</a>`).join('')}</nav>
 <div class="txt">${text}</div></div></article>`}, ru); };

const gone = ru => page({cls: 'b-index', cur: '/work', path: loc('/work', ru), other: loc('/work', !ru), title: '404 · cookiekiller™', desc: '', noindex: true,
 main: `<section class="b-empty"><h1 class="ln">${lean(ru ? 'ЭТОЙ РАБОТЫ НЕТ В МЕНЮ' : 'THIS ONE IS OFF THE MENU')}</h1><p>${ru ? 'Кейс переехал или снят с публикации. Остальные на месте.' : 'The case moved or is not public any more. The rest are still here.'}</p><a class="b-back" href="${loc('/work', ru)}">${CASE.all[+ru]} →</a></section>`}, ru);

module.exports = async (req, res) => {
 const q = req.query || Object.fromEntries(new URL(req.url, SITE).searchParams), ru = q.lang === 'ru', id = String(q.id || '');
 const out = (code, html, cache) => send(res, ru, code, html, cache || CACHE);
 try {
  if (DOCS.includes(q.p)) return out(200, await legal(q.p, ru));
  const amounts = q.base === '1' ? {} : await pricing(), price = pricer(amounts, ru);   // ?base=1: built-in amounts, the admin compares its own against them
  const posts = list().catch(() => []);   // the articles are a bonus: a page never waits for them alone or fails without them
  if (q.p === 'prices') return out(200, prices(ru, price, await posts));
  const all = await works();
  if (q.p === 'band-logos') return out(200, logos(ru, price, all, await posts));
  const w = /^[a-z0-9-]{2,60}$/.test(id) && all.find(x => x.id === id);
  return w ? out(200, await caseOf(w, all, ru, price, await posts)) : out(404, gone(ru), 'public, s-maxage=30');
 } catch (e) { console.error('pages', e && e.message); res.setHeader('Retry-After', '60'); return out(503, gone(ru), 'no-store'); }
};
