/* Words for the server-rendered pages: /prices, /band-logos, /work/<case>, and the search titles of the static pages.
   Every line is written twice, by ear, not translated. [en, ru]. No long dashes. {{price:key}} follows the price list (api/_site.js + admin). */

/* search titles and descriptions; api/ru.js puts the Russian ones into the static pages, tools/check.js compares the English ones with the HTML */
const META = {
 '/': {
  en: ['Band logos, cover art & artist websites · cookiekiller™', 'Independent designer for bands and labels: logos, covers, merch and websites. Prices from €90, 50% up front, source files and full rights are yours.'],
  ru: ['Логотипы групп, обложки, сайты артистов · cookiekiller™', 'Независимый дизайнер для групп и лейблов: логотипы, обложки, мерч и сайты. Цены от 90 €, предоплата 50%, исходники и все права остаются у тебя.']},
 '/work': {
  en: ['Portfolio: band logos, covers, websites · cookiekiller™', 'Band logos, cover art and websites with the story behind each one: what the client needed, what I drew and why it looks that way.'],
  ru: ['Портфолио: логотипы групп, обложки, сайты · cookiekiller™', 'Логотипы групп, обложки и сайты с историей: что было нужно клиенту, что я нарисовал и почему именно так.']},
 '/about': {
  en: ['Cookie, designer for bands and labels · cookiekiller™', 'I draw band logos, covers and merch, then build the website they live on. How a project goes: brief, directions, two rounds of changes, files and rights.'],
  ru: ['Cookie, дизайнер для групп и лейблов · cookiekiller™', 'Рисую логотипы групп, обложки и мерч, а потом собираю сайт, на котором всё это живёт. Как идёт проект: бриф, направления, два круга правок, файлы и права.']},
 '/labels': {
  en: ['Design for record labels from €990 a month · cookiekiller™', 'One designer for the whole roster: covers, logos, merch and stories ready before release day. Start with a free roster audit in 48 hours.'],
  ru: ['Дизайн для лейблов от 990 € в месяц · cookiekiller™', 'Один дизайнер на весь ростер: обложки, логотипы, мерч и сторис готовы до дня релиза. Начни с бесплатного аудита ростера за 48 часов.']},
 '/contact': {
  en: ['Start a project: brief or Telegram · cookiekiller™', 'Send a five-minute brief or write in Telegram. You get scope, date and price, usually within a day and never later than 48 hours.'],
  ru: ['Начать проект: бриф или Telegram · cookiekiller™', 'Отправь бриф за пять минут или напиши в Telegram. Объём, дату и цену пришлю обычно за сутки, максимум за 48 часов.']},
 '/prices': {
  en: ['Prices: band logo, cover art, artist website · cookiekiller™', 'Band logo from {{price:band-logo}}, cover from {{price:cover}}, artist website from {{price:artist-site}}. Two rounds of changes, source files and full rights included.'],
  ru: ['Цены: логотип группы, обложка, сайт артиста · cookiekiller™', 'Логотип группы от {{price:band-logo}}, обложка от {{price:cover}}, сайт артиста от {{price:artist-site}}. Два круга правок, исходники и все права входят.']},
 '/band-logos': {
  en: ['Band logo design, hand-drawn · cookiekiller™', 'Hand-drawn band logos and sigils from {{price:band-logo}}. Readable on an avatar, a patch and a backdrop. Two rounds of changes, vector files, full copyright.'],
  ru: ['Логотип для группы на заказ · cookiekiller™', 'Рисованные логотипы и сигилы для групп от {{price:band-logo}}. Читаются на аватарке, нашивке и бэкдропе. Два круга правок, вектор и все авторские права.']},
 '/privacy': {
  en: ['Privacy policy · cookiekiller™', 'What the site and the brief form collect, why, how long it is kept, who else receives it, and how to get your data back or have it deleted.'],
  ru: ['Политика конфиденциальности · cookiekiller™', 'Что собирают сайт и форма брифа, зачем, сколько это хранится, кто ещё получает данные и как их запросить или удалить.']},
 '/cookies': {
  en: ['Cookie policy · cookiekiller™', 'The site sets no cookies of its own and has no trackers. The full list of what stays in your browser, why, and how to delete it.'],
  ru: ['Политика cookies · cookiekiller™', 'Сайт не ставит собственных cookies и ни за кем не следит. Полный список того, что остаётся в браузере, зачем это нужно и как удалить.']},
 '/terms': {
  en: ['Terms of use · cookiekiller™', 'How a project starts, payment, changes, cancellation and refunds, the 14 days consumers have to withdraw, and who owns the finished work.'],
  ru: ['Условия использования · cookiekiller™', 'Как начинается проект, оплата, правки, отмена и возврат денег, 14 дней на отказ для потребителей и кому принадлежит готовая работа.']},
};

