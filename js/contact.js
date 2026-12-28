/* One rule for "Email or Telegram", shared by the forms in the browser and by api/lead.js.
   CKcontact(text) → {type: 'mail' | 'tg' | 'tel', value} with a tidy value, or {why: 'empty' | 'at' | 'mail' | 'typo' | 'nick' | 'odd', fix?} with a suggested correction. */
((root, make) => { if (typeof module === 'object' && module.exports) module.exports = make(); else root.CKcontact = make(); })(this, () => {
 const LOCAL = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i, HOST = /^(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+(?:\p{L}{2,24}|xn--[a-z0-9-]{2,59})$/iu;
 /* addresses people mistype most often: the wrong spelling → the real mail service */
 const TYPO = {};
 const add = (right, wrong) => wrong.split(' ').forEach(w => { TYPO[w] = right; });
 add('gmail.com', 'gmial.com gmai.com gmal.com gmil.com gamil.com gmali.com gnail.com gmaill.com ggmail.com gmail.co gmail.cm gmail.om gmail.con gmail.cmo gmail.comm');
 add('hotmail.com', 'hotmial.com hotmal.com hotmai.com hotmil.com hotmail.con hotmail.co hotmail.cm');
 add('outlook.com', 'outlok.com outloo.com outlook.con outlook.co outlook.cm');
 add('yahoo.com', 'yaho.com yahooo.com yhoo.com yahoo.con yahoo.cm');
 add('icloud.com', 'iclod.com icoud.com iclould.com icloud.con icloud.co icloud.cm');
 add('proton.me', 'proton.mee protn.me'); add('protonmail.com', 'protonmail.con protonmal.com');
 add('mail.ru', 'mail.ry mail.ri mal.ru mai.ru maill.ru'); add('yandex.ru', 'yandex.ry yandx.ru yadex.ru yandex.ri');
 return raw => {
  const s = String(raw == null ? '' : raw).normalize('NFKC').replace(/[\u200B-\u200F\uFEFF]/g, '').trim().replace(/^mailto:/i, '');
  if (!s) return {why: 'empty'};
  const link = /^(?:https?:\/\/)?(?:www\.)?(?:t|telegram)\.me\/@?([^/?#\s]+)\/?(?:\?\S*)?$/i.exec(s), nick = link ? link[1] : s[0] === '@' ? s.slice(1).trim() : null;
  if (nick !== null) return /^[a-z][a-z0-9_]{3,31}$/i.test(nick) && !/__|_$/.test(nick) ? {type: 'tg', value: '@' + nick} : /^\+\d{8,15}$/.test(nick) ? {type: 'tel', value: nick} : {why: 'at'};
  const at = s.lastIndexOf('@');
  if (at > 0) {
   const local = s.slice(0, at), host = s.slice(at + 1).toLowerCase();
   if (s.length > 200 || local.length > 64 || !LOCAL.test(local) || !HOST.test(host)) return {why: 'mail'};
   return TYPO.hasOwnProperty(host) ? {why: 'typo', fix: `${local}@${TYPO[host]}`, value: `${local}@${host}`} : {type: 'mail', value: `${local}@${host}`};
  }
  if (/^\+[\d\s().-]{8,24}$/.test(s)) { const d = s.replace(/\D/g, ''); return d.length >= 8 && d.length <= 15 && !/^(\d)\1+$/.test(d) ? {type: 'tel', value: '+' + d} : {why: 'odd'}; }
  return /^[a-z][a-z0-9_]{3,31}$/i.test(s) && !/__|_$/.test(s) ? {why: 'nick', fix: '@' + s} : {why: 'odd'};   // a bare word: a nickname or a slip of the keyboard, so we ask for the @
 };
});
