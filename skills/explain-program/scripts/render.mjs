import { readFileSync, writeFileSync, mkdirSync, existsSync, realpathSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const read = file => readFileSync(file, 'utf8').replace(/^\uFEFF/, '')
const asset = path => read(new URL('../../learning-studio/assets/' + path, import.meta.url))

export function render(source, filename, { title, hints, comments = {}, intro, introTitle, sources = [] }) {
  const lines = source.replace(/\r?\n$/, '').split(/\r?\n/)
  const valid = value => typeof value === 'string' && value.trim()
  if (!valid(title) || !Array.isArray(hints) || !hints.length)
    throw Error('Укажите title и непустой массив hints')
  const starts = new Set()
  for (const [number, comment] of Object.entries(comments)) {
    if (!/^[1-9]\d*$/.test(number) || +number > lines.length || !valid(comment))
      throw Error('Проверьте комментарий к строке ' + number)
  }
  for (const link of sources) {
    if (!valid(link.title) || new URL(link.url).protocol !== 'https:')
      throw Error('Укажите название источника и ссылку HTTPS')
  }
  for (const [i, hint] of hints.entries()) {
    const { from, to = from, title, text } = hint ?? {}
    if (![from, to].every(Number.isSafeInteger) || from < 1 || from > to ||
        to > lines.length || starts.has(from) || !valid(title) || !valid(text))
      throw Error(`Проверьте диапазон, уникальное начало и текст hints[${i}] (строки 1–${lines.length})`)
    starts.add(from)
  }
  const fonts = asset('fonts/studio.css').replace(/url\(\.\/(.+?\.woff2)\)/g, (_, file) => {
    const data = readFileSync(new URL('../../learning-studio/assets/fonts/' + file, import.meta.url))
    return 'url(data:font/woff2;base64,' + data.toString('base64') + ')'
  })
  const icon = name => asset('icons/' + name + '.svg').replace('#665e54', 'currentColor')
  const parts = {
    fonts, file: icon('file-code'), close: icon('x'),
    data: JSON.stringify({ lines, filename, title, hints, comments, intro, introTitle, sources }).replaceAll('<', '\\u003c')
  }
  return read(new URL('../assets/page.html', import.meta.url))
    .replace(/{{(\w+)}}/g, (_, key) => parts[key])
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [source, notes, output] = process.argv.slice(2)
  if (!output || !/\.html$/i.test(output))
    throw Error('render.mjs source hints.json output.html')
  if (existsSync(output) && [source, notes].some(path => realpathSync(path) === realpathSync(output)))
    throw Error('Выберите отдельный файл для HTML')
  const html = render(read(source), basename(source), JSON.parse(read(notes)))
  mkdirSync(dirname(resolve(output)), { recursive: true })
  writeFileSync(output, html)
}
