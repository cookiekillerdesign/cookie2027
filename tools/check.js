/* Quick self-check before a merge:  node tools/check.js
   Static pages against api/_copy.js, the Russian twins, new pages, structured data, titles, links and long dashes. Needs no network and no packages. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'); process.chdir(root); process.env.VERCEL_ENV = 'preview';
global.fetch = async () => { throw new Error('offline'); };
const {META} = require('../api/_copy'), {pricer, SERVICES, SITE} = require('../api/_site'), pages = require('../api/pages'), ru = require('../api/ru'), blog = require('../api/blog'), sitemap = require('../api/sitemap');
const call = (fn, query, url) => new Promise(done => fn({query, url: url || '/', method: 'GET'}, {statusCode: 200, setHeader() {}, end(b) { done({code: this.statusCode, html: String(b)}); }}));
const bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
const un = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'"), get = (h, re) => un((h.match(re) || [, ''])[1]);
const seen = new Map(), links = new Set();
const inspect = (name, h, lang) => {
 const t = get(h, /<title>([^<]*)/), d = get(h, /<meta name="description" content="([^"]*)/), h1 = h.match(/<h1[\s>]/g) || [];
 ok(t && t.length <= 72, `${name}: title ${t.length}`); ok(d.length >= 60 && d.length <= 170, `${name}: description ${d.length}`); ok(h1.length === 1, `${name}: ${h1.length} h1`);
 ok(!seen.has(t), `${name}: same title as ${seen.get(t)}`); seen.set(t, name);
 ok(get(h, /<html lang="([a-z]+)/) === lang, `${name}: lang`); ok(get(h, /<link rel="canonical" href="([^"]*)/) === SITE + name, `${name}: canonical ${get(h, /<link rel="canonical" href="([^"]*)/)}`);
 ok((h.match(/hreflang="/g) || []).length === 3, `${name}: hreflang`);
 [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].forEach(m => { try { JSON.parse(m[1]); } catch (e) { bad.push(`${name}: broken structured data`); } });
 const text = h.replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, ''); ok(!/—/.test(text), `${name}: long dash`); ok(!/\{\{|undefined|\[object/.test(text), `${name}: unfilled value`);
 [...text.matchAll(/href="(\/[^"#?]*)/g)].forEach(m => { if (!/\.(ico|svg|png|webmanifest)$/.test(m[1])) links.add(m[1]); else ok(require('fs').existsSync(require('path').join(__dirname, '..', m[1])), `${name}: no file ${m[1]}`); });
};
(async () => {
 const price = pricer({}, false), fill = s => s.replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => price(k)), html = {};
 for (const [p, f] of Object.entries({'/': 'index', '/work': 'work', '/about': 'about', '/labels': 'labels', '/contact': 'contact'})) {
  const en = fs.readFileSync(f + '.html', 'utf8'), r = await call(ru, {p: f}), url = p === '/' ? '/ru' : '/ru' + p;
  ok(get(en, /<title>([^<]*)/) === fill(META[p].en[0]) && get(en, /<meta name="description" content="([^"]*)/) === fill(META[p].en[1]), `${p}: title or description differs from api/_copy.js`);
  ok(r.code === 200, `${url}: ${r.code}`); html[p] = en; html[url] = r.html; inspect(p, en, 'en'); inspect(url, r.html, 'ru');
 }
 for (const [q, l] of [['', 'en'], ['/ru', 'ru']]) for (const p of ['prices', 'band-logos', 'case']) { const id = p === 'case' ? 'darkstructure' : '', url = q + (id ? '/work/' + id : '/' + p), r = await call(pages, {p, id, lang: l}); ok(r.code === 200, `${url}: ${r.code}`); inspect(url, r.html, l); }
 for (const p of require('../supabase/blog.seed.json').filter(x => x.status !== 'idea')) for (const [l, s, b] of [['en', p.slug, '/blog/'], ['ru', p.slug_r, '/ru/blog/']]) { const r = await call(blog, {lang: l, slug: s}); ok(r.code === 200, `${b + s}: ${r.code}`); inspect(b + s, r.html, l); }
 const map = (await call(sitemap, {})).html, known = new Set([...map.matchAll(/<loc>([^<]*)/g)].map(m => m[1].replace(SITE, '') || '/'));
 require('../api/_cases.js').ids.forEach(id => ['/work/', '/ru/work/'].forEach(x => known.add(x + id)));   // cases published in the admin with the author's text from the project
 [...links].filter(x => !/\.(svg|webp|jpg|xml|css|js|woff2)$/.test(x)).forEach(x => ok(known.has(x), 'link to a page that is not in the sitemap: ' + x));
 console.log(bad.length ? bad.join('\n') : 'All good', `\n${seen.size} pages, ${known.size} addresses in the sitemap, ${links.size} internal links, ${Object.keys(SERVICES).length} prices`); process.exit(bad.length ? 1 : 0);
})();
