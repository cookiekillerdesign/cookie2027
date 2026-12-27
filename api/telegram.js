/* /api/telegram has two callers.
   1. The admin (signed in, checked in Supabase): POST {do: 'status' | 'link' | 'test'}.
   2. Telegram itself: messages written to the bot, signed with our secret header. «Старт» with the code from the admin links the chat. */
const T = require('./_telegram'), {isAdmin} = require('./_site');

const fromTelegram = async m => {
 if (!m || !m.chat || m.chat.type !== 'private') return;
 const chat = String(m.chat.id), key = (/^\/start\s+(\S+)$/.exec(m.text || '') || [])[1], mine = await T.chatId(true);
 if (key && T.goodCode(key)) { await T.setHook(chat); T.remember(chat); return T.send(chat, '<b>Готово, бот подключён.</b>\n\nСюда будут приходить заявки с сайта. Если база перестанет отвечать, тоже напишу.'); }
 if (chat === mine) return T.send(chat, 'Я на связи. Новые заявки придут сюда сами.');
 return T.send(chat, 'This is a service bot. To order a design, write to @cookiekiller_design\n\nЭто служебный бот. Чтобы заказать дизайн, напиши @cookiekiller_design');
};

module.exports = async (req, res) => {
 const out = (code, body) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(body)); };
 if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return out(405, {ok: false}); }
 let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
 b = b && typeof b === 'object' ? b : {};

 const sig = req.headers['x-telegram-bot-api-secret-token'];
 if (sig) {
  if (!T.token() || !T.same(sig, T.hookKey())) return out(401, {ok: false});
  try { await fromTelegram(b.message); } catch (e) { console.error('telegram hook', e && e.message); }
  return out(200, {ok: true});                                             // always 200: Telegram would repeat the same message for hours
 }

 try { if (!await isAdmin(req.headers.authorization)) return out(401, {ok: false}); } catch (e) { return out(503, {ok: false, why: 'db'}); }
 if (!T.token()) return out(200, {ok: true, step: 'token'});
 try {
  const me = await T.call('getMe'), chat = await T.chatId(true), state = {ok: true, step: chat ? 'ready' : 'link', bot: me.username};
  if (b.do === 'link') { await T.setHook(chat); return out(200, {...state, url: `https://t.me/${me.username}?start=${T.code(T.hour())}`}); }
  if (b.do === 'test') return out(200, {...state, sent: chat ? await T.tell(...T.lead(T.SAMPLE)) : false});
  return out(200, state);
 } catch (e) {
  console.error('telegram', e && e.message);
  return out(200, {ok: false, step: e.status === 401 || e.status === 404 ? 'bad-token' : 'silent', blocked: e.status === 403});
 }
};
