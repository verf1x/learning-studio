// Run node docs/diagrams/pipeline.cjs after installing Chromium with npm run browser.
const { chromium } = require('playwright-core')
const path = require('node:path')

async function render(browser, lang) {
  const page = await browser.newPage({ viewport: { width: 720, height: 900 }, deviceScaleFactor: 4 })
  const t = (en, ru) => lang === 'ru' ? ru : en
  const row = (name, en, ru) => `<div><span>${t(en, ru)}</span><code>${name}</code></div>`
  const css = require('node:url').pathToFileURL(path.resolve(__dirname, '../../skills/learning-studio/assets/fonts/studio.css'))
  await page.goto(css.href)
  await page.setContent(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${css}">
  <style>
    * {box-sizing:border-box}
    body {margin:0;padding:30px;background:#f1eee7;color:#39352f;font:600 17px Manrope}
    header {color:#ac401d;letter-spacing:2px;font:500 14px 'JetBrains Mono'}
    h1 {font:800 32px Manrope;margin:6px 0 22px}
    main {display:grid;grid-template-columns:1fr 1fr;gap:24px}
    article,aside {background:#fbfaf7;border:1px solid #ded8cb;border-radius:14px}
    article {padding:13px;text-align:center;position:relative}
    code {font:500 17px 'JetBrains Mono';color:#953915}
    article code {display:block;margin-top:3px}
    svg {display:block}
    .lesson {background:#f7e5da;border-color:#d65326}
    .lesson code {font-size:21px}
    p {margin:6px 0 2px}
    h2 {font:800 19px Manrope;margin:20px 0 10px}
    aside {padding:2px 18px}
    div {display:flex;align-items:center;gap:14px;padding:10px 0}
    div+div {border-top:1px solid #e4dfd4}
    div:before {content:"";width:7px;height:7px;border-radius:50%;background:#d65326}
    span {display:flex;align-items:center;gap:14px;flex:1}
    span:after {content:"";flex:1;border-top:2px dotted #bdb4a6}
  </style>
  <header>LEARNING STUDIO &nbsp; / &nbsp; ${t('SKILLS','СКИЛЛЫ')}</header>
  <h1>${t('Which skill do I need?', 'Какой скилл выбрать?')}</h1>
  <main>
    <article>${t('New topic → set a goal and plan','Новая тема → цель и план')}<code>init-studio</code></article>
    <article>${t('Existing topic → resume','Есть план → продолжить')}<code>learning-studio</code></article>
  </main>
  <svg width="660" height="42" fill="none" stroke="#d65326" stroke-width="2.5">
    <path d="M159 0V17H501V0 M330 17V39 M322 31L330 39L338 31"/>
  </svg>
  <article class="lesson"><code>learning-studio</code>
    <p>${t('Practice → get feedback → save the next step','Практика → разбор работы → запись следующего шага')}</p>
  </article>
  <svg width="660" height="30" fill="none" stroke="#988f82" stroke-width="2">
    <path stroke-dasharray="5 4" d="M330 0V28"/><path d="M323 21L330 28L337 21"/>
  </svg>
  <h2 style="margin-top:0">${t('Need a resource? Pick a format','Нужен материал? Выбери формат')}</h2>
  <aside>
    ${row('learning-infographic','Diagram or illustration · PNG','Схема или иллюстрация · PNG')}
    ${row('learning-slides','Slide deck · PDF','Презентация · PDF')}
    ${row('learning-html','Lesson with self-checks · HTML','Урок с самопроверкой · HTML')}
    ${row('explain-program','Code with line hints · HTML','Код с подсказками · HTML')}
    ${row('learning-video','Video on request · MP4','Видео по запросу · MP4')}
  </aside>
  <h2>${t('Review your work on request','Разбор материалов по запросу')}</h2>
  <aside>
    ${row('concepts','Find principles across examples','Выделить общие принципы')}
    ${row('librarian','Check records, links and duplicates','Проверить записи, ссылки и дубли')}
  </aside>
  <h2>${t('Building tools for the studio','Разработка инструментов студии')}</h2>
  <aside>
    ${row('impeccable','Design a practice interface','Спроектировать тренажёр')}
    ${row('writing-for-agents','Write skill or agent instructions','Написать инструкции для агента')}
  </aside>`)
  await page.evaluate(async () => {
    await document.fonts.ready
    if ([...document.fonts].some(font => font.status === 'error')) throw Error('Font loading failed')
  })
  await page.locator('body').screenshot({ path: path.join(__dirname, 'pipeline-' + lang + '.png') })
  await page.close()
}

async function main() {
  const browser = await chromium.launch({ executablePath: chromium.executablePath() })
  try {
    for (const lang of ['en', 'ru']) await render(browser, lang)
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
