/* Moves every address on the static pages (canonical, hreflang, Open Graph, structured data) to another domain.
   Run once for a new domain:  node tools/set-domain.js https://cookiekiller.online
   and change SITE in api/_site.js: that moves the blog, the generated pages, the sitemap and robots.txt. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const to = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/.test(to)) { console.error('Usage: node tools/set-domain.js https://cookiekiller.online'); process.exit(1); }
for (const f of ['index', 'work', 'about', 'labels', 'contact'].map(n => path.join(root, n + '.html'))) {
 const s = fs.readFileSync(f, 'utf8'), from = (s.match(/<link rel="canonical" href="(https:\/\/[^/"]+)/) || [])[1];
 if (!from) throw new Error('no canonical in ' + f);
 const n = s.split(from).length - 1; fs.writeFileSync(f, s.split(from).join(to)); console.log(path.basename(f), from, '→', to, n);
}
