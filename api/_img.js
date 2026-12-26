/* Pictures uploaded in the admin are up to 2400 px wide and carry no size in the database.
   - pic(): the same picture through Vercel's image resizer (vercel.json -> images), so a phone gets a phone-sized file;
   - probe(): the real width and height read from the first bytes of the file, so the page never jumps while it loads. */
const HOST = 'https://ivvxdftcemutnjlcznnz.supabase.co/storage/v1/object/public/';
const WIDTHS = [480, 640, 828, 1200, 1920];   // keep in step with images.sizes in vercel.json
const ON = !!process.env.VERCEL_ENV;
const small = u => ON && String(u).startsWith(HOST);
const at = (u, w) => `/_vercel/image?url=${encodeURIComponent(u)}&w=${w}&q=75`;
const srcset = (u, max) => small(u) ? WIDTHS.filter((w, i) => !max || w <= max || !i).map(w => `${at(u, w)} ${w}w`).join(', ') : '';

/* WebP header: VP8 (lossy), VP8L (lossless), VP8X (extended) */
const webp = b => { if (b.length < 30 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
 const t = b.toString('latin1', 12, 16);
 if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
 if (t === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1]; }
 return t === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : null; };
const known = new Map();   // file names carry a version stamp, so an answer never gets old
const probe = async u => {
 if (known.has(u)) return known.get(u);
 if (!String(u).startsWith(HOST)) return null;
 try {
  const r = await fetch(u, {headers: {Range: 'bytes=0-63'}, signal: AbortSignal.timeout(1500)});
  if (!r.ok || !r.body) return null;
  const rd = r.body.getReader(); let b = Buffer.alloc(0);
  while (b.length < 64) { const {done, value} = await rd.read(); if (done) break; b = Buffer.concat([b, Buffer.from(value)]); }
  rd.cancel().catch(() => {});
  const wh = webp(b); if (!wh) return null;
  const total = (r.headers.get('content-range') || '').split('/')[1] || r.headers.get('content-length') || '';
  const out = {w: wh[0], h: wh[1], id: `${total}:${b.subarray(0, 64).toString('hex')}`};
  known.set(u, out); return out;
 } catch (e) { return null; }   // no answer in time: the page goes out with the usual 16:9 hint
};
module.exports = {srcset, probe};
