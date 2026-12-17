import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const [area, name, goal, ...extra] = process.argv.slice(2)
if (!/^[a-z][a-z0-9-]{0,62}$/.test(area ?? '') || !name || name !== name.trim()
    || /[\\/:*?"<>|#^[\]{}\x00-\x1f]|\.$/.test(name) || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(name)
    || /^(AGENTS|Progress|Sources|Roadmap)$/i.test(name) || !goal?.trim() || /[\r\n]/.test(goal) || extra.length)
  throw new Error('Нужны id, допустимое имя папки и цель в одну строку')
const vault = resolve(import.meta.dirname, '../..')
const root = join(vault, '01 Projects')
const templates = join(vault,'99 System/Templates/Learning/Area')
const folder = join(root, name)
const existing = readdirSync(root,{withFileTypes:true}).filter(x=>x.isDirectory()).find(x=>{
  if(x.name.toLowerCase()===name.toLowerCase()) return true
  const p = join(root,x.name,'Progress.md')
  if(!existsSync(p)) return false
  const meta = readFileSync(p,'utf8').replace(/^\uFEFF/,'').split(/^---\s*$/m)[1] ?? ''
  return meta.match(/^area:\s*["']?([a-z0-9-]+)["']?\s*$/m)?.[1] === area
})
if(existing) {
  console.log('Уже существует:', existing.name, '— файлы сохранены')
  process.exit(0)
}
const now = new Date()
const date = new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
const fields = {area, name, goal, date}
const notes = Object.entries({Home:name, Rules:'AGENTS', Roadmap:'Roadmap', Sources:'Sources', Progress:'Progress'}).map(([key,file])=>{
  const data = readFileSync(join(templates,key+'.md'),'utf8').replace(/\{\{([^}]+)\}\}/g,(_,k)=>{
    if(k.startsWith('link:')) return '[[01 Projects/'+name+'/'+k.slice(5)+']]'
    if(!Object.hasOwn(fields,k)) throw new Error('Неизвестное поле '+k)
    return fields[k]
  })
  return [file+'.md',data]
})
mkdirSync(folder)
for(const [file,data] of notes) writeFileSync(join(folder,file),data,{flag:'wx'})
console.log('Создано:', join(folder,name+'.md'))
