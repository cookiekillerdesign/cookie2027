/* cookiekiller® - Supabase bridge.
   Fill in URL and anon key (Supabase → Project Settings → API). The anon key is public by design;
   all protection lives in Row Level Security (supabase/schema.sql). Leave empty and the site
   runs exactly as before on its built-in data. */
window.CK_SB = {
 url: 'https://ivvxdftcemutnjlcznnz.supabase.co',
 anon: 'sb_publishable_VB4r5poYUbmdUVyTigRYFg_mVdjt7sD'   // publishable key: safe in the browser, RLS guards the data
};

(() => {
 const C = window.CK_SB;
 C.on = !!(C.url && C.anon);
 let client = null;
 C.client = async () => {
  if (!C.on) return null;
  if (client) return client;
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
  client = createClient(C.url, C.anon, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
 };
 /* published works in menu order → site format; null when off or on error (site keeps its built-in list) */
 C.works = async () => {
  try {
   const sb = await C.client(); if (!sb) return null;
   const cols = 'id,a,f,t,k,kr,d,dr,img_url,thumb_url,gallery,link,year';
   let { data, error } = await sb.from('works').select(cols + ',story').eq('published', true).order('sort');
   if (error) ({ data, error } = await sb.from('works').select(cols).eq('published', true).order('sort'));   // story column not migrated yet: the site still loads
   if (error || !data || !data.length) return null;
   return data.map(w => ({ id: w.id, a: w.a, f: w.f, t: w.t, k: w.k, kr: w.kr, d: w.d, dr: w.dr, src: w.img_url, srcS: w.thumb_url || w.img_url, gallery: w.gallery || [], link: w.link, year: w.year, story: w.story || {} }));
  } catch (e) { return null; }
 };
 /* site settings (radio playlist, legal texts …) as {key: value}; cached so pages never wait on the network */
 C.settings = (() => { let mem = null;
  try { mem = JSON.parse(localStorage.getItem('ck-set') || 'null'); } catch (e) {}
  let fresh = null;
  const load = () => fresh || (fresh = (async () => {
   try { const sb = await C.client(); if (!sb) return mem;
    const { data, error } = await sb.from('settings').select('key,value'); if (error || !data) return mem;
    const o = Object.fromEntries(data.map(r => [r.key, r.value])); mem = o;
    try { localStorage.setItem('ck-set', JSON.stringify(o)); } catch (e) {}
    return o; } catch (e) { return mem; } })());
  if (C.on) (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => load(), {timeout: 3000});   // refresh quietly after the page settles
  return { cached: () => mem, get: load };
 })();
 /* a lead from the site (brief or audit request); resolves true/false, never throws.
    First our own endpoint: it saves the lead and pings Telegram. If it is unreachable, the lead goes straight to the database. */
 C.brief = async b => {
  try {
   const r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(8000) });
   if (r.ok) return true; if (r.status === 400) return false;
  } catch (e) {}
  try {
   const { hp, ...row } = b, sb = await C.client(); if (!sb) return false;
   const { error } = await sb.from('briefs').insert(row);
   return !error;
  } catch (e) { return false; }
 };
})();
