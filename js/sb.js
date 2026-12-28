/* cookiekiller™ - Supabase bridge.
   Fill in URL and anon key (Supabase → Project Settings → API). The anon key is public by design;
   all protection lives in Row Level Security (supabase/schema.sql). Leave empty and the site
   runs exactly as before on its built-in data. */
window.CK_SB = {
 url: 'https://ivvxdftcemutnjlcznnz.supabase.co',
 anon: 'sb_publishable_VB4r5poYUbmdUVyTigRYFg_mVdjt7sD'   // publishable key: safe in the browser, RLS guards the data
};

(() => {
 const C = window.CK_SB;
 const until = ms => { if (AbortSignal.timeout) return AbortSignal.timeout(ms); const a = new AbortController(); setTimeout(() => a.abort(), ms); return a.signal; };   // iOS 15 has no AbortSignal.timeout
 C.on = !!(C.url && C.anon);
 /* the full client (sign-in, uploads, live updates) is for the admin only: visitors never download it */
 let client = null;
 C.client = async () => {
  if (!C.on) return null;
  if (client) return client;
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
  client = createClient(C.url, C.anon, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
 };
 /* public pages need two reads and one insert: plain requests to the same REST API, same row-level rules */
 const rest = async (path, init = {}) => {
  const r = await fetch(`${C.url}/rest/v1/${path}`, { ...init, headers: { apikey: C.anon, ...init.headers }, signal: until(8000) });
  if (!r.ok) throw new Error(`rest ${r.status}`);
  return init.method === 'POST' ? true : r.json();
 };
 /* published works in menu order → site format; null when off or on error (site keeps its built-in list) */
 C.works = async () => {
  try {
   if (!C.on) return null;
   let data = await (window.ckWorks || fetch('/api/works').then(r => r.ok ? r.json() : null).catch(() => null));   // cached next to the page; Work asks for it in <head>
   if (!data) data = await rest('works?select=id,a,f,t,k,kr,d,dr,img_url,thumb_url,gallery,link,year,story&published=eq.true&order=sort');
   if (!data.length) return null;
   return data.map(w => ({ id: w.id, a: w.a, f: w.f, t: w.t, k: w.k, kr: w.kr, d: w.d, dr: w.dr, src: w.img_url, srcS: w.thumb_url || w.img_url, gallery: w.gallery || [], link: w.link, year: w.year, story: w.story || {} }));
  } catch (e) { return null; }
 };
 /* site settings (radio playlist, legal texts …) as {key: value}; cached so pages never wait on the network */
 C.settings = (() => { let mem = null;
  try { mem = JSON.parse(localStorage.getItem('ck-set') || 'null'); } catch (e) {}
  let fresh = null;
  const load = () => fresh || (fresh = (async () => {
   try { if (!C.on) return mem;
    const o = Object.fromEntries((await rest('settings?select=key,value')).map(r => [r.key, r.value])); mem = o;
    try { localStorage.setItem('ck-set', JSON.stringify(o)); } catch (e) {}
    return o; } catch (e) { return mem; } })());
  if (C.on) (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => load(), {timeout: 3000});   // refresh quietly after the page settles
  return { cached: () => mem, get: load };
 })();
 /* a lead from the site (brief or audit request); resolves true/false, or {why} when the server says the contact is wrong; never throws.
    First our own endpoint: it saves the lead and pings Telegram. If it is unreachable, the lead goes straight to the database. */
 C.brief = async b => {
  try {
   const r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), signal: until(8000) });
   if (r.ok) return true; if (r.status === 400) return false; if (r.status === 422) return { why: (await r.json().catch(() => ({}))).why || 'mail' };
  } catch (e) {}
  try {
   if (!C.on || b.hp) return false;
   const { hp, ...row } = b;
   return await rest('briefs', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
  } catch (e) { return false; }
 };
})();
