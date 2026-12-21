#!/usr/bin/env node
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('./skills/', import.meta.url))
const [command, folder, ...extra] = process.argv.slice(2)
if (command !== 'install' || extra.length) {
  console.error('Usage: learning-studio install [skills-directory]')
  process.exit(1)
}
const dest = resolve(folder || '.agents/skills')
const names = readdirSync(source, {withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name)
const conflicts = names.filter(name => lstatSync(join(dest,name), {throwIfNoEntry:false}))
if (conflicts.length) {
  console.error('Already installed or name taken: ' + conflicts.join(', '))
  process.exit(1)
}
for (const name of names) {
  if (!existsSync(join(source,name,'SKILL.md'))) throw Error('Missing SKILL.md: '+name)
}
mkdirSync(dest, {recursive:true})
for (const name of names) {
  cpSync(join(source,name), join(dest,name), {
    recursive:true, force:false, errorOnExist:true,
    filter: path => !path.slice(source.length).split(/[\\/]/).includes('node_modules')
  })
}
console.log('Installed '+names.length+' skills in '+dest)
