/* POST /api/event - anonymous counters: page views and the clicks that lead to a brief. No cookies, no IDs, no IP stored.
   Needs the table from supabase/events.sql; until it exists the endpoint quietly does nothing. */
const {rest} = require('./_site');
const NAMES = new Set(['view', 'cta', 'brief_open', 'lead', 'telegram', 'instagram', 'email', 'case_open']);
const S = (v, n) => String(v == null ? '' : v).replace(/[^\p{L}\p{N}\s./_:-]/gu, '').trim().slice(0, n);
module.exports = async (req, res) => {
 res.statusCode = 204; res.setHeader('Cache-Control', 'no-store');
 let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
 if (req.method === 'POST' && b && NAMES.has(b.name)) {
  const row = {name: b.name, page: S(b.page, 120), detail: S(b.detail, 60), source: S(b.source, 60).toLowerCase(), lang: b.lang === 'ru' ? 'ru' : 'en'};
  try { await rest('events', {method: 'POST', headers: {'Content-Type': 'application/json', Prefer: 'return=minimal'}, body: JSON.stringify(row)}); } catch (e) {}
 }
 res.end();
};
