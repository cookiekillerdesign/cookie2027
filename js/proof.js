/* Social proof: numbers and client quotes, edited in the admin (settings key "proof").
   Nothing is shown until there is real content - no placeholder testimonials, ever. */
(() => {
  const oven = document.getElementById('oven'); if (!oven) return;
  const ru = () => document.documentElement.lang === 'ru';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  let sec = null, data = null;

  const draw = () => {
    const stats = (data && data.stats || []).filter(s => s && s.n), quotes = (data && data.quotes || []).filter(q => q && (q.q || q.qr));
    if (!stats.length && !quotes.length) { if (sec) sec.hidden = true; return; }
    if (!sec) { sec = document.createElement('section'); sec.className = 'proof'; sec.setAttribute('aria-labelledby', 'proof-h'); oven.before(sec); }
    const R = ru();
    sec.hidden = false;
    sec.innerHTML = `<h2 class="ant" id="proof-h">${CKlean(R ? 'ЧТО ГОВОРЯТ ГОСТИ' : 'WHAT THE GUESTS SAY')}</h2>
      ${stats.length ? `<ul class="proof-n">${stats.map(s => `<li><b>${esc(s.n)}</b><span>${esc(R ? s.lr || s.l : s.l || s.lr)}</span></li>`).join('')}</ul>` : ''}
      ${quotes.length ? `<div class="proof-q">${quotes.map(q => `<figure><blockquote>${esc(R ? q.qr || q.q : q.q || q.qr)}</blockquote><figcaption><b>${esc(q.who)}</b>${q.role ? `<span>${esc(q.role)}</span>` : ''}</figcaption></figure>`).join('')}</div>` : ''}`;
  };

  const take = o => { data = o && o.proof; draw(); };
  const S = window.CK_SB && CK_SB.settings;
  if (S) { take(S.cached()); S.get().then(take); }
  new MutationObserver(draw).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
})();
