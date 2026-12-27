/* POST /api/event - anonymous counters: page views, the clicks that lead to a brief, where an unsent brief stopped, failed sends, the checklist score.
   No cookies, no IDs, no IP stored, nothing a visitor typed. A new name goes here, into the check in supabase/events.sql and into the privacy policy (js/legal.js).
   Needs the table from supabase/events.sql; until it exists the endpoint quietly does nothing. */
const {rest} = require('./_site');
const NAMES = new Set(['view', 'cta', 'brief_open', 'brief_step', 'brief_fail', 'lead', 'quiz_done', 'telegram', 'instagram', 'email', 'case_open']);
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
