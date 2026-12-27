/* /sitemap.xml and /robots.txt: built on request, so a new article is in the sitemap as soon as it is published */
const {SITE, list, has, pathOf, works} = require('./_site');
const {both, loc} = require('./_layout');
const x = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'}[c]));
module.exports = async (req, res) => {
 const f = (req.query && req.query.f) || new URL(req.url, SITE).searchParams.get('f');
 if (f === 'robots') {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.setHeader('Cache-Control', 'public, s-maxage=3600');
  return res.end(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE}/sitemap.xml\n`);
 }
 let posts = [], ok = true; try { posts = await list(); ok = !posts.down; } catch (e) { ok = false; }
 const u = (loc, alt, mod) => `<url><loc>${x(SITE + loc)}</loc>${mod ? `<lastmod>${x(String(mod).slice(0, 10))}</lastmod>` : ''}${(alt || []).map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${x(SITE + h)}"/>`).join('')}</url>`;
 const pair = (p, mod) => [u(p, both(p), mod), u(loc(p, true), both(p), mod)];
 const rows = ['/', '/band-logos', '/prices', '/labels', '/work', '/about', '/contact', '/privacy', '/cookies', '/terms'].flatMap(p => pair(p));
 try { (await works()).filter(w => w.d || w.dr || Object.values(w.story || {}).some(Boolean)).forEach(w => rows.push(...pair('/work/' + w.id, w.updated_at))); } catch (e) { ok = false; }   // cases with a text, same rule as noindex in api/pages.js
 const home = [['en', '/blog'], ['ru', '/ru/blog'], ['x-default', '/blog']];
 if (posts.some(p => has(p, false))) rows.push(u('/blog', home)); if (posts.some(p => has(p, true))) rows.push(u('/ru/blog', home));
 posts.forEach(p => { const en = has(p, false), ru = has(p, true), alt = en && ru ? [['en', pathOf(p, false)], ['ru', pathOf(p, true)], ['x-default', pathOf(p, false)]] : [];
  const mod = p.updated_at && p.updated_at > p.published_at ? p.updated_at : p.published_at;
  if (en) rows.push(u(pathOf(p, false), alt, mod)); if (ru) rows.push(u(pathOf(p, true), alt, mod)); });
 res.setHeader('Content-Type', 'application/xml; charset=utf-8');
 res.setHeader('Cache-Control', ok ? 'public, s-maxage=600, stale-while-revalidate=86400' : 'no-store');
 res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join('\n')}\n</urlset>\n`);
};
