/* cookiekiller® - article markup. One renderer for the server (api/blog.js) and the live preview in the admin,
   so what you see while writing is exactly what gets published.
   Everything is escaped first; only the markup below becomes HTML, and links are limited to safe protocols.

   ## Heading · ### Subheading · **bold** · *italic* · [text](url) · ``` block ``` · - list · 1. list · - [ ] checklist
   > quote · !> tip · --- · | table | · ![alt](url "caption") (several in a row = gallery)
   :::compare  two images  :::  (before / after) · a YouTube link alone on a line = video
   {{price:band-logo}} = current price from the price list */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.CKmd = make(); })(typeof self !== 'undefined' ? self : this, function () {
 'use strict';
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
 const safeUrl = u => { u = String(u || '').trim(); return /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(u) ? u : ''; };
 const imgUrl = u => { u = String(u || '').trim(); return /^(https:\/\/|\/(?!\/))/i.test(u) ? u : ''; };
 const TR = {а:'a',б:'b',в:'v',г:'g',ґ:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',і:'i',ї:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
 const slug = (s, max) => String(s || '').toLowerCase().replace(/[а-яёґії]/g, c => TR[c] == null ? c : TR[c]).normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').slice(0, max || 80).replace(/^-+|-+$/g, '');
 const plain = s => String(s || '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`#>|]|:::\w*|- \[[ x]\]/g, ' ').replace(/\s+/g, ' ').trim();

 const IMG = /^!\[([^\]]*)\]\(\s*(\S+?)(?:\s+"([^"]*)")?\s*\)$/;
 const YT = /^https:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})\S*$/;

 const inline = (s, o) => {
  const keep = [], stash = h => `\u0001${keep.push(h) - 1}\u0001`;
  s = String(s).replace(/\u0001/g, '');
  s = s.replace(/\{\{price:([a-z-]+)\}\}/g, (m, k) => esc(o.price ? o.price(k) || '' : m));
  s = s.replace(/`([^`]+)`/g, (m, c) => stash(`<code>${esc(c)}</code>`));
  s = s.replace(/\[([^\]]+)\]\(\s*([^)\s]+)\s*\)/g, (m, t, u) => {
   const h = safeUrl(u); if (!h) return t;
   const out = /^https?:/i.test(h) && !(o.site && h.indexOf(o.site) === 0);
   return stash(`<a href="${esc(h[0] === '#' ? (o.path || '') + h : h)}"${out ? ' target="_blank" rel="noopener"' : ''}>${emph(esc(t))}</a>`); });
  return emph(esc(s)).replace(/\u0001(\d+)\u0001/g, (m, i) => keep[+i]);
 };
 const emph = s => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![\w*])/g, '$1<em>$2</em>');
 const figure = (m, cls) => { const u = imgUrl(m[2]); return u ? `<figure${cls ? ` class="${cls}"` : ''}><img src="${esc(u)}" alt="${esc(m[1])}" loading="lazy" decoding="async">${m[3] ? `<figcaption>${esc(m[3])}</figcaption>` : ''}</figure>` : ''; };

 /* slanted display type: every word leans on its own baseline, so each line of a long title starts at the same left edge */
 const lean = h => String(h).split(/(<[^>]+>)/).map(x => x[0] === '<' ? x : x.replace(/\S+/g, w => `<span class="sk">${w}</span>`)).join('');

 /* → {html, toc: [{id, t}], words, images} */
 const render = (src, opt) => {
  const o = opt || {}, L = String(src || '').replace(/\r\n?/g, '\n').split('\n'), out = [], toc = [], ids = {}, images = [];
  const id = t => { let b = slug(plain(t), 60) || 's', n = b, i = 2; while (ids[n]) n = `${b}-${i++}`; ids[n] = 1; return n; };
  const pic = l => { const m = l.trim().match(IMG); if (m && imgUrl(m[2])) images.push(imgUrl(m[2])); return m; };
  const starts = l => /^(#{2,3} |[-*] |\d+[.)] |> ?|!> |:::|```|---+$|\|)/.test(l) || IMG.test(l.trim()) || YT.test(l.trim());
  let i = 0;
  while (i < L.length) {
   const l = L[i], tl = l.trim(); let m;
   if (!tl) { i++; continue; }
   if ((m = tl.match(/^(#{2,3}) (.+)$/))) { const a = id(m[2]); if (m[1].length === 2) toc.push({id: a, t: plain(m[2])}); const h = inline(m[2], o); out.push(m[1].length === 2 ? `<h2 id="${a}">${lean(h)}</h2>` : `<h3 id="${a}">${h}</h3>`); i++; continue; }
   if (/^---+$/.test(tl)) { out.push('<hr>'); i++; continue; }
   if (/^```/.test(tl)) { const c = []; i++; while (i < L.length && !/^```/.test(L[i].trim())) c.push(L[i++]); i++; out.push(`<pre tabindex="0">${esc(c.join('\n'))}</pre>`); continue; }
   if (/^:::compare/.test(tl)) { const f = []; i++; while (i < L.length && L[i].trim() !== ':::') { const p = pic(L[i]); if (p) f.push(figure(p)); i++; } i++; out.push(`<div class="cmp">${f.slice(0, 2).join('')}</div>`); continue; }
   if (/^:::/.test(tl)) { i++; continue; }
   if (IMG.test(tl)) { const f = []; while (i < L.length && IMG.test(L[i].trim())) f.push(pic(L[i++])); out.push(f.length > 1 ? `<div class="gal">${f.map(x => figure(x)).join('')}</div>` : figure(f[0], 'wide')); continue; }
   if ((m = tl.match(YT))) { out.push(`<div class="yt"><a href="https://www.youtube.com/watch?v=${m[1]}" data-yt="${m[1]}" target="_blank" rel="noopener"><span>▶</span> YouTube</a></div>`); i++; continue; }
   if (tl[0] === '|') { const r = []; while (i < L.length && L[i].trim()[0] === '|') r.push(L[i++].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
    const sep = r[1] && r[1].every(c => /^:?-{2,}:?$/.test(c)), head = sep ? r[0] : null, body = sep ? r.slice(2) : r;
    out.push(`<div class="tbl" tabindex="0"><table>${head ? `<thead><tr>${head.map(c => `<th scope="col">${inline(c, o)}</th>`).join('')}</tr></thead>` : ''}<tbody>${body.map(x => `<tr>${x.map(c => `<td>${inline(c, o)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
   if (/^!> /.test(tl)) { const p = []; while (i < L.length && /^!> /.test(L[i].trim())) p.push(L[i++].trim().slice(3)); out.push(`<aside class="tip">${inline(p.join(' '), o)}</aside>`); continue; }
   if (/^>/.test(tl)) { const p = []; while (i < L.length && /^>/.test(L[i].trim())) p.push(L[i++].trim().replace(/^> ?/, '')); out.push(`<blockquote>${lean(inline(p.join(' '), o))}</blockquote>`); continue; }
   if (/^[-*] /.test(tl)) { const p = []; let chk = false; while (i < L.length && /^[-*] /.test(L[i].trim())) { let t = L[i++].trim().slice(2); const c = t.match(/^\[[ x]\] (.*)$/); if (c) { chk = true; t = c[1]; } p.push(`<li>${inline(t, o)}</li>`); } out.push(`<ul${chk ? ' class="chk"' : ''}>${p.join('')}</ul>`); continue; }
   if (/^\d+[.)] /.test(tl)) { const p = []; while (i < L.length && /^\d+[.)] /.test(L[i].trim())) p.push(`<li>${inline(L[i++].trim().replace(/^\d+[.)] /, ''), o)}</li>`); out.push(`<ol>${p.join('')}</ol>`); continue; }
   const p = [tl]; i++; while (i < L.length && L[i].trim() && !starts(L[i].trim())) p.push(L[i++].trim());
   out.push(`<p>${inline(p.join(' '), o)}</p>`);
  }
  return {html: out.join('\n'), toc, words: plain(src).split(' ').filter(Boolean).length, images};
 };
 return {render, inline: (s, o) => inline(s, o || {}), lean, esc, slug, plain};
});
