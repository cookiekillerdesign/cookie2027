/* GET /api/health - reads the database the way the site does and says whether it answers. Vercel calls it three times a day (vercel.json → crons).
   Two jobs: a broken or paused database is noticed the same day (Telegram message), and the project always has the daily requests that
   Supabase asks for on the Free plan: https://supabase.com/docs/guides/platform/free-project-pausing
   Optional: CRON_SECRET in Vercel → Environment Variables closes the address for everybody but Vercel. */
const {rest, SITE} = require('./_site'), {tell} = require('./_telegram');

module.exports = async (req, res) => {
 const out = (code, body) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(body)); };
 const secret = process.env.CRON_SECRET; if (secret && req.headers.authorization !== `Bearer ${secret}`) return out(401, {ok: false});
 const count = async q => { for (let i = 0; ; i++) try { return (await rest(q)).length; } catch (e) { if (e.status === 404) return null; if (i) throw e; await new Promise(r => setTimeout(r, 1500)); } };   // 404 = this table is not created yet
 try {
  const [works, settings, posts] = await Promise.all([count('works?select=id,updated_at&published=eq.true'), count('settings?select=key'), count('posts?select=id&status=eq.published')]);
  return out(200, {ok: true, works, settings, posts});
 } catch (e) {
  console.error('health', e && e.message);
  if (req.headers['x-vercel-cron-schedule']) try { await tell(`<b>База сайта не отвечает</b>\n\nСтатьи и цены сайт показывает из запаса, а кейсы и админка не работают.\n\nОткрой supabase.com/dashboard. Если проект на паузе, нажми Resume project.`, [{text: 'Открыть Supabase', url: 'https://supabase.com/dashboard'}, {text: 'Открыть сайт', url: SITE}]); } catch (x) { console.error('health ping', x && x.message); }
  return out(503, {ok: false});
 }
};
