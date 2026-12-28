# Learning Studio

Учись в чате с агентом. Студия сохраняет план, практику и результаты в твоей папке, чтобы в новом чате можно было продолжить с места остановки.

## Как начать в пустой папке

1. Создай пустую папку и открой её в редакторе с агентом. Понадобятся Node.js 22+, Git и SSH-доступ к приватному репозиторию.
2. Отправь агенту это сообщение.

> Установи Learning Studio из git@github.com:verf1x/learning-studio.git по инструкции в README. Запусти init-studio в текущей папке.

<details>
<summary>Установить самостоятельно через терминал</summary>

Из пустой папки выполни команды. Библиотека скачается в соседнюю папку, а скиллы появятся в `.agents/skills/` текущего проекта.

```sh
git clone git@github.com:verf1x/learning-studio.git ../learning-studio-lib
node ../learning-studio-lib/install.mjs install
```

Если библиотека уже скачана, обнови её командой `git -C ../learning-studio-lib pull --ff-only`. Чтобы добавить недостающие скиллы и сохранить установленные версии, выполни `node ../learning-studio-lib/install.mjs install --missing`.

В чате напиши `$init-studio`. Если агент не распознаёт команду, попроси его прочитать `.agents/skills/init-studio/SKILL.md` и следовать инструкции.

</details>

3. Ответь на вопрос **«Что хочешь изучить и что хотелось бы уметь в итоге?»** Можно сразу добавить ответ к первому сообщению.

**Коротко** — «Фотография. С чего начать, реши сам».

**Подробно** — «Хочу за месяц научиться снимать портреты у окна. Снимаю на телефон, есть 20 минут по вечерам. Начнём со света и теней».

Агент составит план и предложит первое упражнение. В `learning/<тема>/` появятся план `plan.md`, папки для работ `practice/`, материалов `assets/` и результатов `events/`.

## Как проходит занятие

![Цель, прогноз, практика и разбор](docs/diagrams/steps-overview.png)

В конце напиши **«Итог»**. Наставник сохранит результат и следующий шаг. В новом чате в той же папке напиши **«Продолжим фотографию»** или **«Что пора повторить?»**.

## Скиллы

| Когда нужен | Что вызвать |
| --- | --- |
| Создать направление или продолжить занятия | [init-studio](skills/init-studio/SKILL.md) или [learning-studio](skills/learning-studio/SKILL.md) |
| Разобрать программу по строкам и подготовиться к защите лабораторной | [explain-program](skills/explain-program/SKILL.md) |
| Получить схему или попросить видео | [learning-infographic](skills/learning-infographic/SKILL.md) или [learning-video](skills/learning-video/SKILL.md) |
| Сделать PDF-презентацию или автономный HTML-урок | [learning-slides](skills/learning-slides/SKILL.md) или [learning-html](skills/learning-html/SKILL.md) |
| Выделить общие принципы или проверить записи | [concepts](skills/concepts/SKILL.md) или [librarian](skills/librarian/SKILL.md) |

Для тренажёров и инструкций агент сам подключает [impeccable](skills/impeccable/SKILL.md) и [writing-for-agents](skills/writing-for-agents/SKILL.md).

[Устройство студии](docs/diagrams/system-overview.png) · [Роли агентов](docs/diagrams/tree-overview.png) · [Галерея](docs/gallery.md) · [Настройка графики и видео](docs/visuals.md)
