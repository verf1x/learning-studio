#!/usr/bin/env node
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('./skills/', import.meta.url))
const args = process.argv.slice(2)
const missingOnly = args.includes('--missing')
const [command, folder, ...extra] = args.filter(arg=>arg!=='--missing')
if (command !== 'install' || extra.length) {
  console.error('Usage: learning-studio install [skills-directory] [--missing]')
  process.exit(1)
}
const dest = resolve(folder || '.agents/skills')
const names = readdirSync(source, {withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name)
const conflicts = names.filter(name => lstatSync(join(dest,name), {throwIfNoEntry:false}))
if (conflicts.length && !missingOnly) {
  console.error('Already installed or name taken: ' + conflicts.join(', '))
  process.exit(1)
}
const selected = names.filter(name=>!conflicts.includes(name))
for (const name of selected) {
  if (!existsSync(join(source,name,'SKILL.md'))) throw Error('Missing SKILL.md: '+name)
}
mkdirSync(dest, {recursive:true})
for (const name of selected) {
  cpSync(join(source,name), join(dest,name), {
    recursive:true, force:false, errorOnExist:true,
    filter: path => !path.slice(source.length).split(/[\\/]/).includes('node_modules')
  })
}
console.log('Installed '+selected.length+' skills in '+dest)
