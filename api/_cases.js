/* Case texts by the author, shown while the same fields are empty in the admin. As soon as a case gets any text there,
   the admin version wins and the entry here is ignored. Same rules as in the admin: blank line = paragraph, "- " lines = list. */
const CASES = require('../supabase/cases.json');   // one file for the site and for the admin, which offers the same text in its editor
const silent = w => !w.d && !w.dr && !Object.values(w.story || {}).some(Boolean);
const fillIn = w => { const c = CASES[w.id]; return c && silent(w) ? {...w, d: c.d, dr: c.dr, story: c.story, link: w.link || c.link, year: w.year || c.year} : w; };
module.exports = {CASES, fillIn, ids: Object.keys(CASES)};
