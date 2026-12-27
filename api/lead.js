/* POST /api/lead - a brief or a label audit request. Saves it to Supabase (table briefs, same row-level rules as the browser has) and pings Telegram.
   Telegram is optional: set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel → Settings → Environment Variables. Without them leads are only saved. */
const {rest, SITE} = require('./_site');
const S = (v, n) => String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, n);

const clean = b => ({who: S(b.who, 40), what: (Array.isArray(b.what) ? b.what : []).slice(0, 10).map(x => S(x, 40)).filter(Boolean), when: S(b.when, 40), budget: S(b.budget, 40),
 about: S(b.about, 4000), name: S(b.name, 120), contact: S(b.contact, 200), lang: b.lang === 'ru' ? 'ru' : 'en'});

/* a message to Cookie; false when the bot is not set up */
const tell = async text => {
 const {TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat} = process.env; if (!token || !chat) return false;
 const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({chat_id: chat, text, disable_web_page_preview: true}), signal: AbortSignal.timeout(4000)});
 if (!res.ok) throw new Error('telegram ' + res.status);
 return true;
};
const ping = async (r, lost) => {
 const text = [r.what.includes('audit') ? 'Новый запрос аудита' : 'Новый бриф', lost && 'База не отвечает: в админке этой заявки нет, она только здесь.', '', r.name, r.contact, [r.who, r.what.join(', ')].filter(Boolean).join(' · '), r.when && 'Когда: ' + r.when, r.budget && 'Бюджет: ' + r.budget, '', r.about, '', SITE + '/admin'].filter(x => x !== false && x !== undefined).join('\n').replace(/\n{3,}/g, '\n\n').slice(0, 4000);
 return tell(text);
};

module.exports = async (req, res) => {
 const out = (code, body) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(body)); };
 if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return out(405, {ok: false}); }
 let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
 if (!b || typeof b !== 'object') return out(400, {ok: false});
 if (S(b.hp, 10)) return out(200, {ok: true});                                // a bot filled the hidden field: thank it and forget it
 const row = clean(b); if (!row.name || row.contact.length < 3 || !row.what.length) return out(400, {ok: false});
 try { await rest('briefs', {method: 'POST', headers: {'Content-Type': 'application/json', Prefer: 'return=minimal'}, body: JSON.stringify(row)}); }
 catch (e) { console.error('lead', e && e.message); let sent = false; try { sent = await ping(row, true); } catch (x) { console.error('lead ping', x && x.message); }
  return sent ? out(200, {ok: true}) : out(502, {ok: false}); }   // the lead reached Telegram at least; otherwise the browser tries the database itself
 try { await ping(row); } catch (e) { console.error('lead ping', e && e.message); }     // the lead is safe already; a silent Telegram must not look like a failure
 return out(200, {ok: true});
};
module.exports.tell = tell;
