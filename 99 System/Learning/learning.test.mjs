import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, cpSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { review } from './review.mjs'

test('Прохождение, помощь, самостоятельность и интервалы',()=>{
  const attempt=(result,previous=3)=>review('2026-12-15',previous,result)
  for(const event of ['lesson','unfinished','missed']) assert.equal(attempt(event),null)
  assert.equal(attempt('guided').demonstrated,3)
  assert.equal(attempt('verified').demonstrated,4)
  assert.equal(attempt('transfer').next_review,'2026-12-22')
  assert.equal(attempt('error').next_review,'2026-12-16')
  assert.equal(attempt('transfer',30).interval,30)
  assert.throws(()=>review('2026-02-29',1,'verified'))
})

test('Одно направление, одна попытка, сохранение ручных изменений',t=>{
  const root=mkdtempSync(join(tmpdir(),'learning-test-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const system=join(root,'99 System')
  const src=import.meta.dirname
  cpSync(join(src,'../Templates/Learning/Area'),join(system,'Templates/Learning/Area'),{recursive:true})
  for(const s of ['init-learning-area','record-attempt','review'])
    cpSync(join(src,s+'.mjs'),join(system,'Learning',s+'.mjs'))
  mkdirSync(join(root,'01 Projects'))
  const run=(s,args,input)=>spawnSync(process.execPath,[join(system,'Learning',s+'.mjs'),...args],{encoding:'utf8',input})
  const name='Саунд-дизайн'
  const init=(n)=>run('init-learning-area',['audio-test',n,'Сравнить две записи'])
  assert.equal(init(name).status,0)
  const area=join(root,'01 Projects',name)
  assert.equal(readdirSync(area).length,5)
  for(const f of readdirSync(area))assert.doesNotMatch(readFileSync(join(area,f),'utf8'),/Ubuntu|\.NET|\{\{/i)
  writeFileSync(join(area,'Roadmap.md'),'Ручная правка')
  assert.match(init(name).stdout,/Уже существует/)
  assert.match(init('Аудио').stdout,/Уже существует/)
  assert.equal(readFileSync(join(area,'Roadmap.md'),'utf8'),'Ручная правка')
  assert.notEqual(init('../bad').status,0)
  const progress=()=>readFileSync(join(area,'Progress.md'),'utf8')
  const initial=progress()
  writeFileSync(join(area,'Задача.md'),'---\ntype: lesson\nprogress: done\n---\nСравни две записи.')
  const record=(extra={})=>run('record-attempt',[name,'2026-12-15-audio-1'],JSON.stringify({
    topics:['audio'],work:'01 Projects/'+name+'/Задача.md',observed:'B длиннее на 3 секунды',
    hints:1,independent:false,result:'guided',...extra}))
  assert.notEqual(record({result:'verified'}).status,0)
  assert.equal(JSON.parse(record().stdout).proposed.demonstrated,3)
  assert.match(record().stdout,/Уже записано/)
  assert.notEqual(record({observed:'Другая работа'}).status,0)
  assert.equal(readdirSync(join(area,'08 Records')).length,1)
  assert.equal(progress(),initial)
})