/* money and rights: the same answers everywhere, so the pages can never disagree */
const MONEY = [
 [['How does payment work?', '50% up front to start. The other 50% when you have seen the finished work and approved it. After that I send every file.'],
  ['Как проходит оплата?', '50% предоплаты, и я начинаю. Остальные 50% - когда ты увидел готовую работу и подтвердил её. Сразу после этого присылаю все файлы.']],
 [['What if I cancel the project?', 'Before I show the first directions, you get 100% of the prepayment back. After that it stays with me for the work already done, and you do not pay the second half. If I miss the agreed date through my own fault, you can cancel at any stage and I return everything you paid. Sketches of a cancelled project stay with me.'],
  ['А если я отменю проект?', 'До показа первых направлений верну 100% предоплаты. После показа она остаётся у меня за сделанную работу, а вторую половину ты не платишь. Если я сорвал согласованный срок по своей вине, можешь отменить проект на любом этапе, и я верну всё, что ты заплатил. Эскизы отменённого проекта остаются у меня.']],
 [['Who owns the work?', 'You do. After the final payment you get full copyright in the finished work: print it, sell it, animate it, register it. I only keep the right to show it in my portfolio and on my social media.'],
  ['Кому принадлежит работа?', 'Тебе. После полной оплаты все авторские права на готовую работу переходят к тебе: печатай, продавай, анимируй, регистрируй. За мной остаётся только право показывать её в портфолио и соцсетях.']],
 [['Do I get the source files?', 'Yes, always. The working files, plus everything exported for print and screens. You never have to come back to me just to change a size.'],
  ['Исходники отдаёшь?', 'Да, всегда. Рабочие файлы и всё, что нужно для печати и экранов. Чтобы поменять размер, возвращаться ко мне не придётся.']],
 [['How many changes are included?', 'Two rounds in every project. A round is one message with everything you want to change, from one person who decides. In the monthly plan changes are not limited within one brief.'],
  ['Сколько правок входит?', 'Два круга в каждом проекте. Круг - это одно сообщение со всеми правками от одного человека, который принимает решение. В подписке правки в рамках одного брифа не ограничены.']],
 [['When will it be ready?', 'The usual time stands next to every price, from the prepayment to the finished work. It is a guide: the exact date depends on the brief and my queue, and we agree on it before you pay anything. Tell me the release or show date in the brief. If I cannot make your date, I say so straight away. If your changes move the date, we agree on a new one before I go on.'],
  ['Когда будет готово?', 'Обычный срок указан рядом с каждой ценой: от предоплаты до готовой работы. Это ориентир, а точная дата зависит от брифа и очереди, и мы согласуем её до оплаты. Напиши в брифе дату релиза или концерта. Если к твоей дате не успеваю, скажу сразу. Если срок сдвигают твои правки, сначала договоримся о новой дате, потом продолжу.']],
 [['Who is this not for?', 'Free work “for exposure”, budgets under €50 and anything illegal. For vet volunteers and shelters there are special terms, write to me.'],
  ['Кому я откажу?', 'Тем, кто ищет бесплатно «за рекламу», с бюджетом до 50 € и с чем угодно нелегальным. Для ветеринарных волонтёров и приютов есть особые условия, напиши мне.']],
];

/* the usual time from the prepayment to the finished work, two rounds of changes included. A guide, not a promise: the exact date is agreed before payment */
const TIME = {
 'single': ['2 weeks', '2 недели'], 'release-kit': ['3 weeks', '3 недели'], 'turnkey': ['6-8 weeks', '6-8 недель'],
 'band-logo': ['2-3 weeks', '2-3 недели'], 'cover': ['1-2 weeks', '1-2 недели'], 'canvas': ['2-3 business days', '2-3 рабочих дня'], 'poster': ['3-5 business days', '3-5 рабочих дней'],
 'merch': ['1 week', '1 неделя'], 'artist-identity': ['3-4 weeks', '3-4 недели'], 'artist-site': ['4-6 weeks', '4-6 недель'],
 'logo': ['2-3 weeks', '2-3 недели'], 'social-kit': ['1-2 weeks', '1-2 недели'], 'packaging': ['2-3 weeks', '2-3 недели'], 'landing': ['2-3 weeks', '2-3 недели'],
 'branding': ['3-4 weeks', '3-4 недели'], 'site': ['4-6 weeks', '4-6 недель'], 'product': ['4-8 weeks', '4-8 недель'],
};

