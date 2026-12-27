/* cookiekiller™ - legal texts, EN and RU. The only source: the sheet on every page (js/shell.js), the pages /privacy, /cookies, /terms (api/pages.js) and the admin read them from here.
   After any change set a new `rev` and the dates inside the texts. A text edited in the admin is shown only while its rev is the same,
   so an old copy in the database can never hide a newer version. No long dashes. Every line here describes what the code really does: change the code, change the text. */
'use strict';
(() => {
const MAIL = '<a href="mailto:cookiekiller.design@gmail.com">cookiekiller.design@gmail.com</a>';
const L = {rev: '2026-12-27', en: {}, ru: {}};

/* ---------- privacy ---------- */
L.en.privacy = `<h3>Privacy policy</h3><p class="upd">Last updated: 27 December 2026</p>
<p>In short: I ask only for what I need to answer you. No ads, no tracking cookies, no selling data.</p>
<h4>Who is responsible</h4>
<p>cookiekiller™ is the design practice of Mihail Barascov, Chișinău, Republic of Moldova. I decide why and how your data is used, so I am the “controller”. For any question about your data write to ${MAIL}.</p>
<p>I follow Moldovan Law No. 195/2024 on personal data protection and, for people in the EU and EEA, the General Data Protection Regulation (GDPR).</p>
<h4>What I collect and why</h4>
<ul>
<li><b>The brief.</b> Your name, your email or Telegram, what you need, and anything else you choose to add: who it is for, dates, budget, details, links, where you found me. The page you sent it from, its language and the campaign name from the link, if there was one, come along. I use this to answer you and prepare an offer. Basis: steps you asked for before a contract (Art. 6(1)(b) GDPR).</li>
<li><b>The label audit form.</b> The label name or link, your contact and, if you filled in the checklist, your answers, score and plan. I use this to make the audit you asked for. Basis: the same.</li>
<li><b>Messages.</b> If you write by email, Telegram or Instagram, I use your message and contact to answer. Basis: the same, or my legitimate interest in answering you (Art. 6(1)(f)).</li>
<li><b>Projects.</b> If we work together, I keep the agreement, our messages, the files and the payment records. Basis: the contract (Art. 6(1)(b)) and the law on accounting (Art. 6(1)(c)).</li>
<li><b>Visit counters.</b> I count page views, clicks on a few buttons, the last question answered in a brief that was not sent, forms that failed to send and the score of the finished label checklist, together with the page, the language and the website or campaign that sent the visit. What you type is never included. There are no cookies, visitor IDs or IP addresses in the counters, and I do not use them to identify anyone. They are off if your browser sends “Do Not Track” or “Global Privacy Control”. Basis: my legitimate interest in seeing what works on the site (Art. 6(1)(f)).</li>
<li><b>Technical logs.</b> The hosting and the database receive your IP address, browser, time and the address of the page or file, as any website does, to deliver the site and protect it. Basis: legitimate interest (Art. 6(1)(f)).</li>
</ul>
<p>In the forms only the fields the site asks you to fill in are required: without them I cannot answer. Please do not send passwords, card numbers or health data.</p>
<h4>What stays in your browser</h4>
<p>The site keeps a few records on your own device, including the unsent draft of your brief with everything you typed in it. The full list is in the <a href="/cookies" data-legal="cookies">cookie policy</a>.</p>
<h4>How long I keep it</h4>
<ul>
<li>Briefs, audit requests and messages: while we talk and up to 3 years after the last message.</li>
<li>Agreements and payment records: as long as tax and accounting law requires.</li>
<li>Technical logs: the hosting and database providers delete them on their own schedule. I keep no copies.</li>
<li>Visit counters: no fixed end date, because they say nothing about who you are.</li>
</ul>
<h4>Who else receives it</h4>
<ul>
<li><b>Vercel</b> (USA) hosts the site and passes the forms on.</li>
<li><b>Supabase</b> (Singapore and USA) runs the database with briefs, counters, site settings and portfolio images. Your browser also contacts it directly.</li>
<li><b>Telegram</b> delivers a copy of every brief and audit request to my private chat and keeps it in its cloud under its own privacy policy.</li>
<li><b>Google</b> (Gmail) handles my email.</li>
<li><b>Meta</b> (Instagram), only if you write to me there.</li>
<li><b>Spotify</b> (Sweden), only after you turn on Cursed Radio, and <b>YouTube</b> (Google), only after you start a video in the blog. They then receive your IP address and act under their own policies.</li>
</ul>
<p>I may also have to give data to an authority when the law requires it. Nobody else gets it.</p>
<h4>Transfers to other countries</h4>
<p>Some of these companies work outside Moldova and the EU. Vercel is certified under the EU-US Data Privacy Framework, and the Supabase data agreement includes the EU Standard Contractual Clauses. If you do not want your details to pass through Telegram, send the brief by email instead of the form.</p>
<h4>How it is protected</h4>
<p>The site works over an encrypted connection (HTTPS). Briefs in the database open only after signing in to the admin panel. No system is perfectly safe: if a leak puts you at high risk, I will tell you.</p>
<h4>Your rights</h4>
<p>You can ask me for a copy of your data, to correct or delete it, to limit its use or to hand it over in a common format. You can object to any use based on legitimate interest. Where something rests on your consent, you can withdraw it at any time. It is free: write to ${MAIL} and I will answer within one month. I may ask a question to make sure it is really you.</p>
<p>You can also complain to the National Center for Personal Data Protection of the Republic of Moldova (<a href="https://datepersonale.md" target="_blank" rel="noopener">datepersonale.md</a>) or to the data protection authority of your own country.</p>
<p>I make no automated decisions about you and build no profiles.</p>
<h4>Changes</h4>
<p>If the site starts to handle data differently, I update this page and the date at the top.</p>`;

L.ru.privacy = `<h3>Политика конфиденциальности</h3><p class="upd">Обновлено: 27 декабря 2026</p>
<p>Коротко: я прошу только то, без чего не смогу ответить. Никакой рекламы, следящих cookies и продажи данных.</p>
<h4>Кто отвечает за данные</h4>
<p>cookiekiller™ - это дизайн-практика, которую ведёт Mihail Barascov, Кишинёв, Республика Молдова. Зачем и как используются твои данные, решаю я, то есть я - «оператор данных». По любому вопросу о них пиши на ${MAIL}.</p>
<p>Я соблюдаю Закон Республики Молдова № 195/2024 о защите персональных данных, а для людей из ЕС и ЕЭЗ - Общий регламент по защите данных (GDPR).</p>
<h4>Что я собираю и зачем</h4>
<ul>
<li><b>Бриф.</b> Имя, почта или Telegram, что нужно сделать и всё, что ты решишь добавить: для кого проект, даты, бюджет, подробности, ссылки, откуда ты обо мне узнал. Вместе с ним приходят страница, с которой отправлен бриф, её язык и название кампании из ссылки, если оно было. Это нужно, чтобы ответить и подготовить предложение. Основание: шаги до договора по твоей просьбе (ст. 6(1)(b) GDPR).</li>
<li><b>Форма аудита для лейблов.</b> Название лейбла или ссылка, контакт и, если ты прошёл чек-лист, ответы, балл и план. Это нужно, чтобы сделать аудит, который ты попросил. Основание то же.</li>
<li><b>Сообщения.</b> Если ты пишешь на почту, в Telegram или Instagram, я использую сообщение и контакт, чтобы ответить. Основание то же или мой законный интерес ответить тебе (ст. 6(1)(f)).</li>
<li><b>Проекты.</b> Если мы работаем вместе, я храню договорённости, переписку, файлы и данные об оплате. Основание: договор (ст. 6(1)(b)) и закон о бухгалтерском учёте (ст. 6(1)(c)).</li>
<li><b>Счётчики посещений.</b> Я считаю просмотры страниц, клики по нескольким кнопкам, последний отвеченный вопрос в неотправленном брифе, неудачные отправки форм и балл пройденного чек-листа для лейблов. Рядом записываются страница, язык и сайт или кампания, откуда пришёл посетитель. То, что ты вводишь, туда не попадает. В счётчиках нет cookies, номеров посетителей и IP-адресов, и я не использую их, чтобы кого-то узнать. Они выключены, если браузер передаёт сигнал «Do Not Track» или «Global Privacy Control». Основание: мой законный интерес понимать, что на сайте работает (ст. 6(1)(f)).</li>
<li><b>Технические журналы.</b> Хостинг и база данных получают IP-адрес, данные о браузере, время и адрес страницы или файла, как у любого сайта, чтобы показать сайт и защитить его. Основание: законный интерес (ст. 6(1)(f)).</li>
</ul>
<p>В формах обязательны только те поля, которые сайт просит заполнить: без них я не смогу ответить. Пожалуйста, не присылай пароли, номера карт и сведения о здоровье.</p>
<h4>Что остаётся в твоём браузере</h4>
<p>Несколько записей сайт хранит на твоём устройстве, в том числе неотправленный черновик брифа со всем, что ты в нём написал. Полный список - в <a href="/ru/cookies" data-legal="cookies">политике cookies</a>.</p>
<h4>Сколько я это храню</h4>
<ul>
<li>Брифы, заявки на аудит и сообщения: пока мы общаемся и до 3 лет после последнего сообщения.</li>
<li>Договорённости и данные об оплате: столько, сколько требует налоговый и бухгалтерский закон.</li>
<li>Технические журналы: хостинг и база данных удаляют их по своему расписанию. Копий я не храню.</li>
<li>Счётчики посещений: без конечного срока, потому что они не говорят, кто ты.</li>
</ul>
<h4>Кто ещё их получает</h4>
<ul>
<li><b>Vercel</b> (США) размещает сайт и передаёт формы.</li>
<li><b>Supabase</b> (Сингапур и США) обслуживает базу с брифами, счётчиками, настройками сайта и картинками портфолио. Твой браузер обращается к ней и напрямую.</li>
<li><b>Telegram</b> доставляет копию каждого брифа и заявки на аудит в мой личный чат и хранит её в своём облаке по своей политике.</li>
<li><b>Google</b> (Gmail) обслуживает мою почту.</li>
<li><b>Meta</b> (Instagram), только если ты пишешь мне там.</li>
<li><b>Spotify</b> (Швеция), только после того как ты включишь Cursed Radio, и <b>YouTube</b> (Google), только после того как ты запустишь видео в блоге. Тогда они получают твой IP-адрес и действуют по своим правилам.</li>
</ul>
<p>Ещё я могу быть обязан передать данные госоргану, если этого требует закон. Больше их не получает никто.</p>
<h4>Передача в другие страны</h4>
<p>Часть этих компаний работает за пределами Молдовы и ЕС. Vercel сертифицирован по соглашению EU-US Data Privacy Framework, а соглашение о данных Supabase включает стандартные договорные условия ЕС (SCC). Если не хочешь, чтобы твои данные шли через Telegram, отправь бриф почтой, а не через форму.</p>
<h4>Как это защищено</h4>
<p>Сайт работает по зашифрованному соединению (HTTPS). Брифы в базе открываются только после входа в админку. Полностью безопасных систем не бывает: если утечка создаст для тебя высокий риск, я сообщу.</p>
<h4>Твои права</h4>
<p>Ты можешь попросить копию своих данных, исправить или удалить их, ограничить использование или получить их в распространённом формате. Можно возразить против всего, что основано на законном интересе. Если что-то основано на твоём согласии, его можно отозвать в любой момент. Это бесплатно: напиши на ${MAIL}, и я отвечу в течение месяца. Могу задать вопрос, чтобы убедиться, что пишешь именно ты.</p>
<p>Также можно пожаловаться в Национальный центр по защите персональных данных Республики Молдова (<a href="https://datepersonale.md" target="_blank" rel="noopener">datepersonale.md</a>) или в орган по защите данных своей страны.</p>
<p>Я не принимаю о тебе автоматических решений и не составляю профилей.</p>
<h4>Изменения</h4>
<p>Если сайт начнёт обращаться с данными иначе, я обновлю эту страницу и дату наверху.</p>`;

/* ---------- cookies ---------- */
const table = (head, rows) => `<div class="tbl"><table class="ck"><thead><tr>${head.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
L.en.cookies = `<h3>Cookie policy</h3><p class="upd">Last updated: 27 December 2026</p>
<p>In short: this site sets no cookies of its own and has no trackers. That is why there is no cookie banner.</p>
<h4>What the site keeps in your browser</h4>
<p>Instead of cookies the site uses your browser’s own storage. These records stay on your device and are not sent to me. The brief draft reaches me only when you send the brief.</p>
${table(['Name', 'What it is for', 'How long it stays'], [
 ['ck-brief-draft', 'What you typed in the brief, name and contact included, so a closed tab does not lose it', 'Until you send the brief or clear it'],
 ['ck-view', 'Grid or slider, whichever you chose on the Work page', 'Until you clear it'],
 ['ck-works', 'A copy of the public portfolio, so the page opens faster', 'Until you clear it'],
 ['ck-set', 'A copy of the public site settings: playlist, prices, texts', 'Until you clear it'],
 ['ck-t', 'The name of the next page, for the transition between pages', 'Until the next page opens or you close the tab'],
])}
<p>On a shared computer, clear the site data after you leave if you started a brief and did not send it.</p>
<h4>Spotify and YouTube</h4>
<p>Two players come from other companies. Nothing loads from them until you ask for it.</p>
${table(['Player', 'When it loads', 'What it can store'], [
 ['Spotify', 'After you turn on Cursed Radio', 'Spotify cookies and storage, set and kept under Spotify’s rules'],
 ['YouTube', 'After you start a video in the blog', 'YouTube storage. I use its privacy-enhanced address, youtube-nocookie.com'],
])}
<p>If you do not want this, leave the radio and the videos off: the rest of the site works the same.</p>
<h4>Visit counters</h4>
<p>The counters use neither cookies nor browser storage. What they count is described in the <a href="/privacy" data-legal="privacy">privacy policy</a>. To switch them off, turn on “Do Not Track” or “Global Privacy Control” in your browser.</p>
<h4>How to delete everything</h4>
<p>Open your browser settings and clear the data of this site. It will forget your draft and your chosen view, and nothing else will change. Questions: ${MAIL}.</p>`;

L.ru.cookies = `<h3>Политика cookies</h3><p class="upd">Обновлено: 27 декабря 2026</p>
<p>Коротко: сайт не ставит собственных cookies и ни за кем не следит. Поэтому и баннера про cookies здесь нет.</p>
<h4>Что сайт хранит в твоём браузере</h4>
<p>Вместо cookies сайт использует хранилище самого браузера. Эти записи остаются на твоём устройстве и мне не отправляются. Черновик брифа я получаю, только когда ты отправляешь бриф.</p>
${table(['Имя', 'Зачем', 'Сколько хранится'], [
 ['ck-brief-draft', 'То, что ты написал в брифе, включая имя и контакт, чтобы закрытая вкладка ничего не стёрла', 'Пока не отправишь бриф или не очистишь'],
 ['ck-view', 'Сетка или слайдер: что ты выбрал на странице работ', 'Пока не очистишь'],
 ['ck-works', 'Копия открытого портфолио, чтобы страница открывалась быстрее', 'Пока не очистишь'],
 ['ck-set', 'Копия открытых настроек сайта: плейлист, цены, тексты', 'Пока не очистишь'],
 ['ck-t', 'Название следующей страницы для перехода между страницами', 'Пока не откроется следующая страница или не закроется вкладка'],
])}
<p>Если компьютер общий, а бриф ты начал и не отправил, очисти данные сайта, когда уходишь.</p>
<h4>Spotify и YouTube</h4>
<p>Два плеера принадлежат другим компаниям. Пока ты их не включишь, с их серверов ничего не загружается.</p>
${table(['Плеер', 'Когда загружается', 'Что может сохранить'], [
 ['Spotify', 'Когда ты включаешь Cursed Radio', 'Cookies и записи Spotify по правилам Spotify'],
 ['YouTube', 'Когда ты запускаешь видео в блоге', 'Записи YouTube. Я использую адрес с усиленной приватностью, youtube-nocookie.com'],
])}
<p>Если это не подходит, просто не включай радио и видео: остальной сайт работает так же.</p>
<h4>Счётчики посещений</h4>
<p>Счётчики не используют ни cookies, ни хранилище браузера. Что именно они считают, написано в <a href="/ru/privacy" data-legal="privacy">политике конфиденциальности</a>. Чтобы их отключить, включи в браузере «Do Not Track» или «Global Privacy Control».</p>
<h4>Как всё удалить</h4>
<p>Открой настройки браузера и очисти данные этого сайта. Он забудет черновик и выбранный вид, больше ничего не изменится. Вопросы: ${MAIL}.</p>`;

/* ---------- terms ---------- */
L.en.terms = `<h3>Terms of use</h3><p class="upd">Last updated: 27 December 2026</p>
<p>In short: we agree on scope, price and date in writing. Half is paid up front, half when you approve the work. Then the work is yours.</p>
<h4>Who is who</h4>
<p>This site and its services belong to cookiekiller™, the design practice of Mihail Barascov, Chișinău, Republic of Moldova (“I”). “You” are the person or company that uses the site or orders work. Contact: ${MAIL}.</p>
<h4>Brief and offer</h4>
<p>Sending a brief is free and binds nobody. Prices on the site are starting prices in euros, and the usual times are a guide. Neither is a binding offer. A project starts when we both confirm the scope, price and date in writing, for example by email or in Telegram, and the prepayment arrives. If something in that agreement differs from these terms, the agreement applies.</p>
<h4>Payment</h4>
<p>50% is paid before the start and 50% when you have seen the finished work and approved it. After the second payment I send all the files.</p>
<h4>Changes and dates</h4>
<ul>
<li>A project includes two rounds of changes. A round is one message with everything you want to change, from one person who decides.</li>
<li>If your changes move the date, we agree on a new one in writing before I go on, and the earlier date no longer applies.</li>
</ul>
<h4>If a project is cancelled</h4>
<ul>
<li>Before I show the first design directions, I return the whole prepayment.</li>
<li>After that the prepayment stays with me for the work already done, and you do not pay the second half.</li>
<li>If I miss the agreed date through my own fault, you can cancel at any stage and I return everything you paid.</li>
<li>Sketches and drafts of a cancelled project stay with me and may not be used.</li>
</ul>
<h4>If you order as a consumer</h4>
<p>If you order for yourself, not for a business, and we agree on everything at a distance, the law gives you 14 calendar days to withdraw from the contract without giving a reason. Write to ${MAIL} within that time. If you asked me to start earlier, you pay only for the part done before you withdrew, in proportion to the agreed price. This right ends once the work is fully done, if you agreed to the early start and knew you would lose it.</p>
<p>These terms do not limit any right that the law gives consumers. Where the law gives you more, the law applies.</p>
<h4>Monthly plans</h4>
<ul>
<li>One task is in progress at a time. A task is usually ready in 2-3 business days, and a large one is split into several.</li>
<li>Changes are not limited within the same brief, but they go into the same queue.</li>
<li>You can pause or cancel at any time and owe nothing for the months that are left.</li>
</ul>
<h4>Who owns the work</h4>
<ul>
<li>After full payment all copyright in the finished work passes to you, as far as the law allows, together with the source files. Until then the rights stay with me.</li>
<li>I keep the right to show the work in my portfolio and on social media.</li>
<li>Fonts, stock photos and other third-party material keep their own licences.</li>
</ul>
<h4>What you send me</h4>
<p>Send only texts, photos, logos and other material that you have the right to use. If somebody else’s rights are involved, tell me before I start.</p>
<h4>What is on this site</h4>
<p>The designs, texts and photos here belong to me or to the clients and artists named next to them. You may look, share links and quote with credit. Without written permission you may not copy, sell or retrace the work, use it to train AI or present it as your own.</p>
<p>Names and marks of bands, labels and clients belong to their owners. Showing them does not mean that they endorse this site.</p>
<h4>Links and players</h4>
<p>Telegram, Instagram, Spotify, YouTube and other services work under their own terms. I do not control them and do not answer for their content.</p>
<h4>Responsibility</h4>
<p>I keep the site accurate and working, but I cannot promise that it is always available or free of errors. Nothing here limits responsibility that the law does not allow to be limited.</p>
<h4>Law and language</h4>
<p>These terms follow the law of the Republic of Moldova. If you are a consumer, you also keep the mandatory protection of the country where you live. If we disagree about something, write to me first: most things are solved by one message.</p>
<p>The English and Russian texts say the same thing. If they differ, the English one applies. A project runs under the version that was on the site when we agreed on it.</p>`;

L.ru.terms = `<h3>Условия использования</h3><p class="upd">Обновлено: 27 декабря 2026</p>
<p>Коротко: объём, цену и дату согласуем письменно. Половина оплаты вперёд, половина, когда ты подтвердил работу. После этого работа твоя.</p>
<h4>Кто есть кто</h4>
<p>Сайт и услуги принадлежат cookiekiller™. Это дизайн-практика, которую ведёт Mihail Barascov, Кишинёв, Республика Молдова («я»). «Ты» - человек или компания, которые пользуются сайтом или заказывают работу. Связь: ${MAIL}.</p>
<h4>Бриф и предложение</h4>
<p>Отправить бриф можно бесплатно, и он никого ни к чему не обязывает. Цены на сайте - стартовые, в евро, а обычные сроки - ориентир. Ни то, ни другое не является офертой. Проект начинается, когда мы оба письменно подтвердили объём, цену и дату, например по почте или в Telegram, и пришла предоплата. Если в этой договорённости что-то отличается от условий, действует договорённость.</p>
<h4>Оплата</h4>
<p>50% оплачиваются до начала и 50%, когда ты увидел готовую работу и подтвердил её. После второй оплаты я присылаю все файлы.</p>
<h4>Правки и сроки</h4>
<ul>
<li>В проект входят два круга правок. Круг - это одно сообщение со всеми правками от одного человека, который принимает решение.</li>
<li>Если твои правки сдвигают срок, мы письменно согласуем новую дату до продолжения работы, и прежняя больше не действует.</li>
</ul>
<h4>Если проект отменён</h4>
<ul>
<li>До показа первых дизайн-направлений я возвращаю всю предоплату.</li>
<li>После показа предоплата остаётся у меня за сделанную работу, а вторую половину ты не платишь.</li>
<li>Если я сорвал согласованный срок по своей вине, ты можешь отменить проект на любом этапе, и я верну всё, что ты заплатил.</li>
<li>Эскизы и черновики отменённого проекта остаются у меня, использовать их нельзя.</li>
</ul>
<h4>Если ты заказываешь как потребитель</h4>
<p>Если ты заказываешь для себя, а не для бизнеса, и мы обо всём договорились дистанционно, закон даёт тебе 14 календарных дней, чтобы отказаться от договора без объяснения причин. Напиши в этот срок на ${MAIL}. Если ты попросил начать раньше, оплачивается только часть, сделанная до отказа, пропорционально согласованной цене. Это право заканчивается, когда работа полностью выполнена, если ты согласился на ранний старт и знал, что потеряешь его.</p>
<p>Эти условия не ограничивают права, которые закон даёт потребителям. Если закон даёт тебе больше, действует закон.</p>
<h4>Подписка на месяц</h4>
<ul>
<li>В работе всегда одна задача. Обычно она готова за 2-3 рабочих дня, а большая делится на несколько.</li>
<li>Правки в рамках того же брифа не ограничены, но идут в ту же очередь.</li>
<li>Паузу или отмену можно взять в любой момент. За оставшиеся месяцы ты ничего не должен.</li>
</ul>
<h4>Кому принадлежит работа</h4>
<ul>
<li>После полной оплаты все авторские права на готовую работу переходят к тебе, насколько это позволяет закон, вместе с исходниками. До этого права остаются у меня.</li>
<li>За мной остаётся право показывать работу в портфолио и соцсетях.</li>
<li>У шрифтов, стоковых фото и других чужих материалов остаются их собственные лицензии.</li>
</ul>
<h4>Что ты мне присылаешь</h4>
<p>Присылай только те тексты, фото, логотипы и другие материалы, которые имеешь право использовать. Если затронуты чужие права, скажи об этом до начала работы.</p>
<h4>Что размещено на сайте</h4>
<p>Дизайн, тексты и фото на сайте принадлежат мне либо клиентам и артистам, указанным рядом. Можно смотреть, делиться ссылками и цитировать с указанием автора. Без письменного разрешения нельзя копировать, продавать и перерисовывать работы, обучать на них ИИ и выдавать их за свои.</p>
<p>Названия и знаки групп, лейблов и клиентов принадлежат их владельцам. Их показ не означает, что они рекомендуют этот сайт.</p>
<h4>Ссылки и плееры</h4>
<p>Telegram, Instagram, Spotify, YouTube и другие сервисы работают по своим правилам. Я ими не управляю и не отвечаю за их содержание.</p>
<h4>Ответственность</h4>
<p>Я слежу, чтобы сайт был точным и работал, но не могу обещать, что он всегда доступен и без ошибок. Ничто здесь не ограничивает ответственность, которую закон ограничивать не разрешает.</p>
<h4>Право и язык</h4>
<p>Эти условия подчиняются праву Республики Молдова. Если ты потребитель, за тобой остаётся и обязательная защита страны, где ты живёшь. Если мы в чём-то не согласны, сначала напиши мне: большинство вопросов решается одним сообщением.</p>
<p>Английский и русский тексты говорят одно и то же. Если они расходятся, действует английский. Проект идёт по той версии, которая была на сайте, когда мы о нём договорились.</p>`;

if (typeof window === 'undefined') module.exports = L; else window.CK_LEGAL = L;
})();
