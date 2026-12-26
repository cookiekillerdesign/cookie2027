/* cookiekiller® admin - blog: list, editor with live preview, search readiness, publishing on a schedule.
   Loaded by admin.html after sign-in code; table and policies: supabase/blog.sql; markup: js/md.js. */
'use strict';
(() => {
 const A = window.CK_ADMIN, {sb, toast, ask} = A, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], {esc, slug: slugify, plain} = CKmd;
 const CATS = {artists: 'Артисты и лейблы', brands: 'Бренды и продукты', process: 'Процесс', life: 'Жизнь'};
 const ST = {idea: 'Идея', draft: 'Черновик', scheduled: 'По расписанию', published: 'На сайте', archived: 'Архив'};
 const SERVICES = {'': 'Без услуги', 'band-logo': 'Логотип группы', cover: 'Обложка', canvas: 'Spotify Canvas', single: 'Пакет «Сингл»', turnkey: 'Артист под ключ', poster: 'Афиша', merch: 'Мерч', 'release-kit': 'Комплект к релизу', 'artist-identity': 'Айдентика артиста', 'artist-site': 'Сайт артиста', logo: 'Логотип (бренд)', landing: 'Лендинг', branding: 'Брендинг', site: 'Многостраничный сайт', product: 'Цифровой продукт', subscription: 'Подписка The Batch', 'subscription-full': 'Подписка The Full Oven'};
 const root = $('#p-blog');
 let posts = [], ready = false, fs = 'all', fc = 'all', q = '', picked = new Set();
 const state = p => p.status === 'published' && new Date(p.published_at) > new Date() ? 'scheduled' : p.status;
 const day = d => new Date(d).toLocaleDateString('ru-RU', {day: 'numeric', month: 'short', year: 'numeric'}).replace(' г.', '');
 const lang = (p, r) => !!(p['title' + r] && p['lead' + r] && plain(p['body' + r]));

 /* what makes an article easy to find and worth reading: shown as a checklist, never blocks publishing */
 const checks = (p, r) => { const g = k => p[k + r] || '', m = CKmd.render(g('body'), {}), s = p.seo || {}, e = r ? 'r' : '', t = s['t' + e] || g('title'), d = s['d' + e] || '', L = plain(g('lead'));
  return [
   [t.length >= 20 && t.length <= 65, `Заголовок для поиска 20-65 знаков (${t.length})`],
   [L.length >= 110 && L.length <= 420, `Короткий ответ 110-420 знаков (${L.length})`],
   [!d || (d.length >= 70 && d.length <= 165), d ? `Описание 70-165 знаков (${d.length})` : 'Описание возьмётся из короткого ответа'],
   [!!(s['q' + e]), 'Указан поисковый запрос'],
   [m.toc.length >= 3, `От трёх подзаголовков (${m.toc.length})`],
   [m.words >= 260, `От 260 слов (${m.words})`],
   [/\]\(\/(ru\/)?(blog|work|about|labels|contact|prices|band-logos)/.test(g('body')), 'Есть ссылка на другую страницу сайта'],
   [(p.faq || []).some(f => r ? f.qr && f.ar : f.q && f.a), 'Есть хотя бы один вопрос с ответом'],
   [!!p.cover_url && !!(p['cover_alt' + r]), 'Обложка с описанием'],
   [!!p.service || p.cat === 'life' || p.cat === 'process', 'Выбрана услуга для кнопки'],
  ]; };
 const score = p => { const c = ['', '_r'].flatMap(r => checks(p, r)); return Math.round(c.filter(x => x[0]).length / c.length * 100); };

 /* ---------- list ---------- */
 const load = async () => {
  const {data, error} = await sb.from('posts').select('*').order('created_at', {ascending: false});
  ready = !error;
  if (error) { root.innerHTML = `<div class="head"><div><h1 class="ant">Блог <em>и рецепты</em></h1></div></div><div class="setup"><h3 style="margin:0">Осталось создать таблицу</h3><ol><li>Нажми «Скопировать SQL».</li><li>Открой Supabase → SQL Editor, вставь и нажми Run.</li><li>Вернись сюда и нажми «Проверить».</li></ol><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn go" data-sql>Скопировать SQL</button><button class="btn" data-again style="background:var(--ink4)">Проверить</button></div><p class="hint">${esc(error.message)}</p></div>`; return; }
  posts = data; picked = new Set([...picked].filter(id => posts.some(p => p.id === id))); shell(); draw();
 };
 const shell = () => { if ($('#pb-list')) return;
  root.innerHTML = `<div class="head"><div><h1 class="ant">Блог <em>и рецепты</em></h1><p id="pb-sub"></p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="pb-seed">Загрузить статьи с сайта</button><button class="btn go" data-post-new><svg><use href="#i-plus"/></svg>Новая статья</button></div></div>
  <div class="tools"><label class="search"><svg><use href="#i-search"/></svg><input id="pb-q" type="search" placeholder="Заголовок или запрос…" autocomplete="off"><kbd>/</kbd></label><div class="seg" id="pb-st"></div><div class="seg" id="pb-ct"></div></div>
  <div class="pl" id="pb-list"></div><div class="pbulk hide" id="pb-bulk"></div>`; };
 const visible = () => { const s = q.toLowerCase(), O = {published: 0, scheduled: 1, draft: 2, idea: 3, archived: 4};
  return posts.filter(p => (fs === 'all' ? state(p) !== 'archived' : state(p) === fs) && (fc === 'all' || p.cat === fc) && (!s || [p.title, p.title_r, p.slug, p.slug_r, (p.seo || {}).q, (p.seo || {}).qr].join(' ').toLowerCase().includes(s)))
   .sort((a, b) => O[state(a)] - O[state(b)] || (a.published_at && b.published_at ? new Date(b.published_at) - new Date(a.published_at) : 0) || new Date(a.created_at) - new Date(b.created_at)); };
 const draw = () => {
  const n = k => posts.filter(p => k === 'all' ? state(p) !== 'archived' : state(p) === k).length;
  $('#pb-sub').textContent = `${n('published')} на сайте, ${n('scheduled')} по расписанию, ${n('draft')} в черновиках. Изменения видны через минуту-две.`;
  const hs = $('#st-blog'); if (hs) hs.textContent = `${n('published')} на сайте · ${n('draft')} черновиков`;
  $('#pb-st').innerHTML = ['all', 'published', 'scheduled', 'draft', 'idea', 'archived'].filter(k => k === 'all' || n(k) || k === fs).map(k => `<button data-k="${k}" aria-pressed="${k === fs}">${k === 'all' ? 'Все' : ST[k]}<i>${n(k)}</i></button>`).join('');
  $('#pb-ct').innerHTML = `<button data-k="all" aria-pressed="${fc === 'all'}">Все темы</button>` + Object.keys(CATS).map(k => `<button data-k="${k}" aria-pressed="${k === fc}">${CATS[k].split(' ')[0]}</button>`).join('');
  const L = visible();
  $('#pb-list').innerHTML = L.length ? L.map(p => { const s = state(p), v = score(p), t = p.title_r || p.title || 'Без названия';
   return `<article class="pp" data-id="${p.id}"><input type="checkbox" data-pick aria-label="Выбрать «${esc(t)}»"${picked.has(p.id) ? ' checked' : ''}><button class="pc" data-edit tabindex="-1" aria-hidden="true"${p.cover_url ? ` style="background-image:url('${esc(encodeURI(p.cover_url))}')"` : ''}>${p.cover_url ? '' : '?'}</button>
    <button class="pt" data-edit><b>${esc(t)}</b><small>${CATS[p.cat]}${(p.seo || {}).qr || (p.seo || {}).q ? ' · ' + esc((p.seo.qr || p.seo.q).split(',')[0]) : ''}${p.published_at && p.status === 'published' ? ' · ' + day(p.published_at) : ''}</small></button>
    <span class="pi">${s === 'idea' ? '' : `<span class="rd" title="Готовность к поиску" style="--v:${v}%;--c:${v > 79 ? '#80F566' : v > 49 ? '#F58634' : '#F65B43'}"><i></i>${v}%</span><span class="pill">${['EN', 'RU'].filter((x, i) => lang(p, i ? '_r' : '')).join(' + ') || 'пусто'}</span>`}<span class="ps ${s}">${ST[s]}</span></span>
    <span class="pa">${s === 'published' ? `<a class="btn sm" href="${lang(p, '_r') ? '/ru/blog/' + p.slug_r : '/blog/' + p.slug}" target="_blank" rel="noopener">Открыть ↗︎</a>` : ''}<button class="btn sm" data-edit>${s === 'idea' ? 'Написать' : 'Править'}</button></span></article>`; }).join('')
   : `<div class="empty"><b>${posts.length ? 'Ничего не нашлось' : 'Блог пока пустой'}</b>${posts.length ? 'Сбрось поиск или фильтры.' : 'На сайте сейчас статьи из файла проекта. Загрузи их сюда, чтобы править: даты и адреса останутся те же.'}</div>`;
  bulk(); };
 const bulk = () => { const b = $('#pb-bulk'), n = picked.size; b.classList.toggle('hide', !n); if (!n) return;
  b.innerHTML = `<span>Выбрано: ${n}</span><button class="btn go" data-b="pub">Опубликовать сейчас</button><select id="pb-step" aria-label="Интервал"><option value="2">каждые 2 дня</option><option value="3" selected>каждые 3 дня</option><option value="7">раз в неделю</option></select><button class="btn go" data-b="plan">По расписанию</button><button class="btn" data-b="draft">В черновики</button><button class="btn" data-b="arch">В архив</button><button class="btn sm ghost ic" data-b="none" aria-label="Снять выбор" style="color:inherit">✕</button>`; };

 root.addEventListener('click', async e => {
  const t = e.target;
  if (t.closest('[data-sql]')) { try { await navigator.clipboard.writeText(await (await fetch('/supabase/blog.sql')).text()); toast('SQL скопирован'); } catch (x) { window.open('/supabase/blog.sql', '_blank'); } return; }
  if (t.closest('[data-again]')) { await load(); if (!ready) toast('Таблицы пока нет', true); return; }
  if (t.closest('#pb-seed')) return seed(t.closest('#pb-seed'));
  let b = t.closest('#pb-st [data-k]'); if (b) { fs = b.dataset.k; return draw(); }
  b = t.closest('#pb-ct [data-k]'); if (b) { fc = b.dataset.k; return draw(); }
  const row = t.closest('.pp');
  if (row && t.matches('[data-pick]')) { t.checked ? picked.add(row.dataset.id) : picked.delete(row.dataset.id); return bulk(); }
  if (row && t.closest('[data-edit]')) return edit(posts.find(p => p.id === row.dataset.id));
  b = t.closest('[data-b]'); if (b) return doBulk(b.dataset.b);
 });
 root.addEventListener('input', e => { if (e.target.id === 'pb-q') { q = e.target.value.trim(); draw(); } });
 document.addEventListener('click', e => { if (e.target.closest('[data-post-new]')) create(); });

 const doBulk = async k => {
  if (k === 'none') { picked.clear(); return draw(); }
  const L = visible().filter(p => picked.has(p.id)), can = L.filter(p => lang(p, '') || lang(p, '_r'));
  if ((k === 'pub' || k === 'plan') && !can.length) return toast('Здесь нет готовых текстов', true);
  if (k === 'pub' && !await ask(`Опубликовать: ${can.length}?`, 'Статьи появятся на сайте через минуту-две.', 'Опубликовать')) return;
  if (k === 'arch' && !await ask(`Убрать в архив: ${L.length}?`, 'Они исчезнут с сайта. Вернуть можно в любой момент.', 'В архив', true)) return;
  let list = L, row = () => ({status: 'archived'}), days = +($('#pb-step') || {}).value || 3;
  if (k === 'draft') row = () => ({status: 'draft'});
  if (k === 'pub') { list = can.filter(p => state(p) !== 'published'); row = p => ({status: 'published', published_at: p.published_at && new Date(p.published_at) < new Date() ? p.published_at : new Date().toISOString()}); }
  if (k === 'plan') { list = can.filter(p => state(p) !== 'published');
   if (!list.length) return toast('Эти статьи уже на сайте', true);
   if (!await ask(`Разложить по расписанию: ${list.length}?`, `Первая выйдет сразу, следующие каждые ${days} дн. в 10:00. Последняя ${day(Date.now() + (list.length - 1) * days * 864e5)}.`, 'Запланировать')) return;
   row = (p, i) => { const d = new Date(); if (i) { d.setDate(d.getDate() + i * days); d.setHours(10, 0, 0, 0); } return {status: 'published', published_at: d.toISOString()}; }; }
  let bad = 0; for (const [i, p] of list.entries()) { const {error} = await sb.from('posts').update(row(p, i)).eq('id', p.id); if (error) { bad++; toast(error.message, true); } }
  picked.clear(); await load(); if (!bad) toast('Готово: ' + list.length);
 };
 /* same columns in every row; articles keep their status and dates, so nothing disappears from the site */
 const seed = async b => { b.disabled = true;
  try { const rows = await (await fetch('/supabase/blog.seed.json?v=' + Date.now())).json(), have = new Set(posts.flatMap(p => [p.slug, p.slug_r].concat(p.old_slugs || []))), add = rows.filter(r => !have.has(r.slug) && !have.has(r.slug_r));
   if (!add.length) return toast('Все статьи с сайта уже здесь');
   const K = [...new Set(add.flatMap(Object.keys))], {error} = await sb.from('posts').insert(add.map(r => Object.fromEntries(K.map(k => [k, r[k] ?? null])))); if (error) throw error; await load(); toast(`Добавлено: ${add.filter(r => r.status !== 'idea').length} статей и ${add.filter(r => r.status === 'idea').length} идей`);
  } catch (x) { toast(x.message || 'Не получилось загрузить', true); } finally { b.disabled = false; } };

 /* ---------- editor ---------- */
 const be = document.createElement('section'); be.className = 'be'; be.setAttribute('role', 'dialog'); be.setAttribute('aria-modal', 'true'); be.setAttribute('aria-label', 'Редактор статьи'); document.body.append(be);
 let cur = null, L = '_r', dirty = false, timer = 0, saving = null, rev = 0, pvT = 0;
 const BK = () => 'ck-post-' + (cur && cur.id || 'new');
 const blank = () => ({slug: '', slug_r: '', old_slugs: [], status: 'draft', cat: 'artists', title: '', title_r: '', lead: '', lead_r: '', body: '', body_r: '', faq: [], seo: {}, cover_url: '', og_url: '', cover_alt: '', cover_alt_r: '', service: '', works: [], pinned: false, published_at: null});
 const local = d => { if (!d) return ''; const x = new Date(d); return new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
 const say = (t, bad) => { const s = $('.be-st', be); if (s) { s.textContent = t; s.classList.toggle('bad', !!bad); } };
 const TB = [['h2', 'Заголовок', 'Подзаголовок'], ['h3', 'H3', 'Малый подзаголовок'], ['b', 'Ж', 'Жирный (⌘B)'], ['i', 'К', 'Курсив (⌘I)'], ['a', 'Ссылка', 'Ссылка (⌘K)'], ['ul', '• Список', 'Список'], ['ol', '1. Список', 'Нумерация'], ['chk', '☑ Чек-лист', 'Чек-лист'], ['q', '❝ Цитата', 'Цитата'], ['tip', '! Совет', 'Выделенный совет'], ['tbl', 'Таблица', 'Таблица'], ['img', '+ Фото', 'Фото или галерея'], ['cmp', 'Было / стало', 'Два фото рядом'], ['yt', 'YouTube', 'Видео'], ['pr', '€ Цена', 'Цена из прайса, обновляется сама']];

 const edit = p => { cur = JSON.parse(JSON.stringify({...blank(), ...p})); if (cur.status === 'idea') cur._idea = true; dirty = false; rev = 0; L = lang(cur, '') && !lang(cur, '_r') ? '' : '_r';
  let bk = null; try { bk = JSON.parse(localStorage.getItem(BK()) || 'null'); } catch (e) {}
  build(); be.classList.add('on'); be.classList.remove('pv'); document.body.style.overflow = 'hidden';
  if (bk && bk.at > new Date(cur.updated_at || 0).getTime()) ask('Вернуть несохранённое?', 'В этом браузере остались правки, которые не попали в базу.', 'Вернуть').then(y => { if (y) { cur = {...cur, ...bk.p}; build(); touch(); } else drop(); });
 };
 const create = () => { if (!ready) return A.setTab('blog'); edit(blank()); };
 const drop = () => { try { localStorage.removeItem(BK()); } catch (e) {} };
 const f = (k, label, hint, extra) => `<label class="fld"><span>${label} <em>${hint || ''}</em></span>${extra}</label>`;
 const build = () => { const r = L, e = r ? 'r' : '', s = state(cur), pub = cur.status === 'published';
  be.innerHTML = `<header><button class="btn sm ghost ic" data-x aria-label="Закрыть"><svg><use href="#i-x"/></svg></button><h3>${esc(cur.title_r || cur.title || 'Новая статья')}</h3>
   <span class="be-st" role="status">${cur.id ? 'Сохранено' : 'Новая'}</span><span class="ps ${s}">${ST[s]}</span><span class="lt"><button type="button" data-l="_r" aria-pressed="${r === '_r'}">RU<i class="${lang(cur, '_r') ? 'ok' : ''}"></i></button><button type="button" data-l="" aria-pressed="${r === ''}">EN<i class="${lang(cur, '') ? 'ok' : ''}"></i></button></span>
   <button class="btn sm be-pv" data-pv>Превью</button>${pub ? '<button class="btn" data-un>Снять с сайта</button><button class="btn go" data-save>Обновить на сайте</button>' : `<button class="btn" data-save>Сохранить</button><button class="btn go" data-pub>${cur.published_at && new Date(cur.published_at) > new Date() ? 'Запланировать' : 'Опубликовать'}</button>`}</header>
  <div class="be-m"><form class="be-f" autocomplete="off" onsubmit="return false">
   ${f('title', 'Заголовок', r ? 'русский' : 'english', `<input class="big" data-k="title${r}" maxlength="160" value="${esc(cur['title' + r])}" placeholder="${r ? 'Сколько стоит логотип группы?' : 'How much does a band logo cost?'}">`)}
   ${f('lead', 'Короткий ответ', '2-3 предложения: их цитируют Google и ИИ', `<textarea data-k="lead${r}" maxlength="700" rows="4">${esc(cur['lead' + r])}</textarea>`)}
   <div class="be-tb" role="toolbar" aria-label="Форматирование">${TB.map(([k, t, h]) => `<button type="button" data-t="${k}" title="${h}">${t}</button>`).join('')}</div>
   <textarea class="be-body" data-k="body${r}" maxlength="60000" aria-label="Текст статьи" placeholder="Пиши текст. Пустая строка - новый абзац. Фото можно перетащить прямо сюда.">${esc(cur['body' + r])}</textarea><input type="file" accept="image/*" multiple hidden id="be-file">
   <details class="bx" open><summary>Готовность к поиску <span class="rd" id="be-sc"></span></summary><div><ul class="chk" id="be-chk"></ul></div></details>
   <details class="bx" open><summary>Обложка</summary><div><div class="drop${cur.cover_url ? ' has' : ''}" id="be-cov"${cur.cover_url ? ` style="background-image:url('${esc(encodeURI(cur.cover_url))}')"` : ''}><span><svg><use href="#i-img"/></svg>${cur.cover_url ? 'Заменить обложку' : 'Перетащи картинку или кликни'}</span><input type="file" accept="image/*" aria-label="Обложка"></div>
    ${f('', 'Описание картинки', 'что на ней, для поиска и незрячих', `<input data-k="cover_alt${r}" maxlength="200" value="${esc(cur['cover_alt' + r])}">`)}<p class="hint">Без обложки карточка соберётся сама из заголовка.</p></div></details>
   <details class="bx"><summary>Вопросы и ответы</summary><div><div id="be-faq"></div><button type="button" class="btn sm" data-fadd style="margin-top:12px">+ Вопрос</button></div></details>
   <details class="bx" open><summary>Как статья выглядит в поиске</summary><div><div class="gsn" id="be-g"></div>
    ${f('', 'Поисковые запросы', 'что человек вводит, через запятую', `<input data-s="q${e}" maxlength="300" value="${esc(cur.seo['q' + e])}">`)}
    ${f('', 'Заголовок для поиска', 'пусто - обычный заголовок', `<input data-s="t${e}" maxlength="90" value="${esc(cur.seo['t' + e])}">`)}
    ${f('', 'Описание для поиска', 'пусто - короткий ответ', `<textarea data-s="d${e}" maxlength="200" rows="3">${esc(cur.seo['d' + e])}</textarea>`)}
    ${f('', 'Адрес статьи', 'латиница, цифры, дефис; старый адрес переведёт на новый', `<input data-k="slug${r}" maxlength="80" value="${esc(cur['slug' + r])}">`)}</div></details>
   <details class="bx" open><summary>Тема, услуга и дата</summary><div><div class="row2">
    ${f('', 'Тема', '', `<select data-k="cat">${Object.entries(CATS).map(([k, t]) => `<option value="${k}"${k === cur.cat ? ' selected' : ''}>${t}</option>`).join('')}</select>`)}
    ${f('', 'Кнопка в конце', 'услуга и цена', `<select data-k="service">${Object.entries(SERVICES).map(([k, t]) => `<option value="${k}"${k === cur.service ? ' selected' : ''}>${t}</option>`).join('')}</select>`)}</div>
    ${f('', 'Дата выхода', 'в будущем - выйдет сама', `<input type="datetime-local" data-date value="${local(cur.published_at)}">`)}
    <label class="fld" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-k="pinned" style="width:20px;min-height:20px;padding:0"${cur.pinned ? ' checked' : ''}>Закрепить первой в блоге</label>
    ${A.works().length ? `<div class="fld"><span>Работы из портфолио под статьёй</span><div class="wk">${A.works().map(w => `<label><input type="checkbox" data-w="${esc(w.id)}"${cur.works.includes(w.id) ? ' checked' : ''}>${esc(w.t)}${w.published ? '' : ' (скрыта)'}</label>`).join('')}</div></div>` : ''}</div></details>
   ${cur.id ? `<p style="margin-top:20px;display:flex;gap:8px">${cur.status === 'archived' ? '<button type="button" class="btn sm" data-back>Вернуть в черновики</button><button type="button" class="btn sm danger" data-del>Удалить навсегда</button>' : '<button type="button" class="btn sm danger" data-arch>В архив</button>'}</p>` : ''}
  </form><div class="be-p"><iframe title="Превью статьи" sandbox="allow-same-origin"></iframe></div></div>`;
  faqs(); info(); preview(true); };
 const faqs = () => { const e = L ? 'r' : ''; $('#be-faq').innerHTML = cur.faq.map((x, i) => `<div class="fq" data-i="${i}"><label class="fld"><span>Вопрос</span><input data-f="q${e}" maxlength="200" value="${esc(x['q' + e])}"${e && x.q ? ` placeholder="${esc(x.q)}"` : ''}></label><label class="fld"><span>Ответ</span><textarea data-f="a${e}" maxlength="900">${esc(x['a' + e])}</textarea></label><button type="button" class="btn sm ghost ic" data-frm aria-label="Убрать вопрос">✕</button></div>`).join('') || '<p class="hint">Вопросы, которые клиенты задают в переписке. Блок появится в конце статьи.</p>'; };
 const info = () => { const r = L, e = r ? 'r' : '', c = checks(cur, r), v = Math.round(c.filter(x => x[0]).length / c.length * 100);
  $('#be-chk').innerHTML = c.map(x => `<li class="${x[0] ? 'ok' : ''}">${esc(x[1])}</li>`).join('');
  $('#be-sc').innerHTML = `<i></i>${v}%`; $('#be-sc').style.cssText = `--v:${v}%;--c:${v > 79 ? '#80F566' : v > 49 ? '#F58634' : '#F65B43'}`;
  const t = cur.seo['t' + e] || cur['title' + r] || 'Заголовок', d = cur.seo['d' + e] || plain(cur['lead' + r]).replace(/\{\{price:[a-z-]+\}\}/g, '…') || 'Описание';
  $('#be-g').innerHTML = `<small>${esc(location.host)} › ${r ? 'ru › ' : ''}blog › ${esc(cur['slug' + r] || '…')}</small><b>${esc(t.length > 62 ? t.slice(0, 60) + '…' : t)}</b><p>${esc(d.length > 160 ? d.slice(0, 158) + '…' : d)}</p>`; };
 /* the same stylesheet and the same renderer as on the site; prices show as names here */
 const preview = now => { clearTimeout(pvT); pvT = setTimeout(() => { const fr = $('.be-p iframe', be); if (!fr || !cur) return; const r = L, m = CKmd.render(cur['body' + r], {price: k => '[' + (SERVICES[k] || k) + ']'}), doc = fr.contentDocument, y = doc.documentElement ? doc.documentElement.scrollTop : 0;
  const faq = cur.faq.map(x => r ? [x.qr, x.ar] : [x.q, x.a]).filter(x => x[0] && x[1]);
  const inner = `<article class="post" style="padding-top:28px"><header class="p-head"><h1 style="font-size:52px">${CKmd.lean(esc(cur['title' + r] || (r ? 'Заголовок' : 'Title')))}</h1></header><div class="sheet" style="margin-top:110px"><div class="p-cov" style="translate:0 -64px">${cur.cover_url ? `<img src="${esc(cur.cover_url)}" alt="">` : `<span class="nocov c-${cur.cat}"><b>${esc((cur['title' + r] || '?').split(' ').slice(0, 3).join(' '))}</b></span>`}</div><div class="p-short" style="margin-top:-90px;width:auto"><b>${r ? 'КОРОТКИЙ ОТВЕТ' : 'SHORT ANSWER'}</b><p>${CKmd.inline(cur['lead' + r], {price: k => '[' + (SERVICES[k] || k) + ']'})}</p></div><div class="p-body no-toc"><div class="txt">${m.html}${faq.length ? `<section class="faq"><h2>${CKmd.lean(r ? 'ЧАСТО СПРАШИВАЮТ' : 'ASKED A LOT')}</h2>${faq.map(x => `<details open><summary><h3>${esc(x[0])}</h3></summary><p>${CKmd.inline(x[1], {})}</p></details>`).join('')}</section>` : ''}</div></div></div></article>`;
  if (!doc.getElementById('pv')) { doc.open(); doc.write(`<!doctype html><html lang="${r ? 'ru' : 'en'}"><head><base href="${location.origin}/" target="_blank"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="css/blog.css?v=20261224c"><style>:root{--s-1:4px;--s-2:8px;--s-3:16px;--s-4:24px;--s-5:32px;--s-6:48px;--s-7:64px;--s-8:96px;--pad:24px}</style></head><body><div class="bgv"></div><div id="pv"></div></body></html>`); doc.close(); }
  doc.getElementById('pv').innerHTML = inner; doc.documentElement.scrollTop = y; }, now ? 30 : 350); };

 const touch = () => { dirty = true; rev++; say(cur.status === 'published' ? 'Есть правки, на сайте старая версия' : 'Сохраняю…'); info(); preview();
  try { const {id, updated_at, ...p} = cur; localStorage.setItem(BK(), JSON.stringify({at: Date.now(), p})); } catch (e) {}
  clearTimeout(timer); if (cur.status !== 'published' && (cur.title || cur.title_r)) timer = setTimeout(() => save(true), 2000); };
 const uniq = (s, k) => { let b = s || 'post', n = b, i = 2; while (posts.some(p => p.id !== cur.id && (p[k] === n || (p.old_slugs || []).includes(n)))) n = `${b.slice(0, 76)}-${i++}`; return n; };
 const slugs = () => { const a = slugify(cur.slug || cur.title || cur.title_r, 80), b = slugify(cur.slug_r || cur.title_r || cur.title, 80); cur.slug = uniq(a.length < 2 ? 'post' : a, 'slug'); cur.slug_r = uniq(b.length < 2 ? 'post' : b, 'slug_r'); };
 const save = async quiet => {
  clearTimeout(timer); if (saving) { await saving; }
  if (!cur || (!cur.title && !cur.title_r)) { if (!quiet) toast('Нужен заголовок', true); return false; }
  const c = cur, at = rev, old = posts.find(p => p.id === c.id); slugs();
  if (old && old.published_at) ['slug', 'slug_r'].forEach(k => { if (old[k] !== c[k] && !c.old_slugs.includes(old[k])) c.old_slugs.push(old[k]); });
  c.old_slugs = c.old_slugs.filter(s => s !== c.slug && s !== c.slug_r);
  if (c._idea && c.status === 'idea' && (plain(c.body) || plain(c.body_r))) c.status = 'draft';
  const {id, _idea, created_at, updated_at, ...row} = c; row.faq = c.faq.filter(x => x.q || x.a || x.qr || x.ar);
  let ok = false;
  saving = (async () => { const {data, error} = id ? await sb.from('posts').update(row).eq('id', id).select().single() : await sb.from('posts').insert(row).select().single();
   if (error) { say('Не сохранилось: ' + error.message, true); if (!quiet) toast(error.message, true); return; }
   if (!id) drop(); c.id = data.id; c.updated_at = data.updated_at; posts = [data, ...posts.filter(p => p.id !== data.id)]; ok = true;
   if (rev === at) { dirty = false; drop(); say('Сохранено'); } draw(); })();
  await saving; saving = null; if (ok && cur === c) { const s = $(`[data-k="slug${L}"]`, be); if (s && s !== document.activeElement) s.value = c['slug' + L]; } return ok; };
 const publish = async () => {
  if (!lang(cur, '') && !lang(cur, '_r')) return toast('Нужны заголовок, короткий ответ и текст хотя бы на одном языке', true);
  const later = cur.published_at && new Date(cur.published_at) > new Date(), one = lang(cur, '') !== lang(cur, '_r');
  if (one && !await ask('Выпустить на одном языке?', `Готова только ${lang(cur, '') ? 'английская' : 'русская'} версия. Вторую можно добавить потом.`, 'Выпустить')) return;
  const was = [cur.status, cur.published_at]; cur.status = 'published'; if (!cur.published_at) cur.published_at = new Date().toISOString();
  if (await save()) { toast(later ? 'Выйдет ' + day(cur.published_at) : 'Опубликовано. На сайте через минуту-две'); build(); } else [cur.status, cur.published_at] = was; };
 const setStatus = async (s, msg) => { const was = cur.status; cur.status = s; if (await save()) { toast(msg); return true; } cur.status = was; return false; };
 const close = async () => { if (!cur) return;
  if (dirty) { if (cur.status !== 'published') { if (!await save(true) && (cur.title || cur.title_r) && !await ask('Закрыть без сохранения?', 'Последние правки не попали в базу. Они останутся в этом браузере.', 'Закрыть', true)) return; }
   else if (!await ask('Закрыть без обновления?', 'На сайте останется прежняя версия, правки пропадут.', 'Закрыть', true)) return; else drop(); }
  clearTimeout(timer); cur = null; dirty = false; be.classList.remove('on'); document.body.style.overflow = ''; draw(); };

 /* text tools */
 const ins = (ta, before, after, ph) => { const s = ta.selectionStart, e = ta.selectionEnd, t = ta.value.slice(s, e) || ph || ''; ta.focus(); ta.setRangeText(before + t + after, s, e, 'end'); ta.setSelectionRange(s + before.length, s + before.length + t.length); ta.dispatchEvent(new Event('input', {bubbles: true})); };
 const lines = (ta, fn, ph) => { let s = ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1, e = ta.value.indexOf('\n', ta.selectionEnd); if (e < 0) e = ta.value.length; const t = (ta.value.slice(s, e) || ph).split('\n').map(fn).join('\n'); ta.focus(); ta.setRangeText(t, s, e, 'end'); ta.dispatchEvent(new Event('input', {bubbles: true})); };
 const block = (ta, t, sel) => { const s = ta.selectionEnd, b = ta.value.slice(0, s), pre = !b || b.endsWith('\n\n') ? '' : b.endsWith('\n') ? '\n' : '\n\n', x = pre + t + '\n\n'; ta.focus(); ta.setRangeText(x, s, s, 'end'); if (sel) { const i = s + x.indexOf(sel); ta.setSelectionRange(i, i + sel.length); } ta.dispatchEvent(new Event('input', {bubbles: true})); };
 const tool = k => { const ta = $('.be-body', be), clean = l => l.replace(/^(#{2,3} |- \[ \] |- |\d+\. |!> |> )/, '');
  if (k === 'h2') lines(ta, l => '## ' + clean(l), 'Подзаголовок'); if (k === 'h3') lines(ta, l => '### ' + clean(l), 'Подзаголовок');
  if (k === 'b') ins(ta, '**', '**', 'важное'); if (k === 'i') ins(ta, '*', '*', 'слово');
  if (k === 'ul') lines(ta, l => '- ' + clean(l), 'пункт'); if (k === 'ol') lines(ta, (l, i) => `${i + 1}. ` + clean(l), 'пункт'); if (k === 'chk') lines(ta, l => '- [ ] ' + clean(l), 'проверить');
  if (k === 'q') lines(ta, l => '> ' + clean(l), 'Фраза, которую хочется запомнить'); if (k === 'tip') lines(ta, l => '!> ' + clean(l), 'Совет');
  if (k === 'tbl') block(ta, '| Что | Зачем |\n| --- | --- |\n| Первое | Пояснение |\n| Второе | Пояснение |', 'Что');
  if (k === 'a') { const u = prompt('Адрес: https://… или страница сайта, например /work', 'https://'); if (u && u !== 'https://') ins(ta, '[', `](${u.trim()})`, 'текст ссылки'); }
  if (k === 'yt') { const u = prompt('Ссылка на видео YouTube'); if (u) /youtu/.test(u) ? block(ta, u.trim()) : toast('Это не похоже на YouTube', true); }
  if (k === 'pr') { const K = Object.keys(SERVICES).filter(Boolean), n = prompt('Чья цена? Номер:\n' + K.map((x, i) => `${i + 1}. ${SERVICES[x]}`).join('\n')); if (K[n - 1]) ins(ta, `{{price:${K[n - 1]}}}`, ''); }
  if (k === 'img' || k === 'cmp') { const i = $('#be-file', be); i.dataset.m = k; i.value = ''; i.click(); } };
 const upload = async (files, mode) => { const imgs = [...files].filter(x => /^image\//.test(x.type)); if (!imgs.length) return toast('Нужны картинки', true); if (!cur.title && !cur.title_r) return toast('Сначала напиши заголовок', true);
  if (mode === 'cmp' && imgs.length !== 2) return toast('Для «было / стало» выбери два фото', true);
  slugs(); say('Загружаю фото…'); const out = [], alt = 'опиши, что на фото';
  try { for (const x of imgs) out.push(`![${alt}](${await A.put(await A.toWebp(x, 1800), `blog/${cur.slug}/${Date.now().toString(36)}${out.length}.webp`)})`); } catch (e) { say('Фото не загрузилось', true); return toast(e.message, true); }
  block($('.be-body', be), mode === 'cmp' ? ':::compare\n' + out.join('\n') + '\n:::' : out.join('\n'), alt); };
 /* cover: full WebP for the page and a 1200×630 JPG for link previews */
 const cover = async x => { if (!x || !/^image\//.test(x.type)) return toast('Нужна картинка: JPG, PNG или WebP', true); if (!cur.title && !cur.title_r) return toast('Сначала напиши заголовок', true);
  const c = cur; slugs(); say('Загружаю обложку…'); const v = Date.now().toString(36);
  try { const im = await createImageBitmap(x), cv = document.createElement('canvas'); cv.width = 1200; cv.height = 630; const k = Math.max(1200 / im.width, 630 / im.height); cv.getContext('2d').drawImage(im, (1200 - im.width * k) / 2, (630 - im.height * k) / 2, im.width * k, im.height * k);
   const jpg = await new Promise(r => cv.toBlob(r, 'image/jpeg', .86)), path = `blog/${c.slug}/og-${v}.jpg`; const {error} = await sb.storage.from('work').upload(path, jpg, {contentType: 'image/jpeg', upsert: true, cacheControl: '31536000'}); if (error) throw error;
   c.cover_url = await A.put(await A.toWebp(x, 1800), `blog/${c.slug}/cover-${v}.webp`); c.og_url = sb.storage.from('work').getPublicUrl(path).data.publicUrl; if (cur === c) { build(); touch(); }
  } catch (e) { say('Обложка не загрузилась', true); toast(e.message, true); } };

 be.addEventListener('input', e => { const t = e.target, d = t.dataset; if (t.type === 'file') return;
  if (d.k) { cur[d.k] = t.type === 'checkbox' ? t.checked : t.value;
   if (d.k === 'title' + L) { $('header h3', be).textContent = t.value || 'Новая статья'; if (!cur.published_at) { cur['slug' + L] = slugify(t.value, 80); $(`[data-k="slug${L}"]`, be).value = cur['slug' + L]; } } }
  else if (d.s) cur.seo = {...cur.seo, [d.s]: t.value};
  else if (d.f) cur.faq[+t.closest('.fq').dataset.i][d.f] = t.value;
  else if (d.w) cur.works = t.checked ? [...cur.works, d.w] : cur.works.filter(x => x !== d.w);
  else if ('date' in d) { cur.published_at = t.value ? new Date(t.value).toISOString() : (cur.status === 'published' ? cur.published_at : null); const b = $('[data-pub]', be); if (b) b.textContent = cur.published_at && new Date(cur.published_at) > new Date() ? 'Запланировать' : 'Опубликовать'; }
  else return; touch(); });
 be.addEventListener('change', e => { const t = e.target; if (t.type !== 'file' || !t.files.length) return; t.id === 'be-file' ? upload(t.files, t.dataset.m) : cover(t.files[0]); });
 be.addEventListener('click', async e => { const t = e.target, b = t.closest('button'); if (!b) return; const d = b.dataset;
  if ('x' in d) return close(); if ('l' in d) { L = d.l; return build(); } if (d.t) return tool(d.t);
  if ('pv' in d) { be.classList.toggle('pv'); b.textContent = be.classList.contains('pv') ? 'Текст' : 'Превью'; return; }
  if ('fadd' in d) { cur.faq.push({q: '', a: '', qr: '', ar: ''}); faqs(); $('#be-faq .fq:last-child input').focus(); return; }
  if ('frm' in d) { cur.faq.splice(+b.closest('.fq').dataset.i, 1); faqs(); return touch(); }
  if ('save' in d) { b.disabled = true; if (await save()) toast(cur.status === 'published' ? 'Обновлено. На сайте через минуту-две' : 'Сохранено'); b.disabled = false; return; }
  if ('pub' in d) { b.disabled = true; await publish(); b.disabled = false; return; }
  if ('un' in d) { if (await ask('Снять с сайта?', 'Статья вернётся в черновики, ссылка на неё перестанет работать.', 'Снять', true) && await setStatus('draft', 'Снято с сайта')) build(); return; }
  if ('arch' in d) { if (await ask('Убрать в архив?', 'Статья исчезнет с сайта. Вернуть можно в любой момент.', 'В архив', true) && await setStatus('archived', 'В архиве')) { dirty = false; close(); } return; }
  if ('back' in d) { if (await setStatus('draft', 'Вернул в черновики')) build(); return; }
  if ('del' in d && await ask('Удалить навсегда?', 'Текст пропадёт без возможности вернуть.', 'Удалить', true)) { clearTimeout(timer); const id = cur.id, {error} = await sb.from('posts').delete().eq('id', id); if (error) return toast(error.message, true); drop(); dirty = false; posts = posts.filter(p => p.id !== id); close(); toast('Удалено'); } });
 be.addEventListener('dragover', e => { const z = e.target.closest('.be-body,#be-cov'); if (z && e.dataTransfer.types.includes('Files')) { e.preventDefault(); z.classList.add(z.id ? 'over' : 'drop'); } });
 be.addEventListener('dragleave', e => { const z = e.target.closest('.be-body,#be-cov'); if (z) z.classList.remove(z.id ? 'over' : 'drop'); });
 be.addEventListener('drop', e => { const z = e.target.closest('.be-body,#be-cov'); if (!z || !e.dataTransfer.files.length) return; e.preventDefault(); z.classList.remove(z.id ? 'over' : 'drop'); z.id ? cover(e.dataTransfer.files[0]) : upload(e.dataTransfer.files, 'img'); });
 be.addEventListener('paste', e => { if (e.target.matches('.be-body') && e.clipboardData.files.length) { e.preventDefault(); upload(e.clipboardData.files, 'img'); } });
 addEventListener('keydown', e => { if (!cur || $('#dlg').classList.contains('on')) return; const m = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
  if (e.key === 'Escape') { e.preventDefault(); return close(); }
  if (m && k === 's') { e.preventDefault(); e.stopImmediatePropagation(); save().then(ok => ok && toast(cur && cur.status === 'published' ? 'Обновлено. На сайте через минуту-две' : 'Сохранено')); return; }
  if (m && e.target.matches('.be-body') && {b: 1, i: 1, k: 1}[k]) { e.preventDefault(); tool(k === 'k' ? 'a' : k); } }, true);
 addEventListener('beforeunload', e => { if (cur && dirty) { e.preventDefault(); e.returnValue = ''; } });

 window.CK_BLOG = {load, create, open: () => !!cur};
})();