const PRICES = {
 h: [['PRICES.', 'NO GUESSING.'], ['ЦЕНЫ.', 'БЕЗ ГАДАНИЙ.']],
 lead: ['Every price starts with “from”. The exact one depends on the brief, and you know it before you pay. Half up front, half when you approve the work. Then all files and all rights are yours.',
  'Каждая цена начинается со слова «от». Точная зависит от брифа, и ты знаешь её до оплаты. Половина сразу, половина, когда работа подтверждена. После этого все файлы и все права твои.'],
 packs: [
  {id: 'single', key: 'single', who: 'artists', what: 'release', tag: ['One track, one date', 'Один трек, одна дата'], n: ['SINGLE', 'СИНГЛ'],
   for: ['Everything a single needs to look finished on release day.', 'Всё, чтобы сингл в день релиза выглядел готовым.'],
   li: [['Cover art with every crop for stores and socials', 'Spotify Canvas loop from the cover', 'Three stories: announce, countdown, out now', 'Two rounds of changes'],
    ['Обложка и все кропы для площадок и соцсетей', 'Луп для Spotify Canvas из обложки', 'Три сторис: анонс, отсчёт, уже вышел', 'Два круга правок']]},
  {id: 'release-kit', key: 'release-kit', apart: ['cover', 'social-kit', 'merch'], sum: ['Cover, social kit, merch apart', 'Обложка, соцсети и мерч отдельно'], hot: true, who: 'artists', what: 'release', tag: ['EP or album', 'EP или альбом'], n: ['RELEASE KIT', 'РЕЛИЗ'],
   for: ['One look for the record, the feed and the merch table.', 'Один образ для пластинки, ленты и стола с мерчем.'],
   li: [['Cover art with every crop', 'Promo visuals for the campaign', 'Social pack your team fills in', 'One merch design, ready for print', 'Two rounds of changes'],
    ['Обложка и все кропы', 'Промо-визуалы для кампании', 'Пакет для соцсетей, который команда заполняет сама', 'Один принт для мерча, готовый к печати', 'Два круга правок']]},
  {id: 'turnkey', key: 'turnkey', apart: ['artist-identity', 'artist-site'], sum: ['Identity and website apart', 'Айдентика и сайт отдельно'], who: 'artists', what: 'identity', tag: ['Launch or rebrand', 'Запуск или ребрендинг'], n: ['ARTIST TURNKEY', 'АРТИСТ ПОД КЛЮЧ'],
   for: ['From the sigil to a live website, drawn and built by one person.', 'От сигила до работающего сайта. Рисует и собирает один человек.'],
   li: [['Logo and sigil', 'Type, colours and a guide', 'Website with releases, tour dates and merch', 'Launch, plus help on the first days', 'Two rounds of changes at each stage'],
    ['Логотип и сигил', 'Шрифты, цвета и гайд', 'Сайт с релизами, датами тура и мерчем', 'Запуск и помощь в первые дни', 'Два круга правок на каждом этапе']]},
 ],
 ready: ['Usually ready in', 'Обычно готово за'], save: ['You save', 'Экономишь'],
 one: [['ONE BY ONE', 'Need a single thing? One project, one price, done by me from the first sketch to the final files. Under each price is the usual time, the exact date is agreed before you pay.'],
  ['ПО ОТДЕЛЬНОСТИ', 'Нужна одна вещь? Один проект, одна цена, всё делаю сам: от первого эскиза до финальных файлов. Под ценой указан обычный срок, точную дату согласуем до оплаты.']],
 cols: [
  {h: ['ON STAGE', 'НА СЦЕНЕ'], who: 'artists', rows: [
   ['band-logo', ['Hand-drawn wordmark, vector files for merch and print.', 'Рисованный леттеринг, вектор под мерч и печать.']],
   ['cover', ['Single or EP cover with every crop for stores and socials.', 'Обложка сингла или EP со всеми кропами для площадок и соцсетей.']],
   ['canvas', ['A vertical 3-8 second loop made from your cover.', 'Вертикальный луп на 3-8 секунд из твоей обложки.']],
   ['poster', ['Concert or tour poster, print-ready, plus a story version.', 'Концертная или туровая афиша под печать плюс версия для сторис.']],
   ['merch', ['T-shirt, hoodie or patch artwork, separated for print.', 'Принт для футболки, худи или нашивки, разложенный под печать.']],
   ['artist-identity', ['Logo, sigil, type, colours and a guide that carries every release and tour.', 'Логотип, сигил, шрифты, цвета и гайд, на котором держатся все релизы и туры.']],
   ['artist-site', ['Releases, tours, merch and drops for fans in one place: designed, built and launched.', 'Релизы, туры, мерч и дропы для фанатов в одном месте: дизайн, вёрстка и запуск.']]]},
  {h: ['IN BUSINESS', 'В БИЗНЕСЕ'], who: 'brands', rows: [
   ['logo', ['A logo with variations for every format.', 'Логотип с вариантами под любые форматы.']],
   ['social-kit', ['Post and story templates your team can fill in.', 'Шаблоны постов и сторис, которые команда заполняет сама.']],
   ['packaging', ['Label, box or bag design, ready for the printer.', 'Этикетка, коробка или пакет, готовые к передаче в типографию.']],
   ['landing', ['Designed, built responsive and launched.', 'Дизайн, адаптивная вёрстка и запуск.']],
   ['branding', ['Logo, colours, type, guidelines and launch assets.', 'Логотип, цвета, шрифты, гайдлайн и стартовые материалы.']],
   ['site', ['Design, build and a simple admin to edit content.', 'Дизайн, вёрстка и простая админка для контента.']],
   ['product', ['Apps, dashboards and marketplaces: UX flows, UI kit and a clickable prototype.', 'Приложения, дашборды и маркетплейсы: UX-сценарии, UI-кит и кликабельный прототип.']]]},
 ],
 sub: [['EVERY MONTH', 'Something ships every week? Take a month instead of a quote for each cover. One task at a time, pause whenever you like.'],
  ['КАЖДЫЙ МЕСЯЦ', 'Что-то выходит каждую неделю? Бери месяц, а не смету на каждую обложку. Одна задача за раз, пауза - когда захочешь.']],
 plans: [
  {key: 'subscription', who: 'labels', tag: ['Labels · artists', 'Лейблам · артистам'], n: 'THE BATCH',
   for: ['Everything a release cycle eats: logos, covers, merch, posters and socials.', 'Всё, чем питается релизный цикл: логотипы, обложки, мерч, афиши и соцсети.'],
   li: [['Room for 7-10 tasks a month, one at a time', '2-3 business days for a task', 'Changes are not limited within a brief', 'Everything in Telegram, no calls'],
    ['В месяц помещается 7-10 задач, по одной за раз', '2-3 рабочих дня на задачу', 'Правки в рамках брифа без лимита', 'Всё в Telegram, без созвонов']]},
  {key: 'subscription-full', hot: true, who: 'brands', tag: ['Brands · products', 'Брендам · продуктам'], n: 'THE FULL OVEN',
   for: ['The Batch, plus websites, landing pages and product UI, with a weekly call.', 'Всё из The Batch, плюс сайты, лендинги и интерфейсы продукта, и созвон раз в неделю.'],
   li: [['Room for 7-10 tasks a month, one at a time', '2-3 business days for a task', 'Changes are not limited within a brief', 'Websites, landings, app and product UI', 'A 30-minute call every week'],
    ['В месяц помещается 7-10 задач, по одной за раз', '2-3 рабочих дня на задачу', 'Правки в рамках брифа без лимита', 'Сайты, лендинги, приложения и UI продукта', 'Созвон на 30 минут раз в неделю']]},
 ],
 terms: ['Full terms', 'Все условия'],
 rulesH: ['HOW THE MONTH WORKS', 'КАК УСТРОЕН МЕСЯЦ'],
 rules: [
  [['What counts as one task', 'A piece of work I can deliver in one turnaround: one screen, one banner, one design concept or one website section.'],
   ['Что считается одной задачей', 'Работа, которую я могу сдать за один срок: один экран, один баннер, один дизайн-концепт или одна секция сайта.']],
  [['How the queue works', 'One task is always in progress. As soon as it is delivered, I take the next one from your list. Nothing runs in parallel, that is why there is no quote for every task.'],
   ['Как устроена очередь', 'В работе всегда одна задача. Как только она сдана, беру следующую из твоего списка. Параллельно ничего не делается, поэтому каждую задачу не нужно оценивать отдельно.']],
  [['Large tasks', 'A landing page with ten sections is not one task. I split it with you into several and work through them one after another, so the dates stay honest.'],
   ['Большие задачи', 'Лендинг на десять секций - это не одна задача. Вместе делим его на несколько и идём по очереди, чтобы сроки оставались честными.']],
  [['2-3 business days', 'This is the date the task is ready, not hours of non-stop work. Weekends do not count.'],
   ['2-3 рабочих дня', 'Это дата, к которой задача готова, а не часы непрерывной работы. Выходные не считаются.']],
  [['Changes', 'Not limited within the same brief, but they go into the same queue: until they are closed, the next task waits. A new idea or a change of direction is the next task.'],
   ['Правки', 'В рамках того же брифа не ограничены, но идут в ту же очередь: пока правки не закрыты, следующая задача ждёт. Новая идея или смена направления - это следующая задача.']],
  [['Pause and cancellation', 'Pause or cancel any time. You owe nothing for the months that are left.'],
   ['Пауза и отмена', 'Пауза или отмена в любой момент. За оставшиеся месяцы ты ничего не должен.']],
 ],
 faqH: ['MONEY AND RIGHTS', 'ДЕНЬГИ И ПРАВА'],
};

