/* Case texts by the author, shown while the same fields are empty in the admin. As soon as a case gets any text there,
   the admin version wins and the entry here is ignored. Same rules as in the admin: blank line = paragraph, "- " lines = list. */
const CASES = {
 'des-champs': {
  year: 2026,
  link: 'https://play.google.com/store/apps/details?id=com.deschampsglobal.incubator',
  d: 'Mobile app for a Bluetooth and Wi-Fi egg incubator: it sets the machine up, runs the hatch and alerts the farmer when something goes wrong.',
  dr: 'Мобильное приложение для инкубатора с Bluetooth и Wi-Fi: настраивает аппарат, ведёт инкубацию и предупреждает фермера, если что-то пошло не так.',
  story: {
   task: 'Make a 21-day process readable at a glance for owners busy with other farm work, and for the helpers and technicians who share the machine.',
   task_r: 'Сделать процесс длиной в 21 день понятным с одного взгляда: и для владельца, занятого другой работой на ферме, и для помощников и техников, которые пользуются тем же аппаратом.',
   sol: 'I designed the product end to end: flows, 68 screens covering every empty, error and offline state, the UI kit and store assets.\n\n- Setup takes six screens and two typed fields.\n- Temperature and humidity are visible on the Dashboard with no taps.\n- Each of the 7 alert types has its own switch.',
   sol_r: 'Я спроектировал продукт целиком: сценарии, 68 экранов со всеми пустыми состояниями, ошибками и работой без сети, UI-кит и материалы для магазинов приложений.\n\n- Настройка занимает шесть экранов и два поля ввода.\n- Температура и влажность видны на главном экране без единого нажатия.\n- У каждого из 7 типов уведомлений свой переключатель.',
   res: 'The app launched on Google Play and the App Store in August 2026 in four languages. Post-launch metrics are still to come.',
   res_r: 'Приложение вышло в Google Play и App Store в августе 2026 года на четырёх языках. Метрики после запуска ещё впереди.',
  },
 },
};
const silent = w => !w.d && !w.dr && !Object.values(w.story || {}).some(Boolean);
const fillIn = w => { const c = CASES[w.id]; return c && silent(w) ? {...w, d: c.d, dr: c.dr, story: c.story, link: w.link || c.link, year: w.year || c.year} : w; };
module.exports = {CASES, fillIn, ids: Object.keys(CASES)};
