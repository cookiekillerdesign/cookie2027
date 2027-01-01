/* the article card: the same on /blog, under an article and on /band-logos */
const {pathOf} = require('./_site'), {cut} = require('./_layout'), {esc, lean} = require('../js/md.js');

const CATS = {artists: ['Artists & labels', 'Артистам и лейблам'], brands: ['Brands & products', 'Брендам и продуктам'], process: ['Process', 'Процесс'], life: ['Life', 'Жизнь']};
/* a card; without a picture it gets a typographic cover in the colour of its topic */
const cover = (p, ru, eager) => p.cover_url
 ? `<img src="${esc(p.cover_url)}" alt="${esc((ru ? p.cover_alt_r || p.cover_alt : p.cover_alt || p.cover_alt_r) || '')}" width="1600" height="1000" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`
 : `<span class="nocov c-${esc(p.cat)}" aria-hidden="true"><b>${esc((ru ? p.title_r : p.title).split(/\s+/).slice(0, 3).join(' '))}</b></span>`;
const card = (p, ru, i, h) => `<article class="rc-c" data-c="${esc(p.cat)}"><a href="${pathOf(p, ru)}"><span class="rc-m">${cover(p, ru, i < 2)}<span class="bd">${CATS[p.cat][ru ? 1 : 0]}</span></span><${h} class="rc-t">${lean(esc(ru ? p.title_r : p.title))}</${h}></a><p>${esc(cut(ru ? p.lead_r : p.lead, 130))}</p></article>`;

module.exports = {CATS, cover, card};
