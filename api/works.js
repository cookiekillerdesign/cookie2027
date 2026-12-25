/* GET /api/works - the published works in menu order, straight from the edge cache. The Work page preloads it in <head>,
   so the menu starts loading together with the page instead of after its scripts. */
const {works} = require('./_site');
module.exports = async (req, res) => {
 res.setHeader('Content-Type', 'application/json; charset=utf-8');
 try {
  const rows = await works();
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=600');   // a new work shows up within seconds
  res.end(JSON.stringify(rows));
 } catch (e) { console.error('works', e && e.message); res.statusCode = 502; res.setHeader('Cache-Control', 'no-store'); res.end('[]'); }   // the page then asks the database itself
};
