/* Shared by the blog, the generated pages and the sitemap. SITE is the public address; to move to another domain run
   tools/set-domain.js and change it here (or set SITE_URL in Vercel → Settings → Environment Variables). */
const URL_ = 'https://ivvxdftcemutnjlcznnz.supabase.co';
const KEY = 'sb_publishable_VB4r5poYUbmdUVyTigRYFg_mVdjt7sD';   // publishable key, same as js/sb.js: RLS guards the data
const SITE = (process.env.SITE_URL || 'https://cookiekiller.online').replace(/\/+$/, '');
const {fillIn} = require('./_cases');
const PROD = process.env.VERCEL_ENV === 'production';

const rest = async (q, o = {}) => {
 const r = await fetch(`${URL_}/rest/v1/${q}`, {...o, headers: {apikey: KEY, ...o.headers}, signal: AbortSignal.timeout(6000)});
 if (!r.ok) { const e = new Error('supabase ' + r.status); e.status = r.status; throw e; }
 return o.method === 'POST' ? null : r.json();
};

/* is this browser session the site's admin? Supabase checks the signature, the answer comes from the same is_admin() the tables use */
const isAdmin = async auth => {
 if (!/^Bearer \S{20,}$/.test(auth || '')) return false;
 const r = await fetch(`${URL_}/rest/v1/rpc/is_admin`, {method: 'POST', headers: {apikey: KEY, Authorization: auth, 'Content-Type': 'application/json'}, body: '{}', signal: AbortSignal.timeout(6000)});
 if (r.status === 401 || r.status === 403) return false;
 if (!r.ok) throw new Error('supabase ' + r.status);
 return (await r.json()) === true;
};

/* Articles from content/blog (built by tools/build-blog.js). Previews also show the scheduled ones,
   so the design can be checked before their day comes. */
const FILE = require('../supabase/blog.seed.json').filter(p => p.status === 'published');
const seed = () => { const t = new Date().toISOString(); return FILE.filter(p => p.published_at <= t || !PROD).map(p => ({...p, updated_at: null})); };   // previews show scheduled articles too
/* Articles live in the project file until the admin has them. As soon as one of them is published from the database, the database is the only source,
   so unpublishing or deleting an article in the admin really takes it off the site. */
const inFile = new Set(FILE.map(p => p.slug)), adopted = rows => rows.some(p => inFile.has(p.slug) || (p.old_slugs || []).some(x => inFile.has(x)));
const order = L => L.sort((a, b) => (b.pinned === true) - (a.pinned === true) || (a.published_at < b.published_at ? 1 : -1));

const LIGHT = 'id,slug,slug_r,old_slugs,cat,title,title_r,lead,lead_r,cover_url,cover_alt,cover_alt_r,service,works,pinned,published_at,updated_at';
const now = () => encodeURIComponent(new Date().toISOString());
/* light list for the index, related posts, feeds and the sitemap */
const list = async () => {
 let rows = null, err = null;
 try { rows = await rest(`posts?select=${LIGHT}&status=eq.published&published_at=lte.${now()}&order=pinned.desc,published_at.desc&limit=500`); } catch (e) { err = e; }
 if (!rows && PROD && err.status !== 404) { console.error('list', err.message); return Object.assign(order(seed()), {down: true}); }   // the database is silent: the articles from the project file stay online
 rows = rows || [];                                   // 404 = the table is not created yet
 return adopted(rows) ? rows : order(rows.concat(seed().filter(p => !rows.some(r => r.slug_r === p.slug_r))));
};
const full = async p => {
 if (p.body !== undefined) return p;                  // seed rows are already complete
 const r = await rest(`posts?select=*&id=eq.${encodeURIComponent(p.id)}&status=eq.published&limit=1`);
 return r[0] || null;
};
const has = (p, ru) => !!(ru ? p.title_r : p.title) && !!(ru ? p.lead_r : p.lead);
const pathOf = (p, ru) => ru ? `/ru/blog/${p.slug_r}` : `/blog/${p.slug}`;

