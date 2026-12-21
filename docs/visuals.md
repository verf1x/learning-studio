# Иллюстрации и видео

![Готовые SVG-объекты студии от ноутбука и процессора до сетевого оборудования](../assets/scenes/equipment-overview.png)

В [галерее](gallery.md) собраны 34 PNG с исходниками. Для архитектуры и вложенных групп есть автоматическая компоновка ELK.js. Для изменений во времени подойдут [Timeline](../assets/scenes/timeline-overview.png) и [Swimlanes](../assets/scenes/swimlanes-overview.png), для сравнения — [Before / After](../assets/scenes/before-after-overview.png), для детализации — [Anatomy](../assets/scenes/anatomy-overview.png) и [Code Breakdown](../assets/scenes/code-breakdown-overview.png).

Агент выбирает [пример сцены](../skills/learning-infographic/assets/examples), подставляет данные урока и проверяет PNG. В [библиотеке оборудования](../skills/learning-infographic/assets/objects) у каждого из 12 SVG есть JSON с точками для выносок. [Как добавить объект](../skills/learning-infographic/references/equipment.md)

## Экспорт

Для установленной копии открой [настройку рендеринга](../skills/learning-studio/runtime/README.md).

Следующие команды предназначены для разработки библиотеки. В корне её клона выполни npm ci, затем npm run browser и npm test. Для повторного рендера выбери новую выходную папку.

```sh
npm run png -- docs/diagrams/system.json output/system
npm run png -- skills/learning-infographic/assets/examples/swimlanes.json output/swimlanes
```

Для MP4 нужен FFmpeg с libx264 в PATH. Примеры видео — [маршрут пакета](../assets/scenes/route.mp4) и [временное окно](../assets/scenes/window.mp4). Для самостоятельного опыта есть ещё [тренажёр очереди CPU](examples/cpu-queue.html).

```sh
npm run video -- skills/learning-studio/assets/scenes/route.json output/route
```