/* the release calendar at the end of /prices. Days and tasks repeat the timeline of the article "release-artwork-checklist": change them together */
const CAL = {
 h: ['DROPPING SOON?', 'СКОРО РЕЛИЗ?'],
 lead: ['Not ordering yet? Set your release date and see what has to be ready, and when.', 'Пока не заказываешь? Поставь дату релиза и смотри, что и к какому дню должно быть готово.'],
 date: ['Release date', 'Дата релиза'], left: ['days before', 'дней до релиза'], after: ['days after', 'дней после'], zero: ['DAY 0', 'ДЕНЬ 0'],
 go: ['Get the full checklist', 'Открыть весь чек-лист'], late: ['Passed', 'Прошло'],
 tight: ['Less than three weeks left. It is tight, so <a href="https://t.me/cookiekiller_design" target="_blank" rel="noopener">message me in Telegram</a> first.', 'Меньше трёх недель, это впритык. Сначала <a href="https://t.me/cookiekiller_design" target="_blank" rel="noopener">напиши мне в Telegram</a>.'],
 days: [[-21, ['Idea, colours and type', 'Идея, цвета и шрифт']], [-14, ['Cover approved, teaser goes out', 'Обложка утверждена, выходит тизер']], [-10, ['Cover sent to the distributor', 'Обложка у дистрибьютора']], [-7, ['Pre-save link everywhere', 'Пресейв стоит везде']],
  [-3, ['Canvas is up, countdown runs', 'Canvas загружен, идёт отсчёт']], [0, ['Release day, “out now” posts', 'Релиз и посты «уже вышло»']], [7, ['Merch and tour posters', 'Мерч и афиши тура']]]
};

