/* Cookie's Telegram bot: new leads and "the database is down" alerts.
   One secret is needed: TELEGRAM_BOT_TOKEN in Vercel → Settings → Environment Variables. The chat is linked with one tap in the admin (Настройки → Telegram)
   and is kept by Telegram itself, inside the bot's webhook address, so alerts still arrive when Supabase is down. TELEGRAM_CHAT_ID, if set, wins. */
const {createHmac, timingSafeEqual} = require('crypto');
const {SITE} = require('./_site');
require('dns').setDefaultResultOrder('ipv4first');   // the very first live request hung until the timeout; a dead IPv6 route to Telegram is the usual reason

const token = () => (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const HOOK = SITE + '/api/telegram';
const esc = s => String(s == null ? '' : s).replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]));

/* A silent connection is tried once more on a fresh socket. For a message this can mean a rare double, never a lost lead. An answer from Telegram, even a refusal, is final. */
const post = async (method, body, tries = 2) => { for (;;) try { return await fetch(`https://api.telegram.org/bot${token()}/${method}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body), signal: AbortSignal.timeout(2200)}); } catch (e) { if (!--tries) throw e; } };
const call = async (method, body = {}) => {
 const r = await post(method, body), j = await r.json().catch(() => ({}));
 if (!j.ok) { const e = new Error(`telegram ${method} ${r.status} ${j.description || ''}`.trim()); e.status = r.status; throw e; }   // never log the address: the token is in it
 return j.result;
};

/* ---------- which chat gets the messages ---------- */
let memo = null;
const chatId = async fresh => {
 const own = (process.env.TELEGRAM_CHAT_ID || '').trim(); if (own) return own;
 if (!fresh && memo && Date.now() - memo.at < 3e5) return memo.id;
 const {url} = await call('getWebhookInfo'), id = url && url.startsWith(HOOK) ? new URL(url).searchParams.get('chat') : null;
 if (id) memo = {id, at: Date.now()};
 return id;
};
const sign = s => createHmac('sha256', token()).update(s).digest('hex');
const same = (a, b) => { const x = Buffer.from(String(a || '')), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
const hookKey = () => sign('hook');                                               // Telegram sends it back with every update
const hour = () => Math.floor(Date.now() / 36e5), code = h => sign('link:' + h).slice(0, 32);
const goodCode = c => same(c, code(hour())) || same(c, code(hour() - 1));         // the link from the admin works for an hour or two
const setHook = id => call('setWebhook', {url: HOOK + (id ? '?chat=' + encodeURIComponent(id) : ''), secret_token: hookKey(), allowed_updates: ['message']});

/* ---------- messages ---------- */
const send = (chat, text, buttons) => call('sendMessage', {chat_id: chat, text, parse_mode: 'HTML', link_preview_options: {is_disabled: true}, ...(buttons && buttons.length ? {reply_markup: {inline_keyboard: [buttons]}} : {})});
/* a message to Cookie; false when the bot is not connected yet. If Telegram dislikes a button or the markup, the plain text still goes out. */
const tell = async (text, buttons) => {
 if (!token()) return false;
 const chat = await chatId(); if (!chat) return false;
 try { await send(chat, text, buttons); }
 catch (e) { if (e.status !== 400) throw e; await call('sendMessage', {chat_id: chat, text: text.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')}); }
 return true;
};

const WORDS = {
 who: {artists: 'Артист / группа', labels: 'Лейбл / менеджер', brands: 'Бренд / продукт', other: 'Другое'},
 what: {logo: 'Логотип', cover: 'Обложка', canvas: 'Spotify Canvas', release: 'Релиз целиком', merch: 'Мерч', poster: 'Афиша', identity: 'Айдентика', site: 'Сайт', product: 'Приложение / продукт', unsure: 'Пока не знает', audit: 'Бесплатный аудит'},
 when: {'2 weeks': 'в течение 2 недель', '1 month': 'в течение месяца', '2-3 months': 'через 2-3 месяца', 'no date': 'даты пока нет'},
 budget: {'90-200': '90-200 €', '200-500': '200-500 €', '500-1500': '500-1 500 €', '1500-4000': '1 500-4 000 €', '4000+': 'от 4 000 €', 'not sure': 'просит помочь решить'},
};
const word = (k, v) => Object.hasOwn(WORDS[k], v) ? WORDS[k][v] : v;
const date = v => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v); if (!m) return word('when', v);
 const d = Date.UTC(+m[1], m[2] - 1, +m[3]), n = Math.round((d - new Date().setUTCHours(0, 0, 0, 0)) / 864e5), f = n % 10 === 1 && n % 100 !== 11 ? 'день' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'дня' : 'дней';
 return new Date(d).toLocaleDateString('ru-RU', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}) + (n > 0 ? `, через ${n} ${f}` : n === 0 ? ', сегодня' : ''); };
/* where the answer button leads: a Telegram name, a phone or a link. An e-mail has no button: Telegram makes it tappable in the text. */
const reply = c => {
 const tg = /^(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([a-z]\w{3,31})\/?$/i.exec(c) || /^@?([a-z]\w{3,31})$/i.exec(c), tel = /^\+[\d\s().-]{9,20}$/.test(c) && c.replace(/\D/g, '');
 if (tg) return {text: 'Ответить в Telegram', url: 'https://t.me/' + tg[1]};
 if (tel) return {text: 'Ответить в Telegram', url: 'https://t.me/+' + tel};
 if (/^https:\/\/[^\s<>"]+\.[^\s<>"]+$/i.test(c)) return {text: 'Открыть контакт', url: c};
 return null;
};
const lead = (r, lost) => {
 const audit = r.what.includes('audit'), about = r.about.length > 2500 ? r.about.slice(0, 2500) + '…' : r.about, b = reply(r.contact);
 const text = [`<b>${audit ? 'Запрос аудита' : 'Новая заявка'}</b>${r.lang === 'en' ? ' · на английском' : ''}`,
  !!lost && 'База не отвечает: в админке этой заявки нет, она только здесь.', '',
  `<b>${esc(r.name)}</b>${r.who ? ' · ' + esc(word('who', r.who)) : ''}`, esc(r.contact), '',
  !(audit && r.what.length === 1) && 'Нужно: ' + esc(r.what.map(v => word('what', v)).join(', ')),
  !!r.when && 'Когда: ' + esc(date(r.when)), !!r.budget && 'Бюджет: ' + esc(word('budget', r.budget)),
  !!about && `\n<blockquote expandable>${esc(about)}</blockquote>`].filter(x => x === '' || x).join('\n').replace(/\n{3,}/g, '\n\n').trim();
 return [text, [b, !lost && {text: 'Открыть в админке', url: SITE + '/admin'}].filter(Boolean)];
};
const SAMPLE = {who: 'artists', what: ['logo', 'cover'], when: '1 month', budget: '200-500', about: 'Так будет выглядеть заявка с сайта. Эта пробная: в базе и в админке её нет.', name: 'Проверка связи', contact: '@cookiekiller_design', lang: 'ru'};

module.exports = {token, call, chatId, setHook, hookKey, same, code, hour, goodCode, send, tell, lead, SAMPLE, remember: id => { memo = {id: String(id), at: Date.now()}; }};
