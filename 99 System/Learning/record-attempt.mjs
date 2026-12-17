// Mentor supplies the observed facts. This command never edits the program or skill.
import { readFileSync, writeFileSync, mkdirSync, existsSync, lstatSync } from 'node:fs'
import { join, resolve, relative, isAbsolute, sep } from 'node:path'
import { review } from './review.mjs'

const root=resolve(import.meta.dirname,'../..')
const [folder,key]=process.argv.slice(2)
if(!folder || /[\\/:*?"<>|]|\.$/.test(folder) || !/^\d{4}-\d\d-\d\d-[a-z0-9-]+-[1-9]\d*$/.test(key??''))
  throw new Error('Нужны название направления и ключ YYYY-MM-DD-task-1')
const date=key.slice(0,10)
if(new Date(date).toISOString().slice(0,10)!==date) throw new Error('Некорректная дата')
const dir=join(root,'01 Projects',folder)
const records=join(dir,'08 Records')
for (const path of [dir,records]) if(existsSync(path) && lstatSync(path).isSymbolicLink())
  throw new Error('Проверь путь к записям')
const area=readFileSync(join(dir,'Progress.md'),'utf8').split(/^---\s*$/m)[1]?.match(/^area:\s*["']?([a-z0-9-]+)["']?\s*$/m)?.[1]
if(!area) throw new Error('Не найдена область в Progress.md')
const file=join(records,key+'.md')
const data=JSON.parse(readFileSync(0,'utf8').replace(/^\uFEFF/,''))
const {work,topics,observed,hints=null,independent=null,result,previous=0}=data
const local=relative(dir,resolve(root,work??''))
if(!work?.endsWith('.md') || local.startsWith('..'+sep) || isAbsolute(local) || !existsSync(join(dir,local))
   || /[\\#|\[\]\r\n]/.test(work) || !work.startsWith('01 Projects/'+folder+'/'))
  throw new Error('Нужен путь от корня к существующей работе этого направления')
if(!Array.isArray(topics)||!topics.every(t=>typeof t==='string')||typeof observed!=='string'||!observed.trim()
   || (hints!==null&&(!Number.isInteger(hints)||hints<0)) || (independent!==null&&typeof independent!=='boolean')
   || (independent===true&&hints>0)) throw new Error('Проверь наблюдения и помощь')
if(!['guided','verified','transfer','justify','error','recognize','explain','unfinished'].includes(result))
  throw new Error('Нужен результат фактической попытки')
if(result==='guided' && (!(hints>0)||independent!==false)) throw new Error('Укажи подсказки')
if(['verified','transfer','justify'].includes(result) && (independent!==true||hints!==0))
  throw new Error('Самостоятельность не подтверждена')
const proposed=review(date,previous,result)
const content=[
  '---','type: session','area: '+area,'date: '+date,'topics: '+JSON.stringify(topics),
  'work: '+JSON.stringify('[['+work.slice(0,-3)+']]'),'hints: '+(hints??''),
  'independent: '+(independent??''),'result: '+(result==='unfinished'?'':result),'---',
  '# Попытка · '+key,'',observed.trim(),''
].map(x=>x.trimEnd()).join('\n')
if(existsSync(file)){
  if(readFileSync(file,'utf8').replaceAll('\r\n','\n')!==content)
    throw new Error('Ключ занят. Сверь изменения с записью, файл сохранён без правок')
  console.log('Уже записано. Проверь связанные файлы без повторного зачёта:',file)
} else {
  mkdirSync(records,{recursive:true})
  writeFileSync(file,content,{flag:'wx'})
  console.log(JSON.stringify({file,proposed}))
}
