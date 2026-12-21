# Детализированные SVG-объекты

Выбери один идентификатор по таблице. В `assets/objects/` у каждого устройства есть автономный SVG на прозрачном фоне и одноимённый JSON. Поле anchors хранит точки в системе координат SVG, parts — названия и пояснения. Иллюстрации условные. Для разбора конкретной модели сверь её разъёмы и компоненты с первоисточником.

| Объект | Имя | Точки |
| --- | --- | --- |
| Ноутбук | `laptop` | screen, keyboard, camera, trackpad |
| Системный блок | `desktop` | usb, mesh, power, fans |
| Материнская плата | `motherboard` | socket, pcie, dimm, battery |
| Процессор | `cpu` | substrate, index, lid, rim |
| Модуль памяти DIMM | `ram` | chip, board, contacts, notch |
| Видеокарта | `gpu` | outputs, fan, power, bus |
| Жёсткий диск | `hdd` | platter, head, spindle, arm |
| SSD формата M.2 | `nvme` | flash, controller, mount, connector |
| Стоечный сервер | `rack-server` | bay, power, latch, usb |
| Сетевой коммутатор | `switch` | led, sfp, rj45, contact |
| Штекер Ethernet | `ethernet-plug` | clip, pins, boot, wires |
| Роутер | `router-panel` | power, wan, lan, reset |

## Разбор устройства

Передай JSON выбранного устройства прямо в `scripts/render.cjs`. Для выборочных подписей сохрани в материалах темы отдельный JSON с нужными parts. Не изменяй библиотечный оригинал ради одного занятия.

```json
{
 "scene":"anatomy","object":"motherboard",
 "title":"Куда ставить процессор и память?","topic":"ПК   /   Материнская плата",
 "parts":[
  {"anchor":"socket","label":"Сокет","note":"Для процессора"},
  {"anchor":"dimm","label":"Слоты DIMM","note":"Для памяти"}
 ],
 "key":"CPU и RAM","summary":"У каждого компонента свой разъём."
}
```

## Несколько устройств

В `steps` укажи `object:laptop` вместо имени иконки. Пример в `assets/examples/device-path.json`. Для каталога без стрелок выбери `object-grid` и перечисли идентификаторы без префикса в rows. Пример в `assets/examples/equipment.json`. Допустимы 1–6 рядов по 1–3 объекта. Крупные панели размещай по одной или две. В графах ELK используй компактные значки.

## Пополнение

Для нового объекта выбери `layout: "side"` с выносками left/right или `layout: "wide"` с выносками top/bottom. Добавь название name, id в object, размеры и именованные точки. Проверь JSON как отдельную сцену anatomy, обнови сетку equipment.json и таблицу. Чтобы сохранить выноски читаемыми, избегай одинаковых координат Y на одной боковой стороне и одинаковых X на верхней или нижней границе.
