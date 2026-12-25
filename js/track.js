/* cookiekiller® - what leads to a brief. Counts page views and a handful of clicks, nothing about the person:
   no cookies, no local storage, no IDs. Off when the browser asks not to be tracked. See api/event.js. */
'use strict';
(() => {
 const off = navigator.globalPrivacyControl || navigator.doNotTrack === '1' || /^(localhost|127\.)/.test(location.hostname);
 const lang = () => document.documentElement.lang === 'ru' ? 'ru' : 'en';
 /* where the visit came from: the campaign in the link, otherwise the site that sent it; empty for clicks inside the site */
 const source = () => { const u = new URLSearchParams(location.search).get('utm_source'); if (u) return u; try { const h = new URL(document.referrer).hostname; return h === location.hostname ? '' : h.replace(/^www\./, ''); } catch (e) { return document.referrer ? '' : 'direct'; } };
 const send = (name, detail) => { if (off) return; const b = new Blob([JSON.stringify({name, detail: detail || '', page: location.pathname, source: name === 'view' ? source() : '', lang: lang()})], {type: 'application/json'}); if (!(navigator.sendBeacon && navigator.sendBeacon('/api/event', b))) fetch('/api/event', {method: 'POST', body: b, keepalive: true}).catch(() => {}); };
 window.CKtrack = send;
 send('view');
 document.addEventListener('click', e => {
  const a = e.target.closest('a,button'); if (!a) return; const h = a.getAttribute('href') || '';
  if (/t\.me\//.test(h)) send('telegram'); else if (/instagram\.com/.test(h)) send('instagram'); else if (/^mailto:/.test(h)) send('email');
  else if (a.hasAttribute('data-brief') || /#brief/.test(h)) send('cta', a.dataset.what || a.dataset.brief || '');
  else if (a.dataset.case || /\/work\/[a-z0-9-]+$/.test(h)) send('case_open', a.dataset.case || h.split('/').pop());
 }, true);
})();
