/* /ru, /ru/work, /ru/about, /ru/labels, /ru/contact: the static English page with its own Russian dictionary (const RU = {…} inside the page)
   put into the HTML on the server. Search engines get a real Russian page with its own address, title and hreflang, and the page file stays the only source. */
const fs = require('fs'), path = require('path');
const {SITE, pricing} = require('./_site');
const {loc, send, CACHE} = require('./_layout');
const {META} = require('./_copy');
const {esc} = require('../js/md.js');

const PAGES = {index: '/', work: '/work', about: '/about', labels: '/labels', contact: '/contact'};
const LINK = /href="\/(work|about|labels|contact|prices|band-logos|blog|privacy|cookies|terms)?(?=["?#])/g;

/* replace what is inside every [data-i] element; the closing tag is found by counting tags of the same name */
const fillIn = (html, words, raw) => {
 let out = '', at = 0; const open = /<([a-z][a-z0-9]*)\b([^>]*\bdata-i="([^"]+)"[^>]*)>/g;
 for (let m; (m = open.exec(html));) {
  const [tag, name, attrs, key] = m, from = m.index + tag.length; if (m.index < at || words[key] === undefined) continue;
  const same = new RegExp(`<(/?)${name}\\b[^>]*>`, 'g'); same.lastIndex = from; let depth = 1, end = -1;
  for (let t; (t = same.exec(html));) { depth += t[1] ? -1 : 1; if (!depth) { end = t.index; break; } }
  if (end < 0) continue;
  out += html.slice(at, from) + (raw || /\bdata-html\b/.test(attrs) ? words[key] : esc(words[key])); at = open.lastIndex = end;
 }
 return out + html.slice(at);
};

const render = (name, prices) => {
 const p = PAGES[name], url = loc(p, true); let html = fs.readFileSync(path.join(process.cwd(), name + '.html'), 'utf8');
 const dict = html.match(/const RU = (\{[\s\S]*?\});\n/); if (!dict) throw new Error(name + ': no RU');
 const words = Function('"use strict";return ' + dict[1])();                 // our own file, never user input
 Object.entries(prices || {}).forEach(([k, v]) => { if (v && v.ru && words[k] !== undefined) words[k] = v.ru; });
 const body = html.indexOf('<body'), end = html.indexOf('<script', html.indexOf('</footer>') > 0 ? html.indexOf('</footer>') : html.indexOf('</main>'));
 const [title, desc] = META[p].ru, attr = (h, a, v) => h.replace(new RegExp(`(<meta ${a} content=")[^"]*`), (m, x) => x + esc(v));
 let head = html.slice(0, body).replace('<html lang="en"', '<html lang="ru" data-loc="ru"').replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/">')
  .replace(/<title>[^<]*/, '<title>' + esc(title)).replace(/(<link rel="canonical" href=")[^"]*/, '$1' + SITE + url);
 for (const a of ['name="description"', 'property="og:description"', 'name="twitter:description"']) head = attr(head, a, desc);
 for (const a of ['property="og:title"', 'name="twitter:title"', 'property="og:image:alt"']) head = attr(head, a, title);
 head = attr(head, 'property="og:url"', SITE + url).replace('<meta property="og:site_name"', '<meta property="og:locale" content="ru_RU">\n<meta property="og:site_name"').replace('type/onest-var.woff2" as="font"', 'type/onest-var-cyr.woff2" as="font"').replace('<link rel="preload" href="type/antonck-lat.woff2" as="font" type="font/woff2" crossorigin>', '<link rel="preload" href="type/antonck-lat.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="type/antonck-cyr.woff2" as="font" type="font/woff2" crossorigin>');
 let main = fillIn(html.slice(body, end), words, name === 'work');
 if (name === 'work') main = main.replace('<span id="h1t">THE MENU</span>', '<span id="h1t">МЕНЮ</span>');
 main = main.replace(LINK, (m, x) => 'href="/ru' + (x ? '/' + x : '')).replace(/href="#/g, `href="${url}#`)
  .replace(/data-ia="([^"]+)" alt="[^"]*"/g, (m, k) => words[k] ? `data-ia="${k}" alt="${esc(words[k])}"` : m)
  .replace(/data-ph="([^"]+)" placeholder="[^"]*"/g, (m, k) => words[k] ? `data-ph="${k}" placeholder="${esc(words[k])}"` : m);
 return head + main + html.slice(end);
};

module.exports = async (req, res) => {
 const q = req.query || Object.fromEntries(new URL(req.url, SITE).searchParams), name = Object.hasOwn(PAGES, q.p || '') ? q.p : 'index';
 try { return send(res, true, 200, render(name, name === 'labels' ? await pricing() : null), CACHE); }
 catch (e) { console.error('ru', e && e.message); res.statusCode = 307; res.setHeader('Location', PAGES[name]); res.setHeader('Cache-Control', 'no-store'); return res.end(); }   // never a dead end: the English page
};
