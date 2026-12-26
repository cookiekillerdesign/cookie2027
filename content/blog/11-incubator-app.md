slug: monitoring-app-design-incubator
slug_r: dizayn-prilozheniya-monitoringa-inkubator
cat: brands
service: product
works: des-champs
seo_q: iot app design, monitoring app ux, smart device app interface
seo_qr: дизайн iot приложения, ux приложения мониторинга, интерфейс умного устройства
seo_t: Monitoring app design: lessons from a smart incubator
seo_tr: Дизайн приложения мониторинга на примере умного инкубатора
cover_alt: Temperature 37.5 degrees on a round gauge
cover_alt_r: Температура 37,5 градуса на круглой шкале
at: 2026-12-26T09:46:00Z
=== EN
# Monitoring app design: what a smart incubator teaches about UX
> A monitoring app has one job: tell a person in two seconds whether they need to do something. In the Des champs incubator app that means the current value next to the target, the day of the cycle, and alerts that say what is wrong. Graphs come later.

## Two seconds at arm's length
Eggs do not wait for you to find your glasses. A person opens an incubator app in a barn, with one hand, often in poor light. They are not there to explore. They have one question: is everything fine? That was the starting point for [Des champs](/work/des-champs), an app I designed for a smart incubator.

So the first screen answers it in this order:

1. **Which incubator.** People have more than one
2. **Is it connected**, and how fresh the data is
3. **Temperature and humidity**, large
4. **Which day of the cycle** it is and how much is left

Everything else is below or one tap away.

## A number means nothing alone
"37.5 °C" is good or bad only next to a target. That is why the current value and the set value always stand together: 37.5, set to 38. The person compares without remembering.

| Shown | What people really ask |
| --- | --- |
| 37.5 °C | Is it enough? |
| 37.5 °C, set to 38 | Slightly low, is it rising? |
| 37.5 °C, set to 38, synced 12 seconds ago | Slightly low, and I can trust it |

The last line matters most. A calm green screen with data from three hours ago is the most dangerous state in the product.

!> Design the "no connection" screen before the beautiful one. In a monitoring app it is not an edge case, it is the reason the app exists.

## Alerts that people do not switch off
If everything is urgent, notifications are turned off on day two. Three levels are enough:

- **Act now.** High temperature. Sound, red, stays until opened
- **Look today.** Low humidity. Notification without panic
- **Good to know.** A reminder about the next step of the cycle

Each alert names the device, says what happened and what to do. "Error 14" is not an alert, it is a riddle.

## Changing a setting must be slightly hard
A wrong target value can ruin three weeks. Buttons for reading are large and easy. Buttons for changing ask for one extra step and show the old value next to the new one. This is the rare case where a little friction is care.

## Checklist for any device app
- [ ] The answer to "is everything fine?" is visible without scrolling
- [ ] Every value has a target or a normal range next to it
- [ ] The time of the last update is on the first screen
- [ ] Colour is never the only signal: there is also a word or an icon
- [ ] States exist for offline, first launch, no devices, sensor failure
- [ ] Units can be switched: Celsius or Fahrenheit
- [ ] It works with one hand

The same list fits a heating system, a greenhouse, a server room and a delivery fleet. If you are planning such a product, [start with a brief](/blog/how-to-write-a-design-brief): who opens the app, where they stand and what they are afraid of.
=== RU
# Дизайн приложения мониторинга: чему учит умный инкубатор
> У приложения мониторинга одна задача: за две секунды сказать, нужно ли что-то делать. В приложении инкубатора Des champs это текущее значение рядом с заданным, день цикла и уведомления, которые объясняют, что не так. Графики потом.

## Две секунды на вытянутой руке
Яйца не ждут, пока ты найдёшь очки. Приложение инкубатора открывают в сарае, одной рукой, часто при плохом свете. Человек пришёл не изучать. У него один вопрос: всё ли в порядке? С него и начался [Des champs](/ru/work/des-champs), приложение умного инкубатора, которое я спроектировал.

Поэтому первый экран отвечает в таком порядке:

1. **Какой инкубатор.** Их бывает несколько
2. **Есть ли связь** и насколько свежие данные
3. **Температура и влажность**, крупно
4. **Какой день цикла** и сколько осталось

Всё остальное ниже или в одном касании.

## Число само по себе ничего не значит
«37,5 °C» - хорошо или плохо только рядом с целью. Поэтому текущее и заданное значения всегда стоят вместе: 37,5, задано 38. Человек сравнивает, ничего не вспоминая.

| Что показано | О чём человек спрашивает |
| --- | --- |
| 37,5 °C | Этого хватает? |
| 37,5 °C, задано 38 | Чуть мало, растёт ли? |
| 37,5 °C, задано 38, обновлено 12 секунд назад | Чуть мало, и этому можно верить |

Последняя строка важнее всех. Спокойный зелёный экран с данными трёхчасовой давности - самое опасное состояние продукта.

!> Рисуй экран «нет связи» раньше красивого. В приложении мониторинга это не крайний случай, а причина, по которой оно существует.

## Уведомления, которые не отключают
Если срочно всё, уведомления выключат на второй день. Хватает трёх уровней:

- **Действуй сейчас.** Высокая температура. Звук, красный, висит, пока не откроют
- **Посмотри сегодня.** Низкая влажность. Уведомление без паники
- **Полезно знать.** Напоминание о следующем шаге цикла

Каждое называет устройство, говорит, что случилось и что делать. «Ошибка 14» - не уведомление, а загадка.

## Менять настройку должно быть чуть труднее
Неверная температура может испортить три недели. Всё, что нужно читать, крупное и доступное. Всё, что меняет режим, просит один лишний шаг и показывает старое значение рядом с новым. Тот редкий случай, когда небольшое трение - это забота.

## Чек-лист для приложения любого устройства
- [ ] Ответ на вопрос «всё ли в порядке» виден без прокрутки
- [ ] Рядом с каждым значением есть цель или норма
- [ ] Время последнего обновления на первом экране
- [ ] Цвет не единственный сигнал: есть слово или значок
- [ ] Есть состояния: нет связи, первый запуск, нет устройств, сломан датчик
- [ ] Можно переключить единицы: Цельсий или Фаренгейт
- [ ] Всё работает одной рукой

Этот же список подходит отоплению, теплице, серверной и службе доставки. Если планируешь такой продукт, [начни с брифа](/ru/blog/kak-napisat-brif-dizayneru): кто открывает приложение, где он стоит и чего боится.
=== FAQ
Q: How much does product design for an app cost?
A: From {{price:product}} for user flows, a UI kit and a clickable prototype. The exact price depends on the number of roles and screens.
QR: Сколько стоит дизайн приложения?
AR: От {{price:product}} за сценарии, набор интерфейса и кликабельный прототип. Точная цена зависит от числа ролей и экранов.
Q: What should be on the first screen of a monitoring app?
A: The device, connection status, the main values next to their targets, and the time of the last update. If all four fit without scrolling, the screen works.
QR: Что должно быть на первом экране приложения мониторинга?
AR: Устройство, состояние связи, главные значения рядом с целевыми и время последнего обновления. Если всё это видно без прокрутки, экран работает.