/* services an article can lead to: brief form presets + price list keys (settings.pricing overrides the built-in amounts) */
const SERVICES = {
 'band-logo':     {k: 'a1p', p: ['€200', '200 €'],     who: 'artists', what: 'logo',     n: ['Band logo', 'Логотип группы'], page: '/band-logos'},
 'cover':         {k: 'a2p', p: ['€120', '120 €'],     who: 'artists', what: 'cover',    n: ['Cover art', 'Обложка']},
 'canvas':        {k: 'a8p', p: ['€70', '70 €'],       who: 'artists', what: 'canvas',   n: ['Spotify Canvas', 'Spotify Canvas']},
 'poster':        {k: 'a3p', p: ['€90', '90 €'],       who: 'artists', what: 'poster',    n: ['Gig poster', 'Афиша']},
 'merch':         {k: 'a4p', p: ['€150', '150 €'],     who: 'artists', what: 'merch',    n: ['Merch design', 'Дизайн мерча']},
 'release-kit':   {k: 'a5p', p: ['€450', '450 €'],     who: 'artists', what: 'release',    n: ['Release kit', 'Комплект к релизу']},
 'single':        {k: 'p1p', p: ['€250', '250 €'],     who: 'artists', what: 'release',  n: ['Single', 'Сингл']},
 'turnkey':       {k: 'p3p', p: ['€2,990', '2 990 €'], who: 'artists', what: 'identity', n: ['Artist turnkey', 'Артист под ключ']},
 'artist-identity': {k: 'a6p', p: ['€1,490', '1 490 €'], who: 'artists', what: 'identity', n: ['Artist identity', 'Айдентика артиста']},
 'artist-site':   {k: 'a7p', p: ['€1,900', '1 900 €'], who: 'artists', what: 'site',     n: ['Artist website', 'Сайт артиста']},
 'logo':          {k: 'b1p', p: ['€200', '200 €'],     who: 'brands',  what: 'logo',     n: ['Logo', 'Логотип']},
 'social-kit':    {k: 'b2p', p: ['€250', '250 €'],     who: 'brands',  what: 'identity', n: ['Social media kit', 'Пакет для соцсетей']},
 'packaging':     {k: 'b3p', p: ['€390', '390 €'],     who: 'brands',  what: 'identity', n: ['Packaging / label', 'Упаковка / этикетка']},
 'landing':       {k: 'b4p', p: ['€790', '790 €'],     who: 'brands',  what: 'site',     n: ['Landing page', 'Лендинг']},
 'branding':      {k: 'b5p', p: ['€1,490', '1 490 €'], who: 'brands',  what: 'identity', n: ['Branding', 'Брендинг']},
 'site':          {k: 'b6p', p: ['€1,690', '1 690 €'], who: 'brands',  what: 'site',     n: ['Multi-page website', 'Многостраничный сайт']},
 'product':       {k: 'b7p', p: ['€2,400', '2 400 €'], who: 'brands',  what: 'product',  n: ['Digital product', 'Цифровой продукт']},
 'subscription':  {k: 'pl1-cost', p: ['€990', '990 €'], who: '', what: 'unsure', month: true, n: ['Design subscription', 'Дизайн по подписке']},
 'subscription-full': {k: 'pl2-cost', p: ['€2,490', '2 490 €'], who: 'brands', what: 'unsure', month: true, n: ['The Full Oven', 'The Full Oven']},
};
const AMT = /€\s?[\d][\d\s.,\u00a0]*|[\d][\d\s.,\u00a0]*\s?€/;
const pricer = (pricing, ru) => k => { const s = SERVICES[k]; if (!s) return '';
 const o = pricing && pricing[s.k] && pricing[s.k][ru ? 'ru' : 'en'], m = o && String(o).replace(/<[^>]+>/g, '').match(AMT);
 return (m ? m[0] : s.p[ru ? 1 : 0]).trim(); };
const pricing = async () => { try { const r = await rest('settings?select=value&key=eq.pricing'); return (r[0] && r[0].value) || {}; } catch (e) { return {}; } };

/* portfolio: what is published in the admin, in its order. Previews without a database fall back to the starter list. */
const WORK = 'id,a,f,t,k,kr,d,dr,img_url,thumb_url,gallery,link,year,story,updated_at';
const seedWorks = () => require('../supabase/works.seed.json').map(w => ({...w, img_url: `/work/${w.img}.webp`, thumb_url: `/work/${w.img}s.webp`, gallery: [], link: '', year: null, story: {}}));
const works = async () => { try { return (await rest(`works?select=${WORK}&published=eq.true&order=sort`)).map(fillIn); } catch (e) { if (PROD) throw e; return seedWorks(); } };

module.exports = {SITE, PROD, rest, isAdmin, list, full, has, pathOf, SERVICES, pricer, pricing, works};
