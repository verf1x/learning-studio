import { lstatSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [id, ...extra] = process.argv.slice(2)
if (!id || extra.length || !/^[a-z][a-z0-9-]{0,62}$/.test(id) ||
    /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(id)) {
  console.error('Use a lowercase study ID, e.g. node start.mjs photo')
  process.exit(1)
}

const root = join('learning', id)
try {
  mkdirSync('learning', {recursive:true})
  if (!lstatSync('learning').isDirectory()) throw Error('Expected a local learning directory')
  // Claim a new directory before writing anything, even on concurrent starts.
  mkdirSync(root)
  for (const name of ['events','practice','assets']) mkdirSync(join(root,name))
  const plan = join(root,'plan.md')
  writeFileSync(plan, [
    '# ' + id, '## Цель', '## Как проверить результат', '## Программа',
    '## Источники', '## Первый шаг'
  ].join('\n\n')+'\n', {flag:'wx'})
  console.log(plan)
} catch (error) {
  console.error(error.code === 'EEXIST' && error.path === root
    ? 'Already exists: '+root+'. Read the existing plan before continuing.'
    : error.message)
  process.exitCode = 1
}
