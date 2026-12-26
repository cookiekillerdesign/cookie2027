/* content/blog/*.md + ideas.txt → supabase/blog.seed.json (what the blog shows until the admin has these articles; the admin imports the same file). `at:` = publication date, a future one = scheduled. Run: node tools/build-blog.js */
const fs = require('fs'), path = require('path'), md = require('../js/md.js'), dir = path.join(__dirname, '../content/blog'), out = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()) {
 const [head, en, ru, fq] = fs.readFileSync(path.join(dir, f), 'utf8').split(/^=== (?:EN|RU|FAQ)\n/m), h = {};
 head.split('\n').forEach(l => { const m = l.match(/^(\w+):\s*(.*)$/); if (m) h[m[1]] = m[2].trim(); });
 const part = s => { const m = s.match(/^# (.+)\n> (.+)\n([\s\S]*)$/); if (!m) throw new Error(f + ': bad header'); return {title: m[1].trim(), lead: m[2].trim(), body: m[3].trim()}; };
 const a = part(en), b = part(ru), faq = []; let cur = {};
 fq.split('\n').forEach(l => { const m = l.match(/^(QR|AR|Q|A): (.+)$/); if (!m) return; if (m[1] === 'Q') faq.push(cur = {}); cur[m[1].toLowerCase()] = m[2].trim(); });
 const n = f.replace(/\.md$/, '');
 out.push({slug: h.slug, slug_r: h.slug_r, status: 'published', published_at: new Date(h.at).toISOString(), cat: h.cat, title: a.title, title_r: b.title, lead: a.lead, lead_r: b.lead, body: a.body, body_r: b.body, faq,
  seo: {t: h.seo_t, tr: h.seo_tr, d: '', dr: '', q: h.seo_q, qr: h.seo_qr}, cover_url: `/work/blog/${n}.webp`, og_url: `/work/blog/${n}-og.jpg`, cover_alt: h.cover_alt, cover_alt_r: h.cover_alt_r,
  service: h.service || '', works: (h.works || '').split(',').map(x => x.trim()).filter(Boolean), pinned: h.pinned === 'true', old_slugs: []});
}
/* checks: no long dashes, every internal link and price key exists, both languages have the same structure */
const urls = new Set(out.flatMap(p => ['/blog/' + p.slug, '/ru/blog/' + p.slug_r]).concat(['/band-logos', '/prices', '/labels', '/work', '/work/des-champs', '/contact'].flatMap(p => [p, '/ru' + p]))), {SERVICES} = require('../api/_site.js');
out.forEach(p => { const all = JSON.stringify(p); if (/[—–]/.test(all)) throw new Error(p.slug + ': long dash');
 [...all.matchAll(/\]\((\/[^)]+)\)/g)].forEach(m => { if (!urls.has(m[1])) throw new Error(p.slug + ': link ' + m[1]); });
 [...all.matchAll(/\{\{price:([^}]+)\}\}/g)].forEach(m => { if (!SERVICES[m[1]]) throw new Error(p.slug + ': price ' + m[1]); });
 if (p.service && !SERVICES[p.service]) throw new Error('service ' + p.service);
 const A = md.render(p.body, {}), B = md.render(p.body_r, {}); if (A.toc.length !== B.toc.length) throw new Error(p.slug + ': EN/RU differ');
 console.log(p.slug.padEnd(40), A.words, B.words); });
fs.readFileSync(path.join(dir, 'ideas.txt'), 'utf8').trim().split('\n').forEach(l => { const [cat, service, t, tr, q, qr] = l.split('|').map(x => x.trim());
 out.push({slug: md.slug(t, 70), slug_r: md.slug(tr, 70), status: 'idea', cat, title: t, title_r: tr, lead: '', lead_r: '', body: '', body_r: '', faq: [], seo: {t: '', tr: '', d: '', dr: '', q, qr}, cover_url: '', og_url: '', cover_alt: '', cover_alt_r: '', service, works: [], pinned: false, old_slugs: []}); });
const s = out.flatMap(p => [p.slug]), r = out.map(p => p.slug_r); if (new Set(s).size !== s.length || new Set(r).size !== r.length) throw new Error('duplicate slug');
fs.writeFileSync(path.join(__dirname, '../supabase/blog.seed.json'), JSON.stringify(out, null, 1)); console.log(out.length, 'rows');
