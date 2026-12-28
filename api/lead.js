/* POST /api/lead - a brief or a label audit request. Saves it to Supabase (table briefs, same row-level rules as the browser has) and pings Telegram.
   Telegram is optional (see _telegram.js). Until the bot is connected leads are only saved. */
const dns = require('dns').promises, {domainToASCII} = require('url');
const {rest} = require('./_site'), {tell, lead} = require('./_telegram'), contact = require('../js/contact.js');
const S = (v, n) => String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, n);

const clean = b => ({who: S(b.who, 40), what: (Array.isArray(b.what) ? b.what : []).slice(0, 10).map(x => S(x, 40)).filter(Boolean), when: S(b.when, 40), budget: S(b.budget, 40),
 about: S(b.about, 4000), name: S(b.name, 120), contact: S(b.contact, 200), lang: b.lang === 'ru' ? 'ru' : 'en'});

/* the browser waits 8 seconds for an answer, so a slow Telegram must not hold the visitor */
const within = (ms, p) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(no, ms, new Error('telegram is too slow')); })]).finally(() => clearTimeout(t)); };

/* can this domain receive mail at all? Only a clear "no" from DNS counts: a slow or broken answer must never cost a lead */
const noMail = async host => {
 const ask = f => within(1200, f), gone = e => ['ENOTFOUND', 'ENODATA'].includes(e && e.code), name = domainToASCII(host);
 if (!name) return true;
 try { const mx = await ask(dns.resolveMx(name)); return !mx.some(m => m.exchange && m.exchange !== '.'); }   // one empty record means "no mail here"
 catch (e) { if (!gone(e)) return false; }
 try { await ask(dns.resolve4(name)); return false; } catch (e) { return gone(e); }                             // no MX: mail may go to the site's own address
};

module.exports = async (req, res) => {
 const out = (code, body) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(body)); };
 if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return out(405, {ok: false}); }
 let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
 if (!b || typeof b !== 'object') return out(400, {ok: false});
 if (S(b.hp, 10)) return out(200, {ok: true});                                // a bot filled the hidden field: thank it and forget it
 const row = clean(b); if (!row.name || !row.contact || !row.what.length) return out(400, {ok: false});
 const c = contact(row.contact); if (!c.value) return out(422, {ok: false, why: c.why});   // a mistyped "gmial.com" the visitor insisted on still comes through
 if (c.value.includes('@', 1) && await noMail(c.value.split('@').pop())) return out(422, {ok: false, why: 'nomail'});
 row.contact = c.value;
 try { await rest('briefs', {method: 'POST', headers: {'Content-Type': 'application/json', Prefer: 'return=minimal'}, body: JSON.stringify(row)}); }
 catch (e) { console.error('lead', e && e.message); let sent = false; try { sent = await tell(...lead(row, true)); } catch (x) { console.error('lead ping', x && x.message); }
  return sent ? out(200, {ok: true}) : out(502, {ok: false}); }   // the lead reached Telegram at least; otherwise the browser tries the database itself
 try { await within(4800, tell(...lead(row))); } catch (e) { console.error('lead ping', e && e.message); }     // the lead is safe already; a silent Telegram must not look like a failure
 return out(200, {ok: true});
};