const LOGOS = {
 h: [['BAND LOGOS', 'FOR THE BACK ROW.'], ['ЛОГОТИПЫ ГРУПП', 'ДЛЯ ПОСЛЕДНЕГО РЯДА.']],
 lead: ['Hand-drawn wordmarks and sigils for metal, rock, punk and everything loud. One mark that reads on a 40 px avatar, on a patch and on the backdrop behind your drummer.',
  'Рисованный леттеринг и сигилы для метала, рока, панка и всего громкого. Один знак, который читается на аватарке 40 px, на нашивке и на бэкдропе за барабанщиком.'],
 go: ['Start a project', 'Начать проект'], all: ['All prices', 'Все цены'],
 soft: ['Take the release checklist: every file and its deadline', 'Забери чек-лист релиза: все файлы и сроки'],
 whoH: ['WHEN BANDS WRITE TO ME', 'КОГДА МНЕ ПИШУТ'],
 who: [
  [['First release', 'The songs are ready, but the name is still set in a free font that three other bands on the bill use too.'], ['Первый релиз', 'Песни готовы, а название всё ещё набрано бесплатным шрифтом, как у трёх других групп на той же афише.']],
  [['First merch', 'The old logo is a flat picture. On a shirt it turns to mush, and the printer keeps asking for a vector.'], ['Первый мерч', 'Старый логотип - просто картинка. На футболке он расплывается, а типография просит вектор.']],
  [['New sound', 'New line-up, heavier record, and a logo from a band you no longer are.'], ['Новый звук', 'Новый состав, альбом тяжелее, а логотип остался от группы, которой вас больше нет.']],
 ],
 worksH: ['FROM THE OVEN', 'ИЗ ПЕЧИ'], case: ['Read the case', 'Смотреть кейс'],
 getH: ['WHAT YOU GET', 'ЧТО ТЫ ПОЛУЧАЕШЬ'],
 get: [
  [['Wordmark', 'Letters drawn for your name, not a font with effects on top'], ['Леттеринг', 'Буквы, нарисованные под твоё название, а не шрифт с эффектами']],
  [['Small version', 'For avatars, favicons and guitar picks, where the full logo closes up'], ['Малая версия', 'Для аватарок, иконок и медиаторов, где полный логотип слипается']],
  [['One colour', 'For patches, stamps, vinyl and the cheapest screen print'], ['Один цвет', 'Для нашивок, штампов, винила и самой дешёвой шелкографии']],
  [['Files', 'SVG and PDF for print, transparent PNG for screens, plus the working file'], ['Файлы', 'SVG и PDF для печати, прозрачный PNG для экранов и рабочий файл']],
  [['Rights', 'Full copyright after the final payment. No licence fee for merch, ever'], ['Права', 'Все авторские права после полной оплаты. Никаких отчислений с мерча']],
 ],
 priceT: ['A logo starts from {{price:band-logo}}. A separate sigil, a long name or a mirrored symmetric logo costs more, because each of them is drawn by hand. You get the exact price after the brief, before paying anything.',
  'Логотип стоит от {{price:band-logo}}. Отдельный сигил, длинное название или зеркальный симметричный знак дороже: каждый рисуется руками. Точную цену скажу после брифа, до любой оплаты.'],
 stepsH: ['HOW IT GOES', 'КАК ЭТО ИДЁТ'],
 steps: [
  [['Brief', 'Five minutes: name, genre, a link to the music, the date. I answer with scope, date and price, usually within a day.'], ['Бриф', 'Пять минут: название, жанр, ссылка на музыку, дата. Отвечаю объёмом, сроком и ценой, обычно за сутки.']],
  [['Directions', 'Half up front. You see two or three rough directions and pick one before anything is polished.'], ['Направления', 'Половина оплаты вперёд. Показываю два-три черновых направления, ты выбираешь одно до того, как я начну полировать.']],
  [['Drawing', 'I draw the chosen one properly. Two rounds of changes are included.'], ['Отрисовка', 'Рисую выбранное как следует. Два круга правок входят.']],
  [['Files and rights', 'You approve, pay the second half and get every file with full copyright.'], ['Файлы и права', 'Ты подтверждаешь, платишь вторую половину и получаешь все файлы и все права.']],
 ],
 faqH: ['ASKED BEFORE EVERY LOGO', 'СПРАШИВАЮТ ПЕРЕД КАЖДЫМ ЛОГО'],
 faq: [
  [['Can an unreadable logo be a good logo?', 'Yes, if the shape itself is easy to remember and there is a second, simple version for the places where people meet you for the first time.'],
   ['Может ли нечитаемый логотип быть хорошим?', 'Да, если запоминается сама форма и есть вторая, простая версия для мест, где вас видят впервые.']],
  [['Do we need a sigil too?', 'If the name is longer than about eight letters or hard to read, yes. The sigil goes where the name does not fit: avatar, drum skin, patch.'],
   ['Нужен ли ещё и сигил?', 'Если название длиннее восьми букв или трудно читается, да. Сигил живёт там, где надпись не помещается: аватарка, бочка, нашивка.']],
  [['Can we register the logo as a trademark?', 'The rights are yours, so you can file. Whether it is accepted depends on the name and the country, and that is a question for a trademark lawyer.'],
   ['Можно ли зарегистрировать логотип как товарный знак?', 'Права твои, так что заявку подать можно. Примут ли её, зависит от названия и страны, это вопрос к юристу по товарным знакам.']],
 ],
 readH: ['READ BEFORE YOU ORDER', 'ПОЧИТАТЬ ДО ЗАКАЗА'],
};

const CASE = {story: [['task', ['The task', 'Задача']], ['sol', ['The solution', 'Решение']], ['res', ['The result', 'Результат']]], want: ['WANT ONE LIKE THIS?', 'ХОЧЕШЬ ТАК ЖЕ?'], more: ['MORE FROM THE OVEN', 'ЕЩЁ ИЗ ПЕЧИ'], all: ['All work', 'Все работы'],
 short: ['IN SHORT', 'КОРОТКО'], link: ['Open the project', 'Открыть проект'], work: ['Work', 'Работы']};

module.exports = {META, MONEY, TIME, PRICES, LOGOS, CASE, CAL};
