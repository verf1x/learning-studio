import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'

test('Offline lesson and slides leave notes untouched',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'studio тест '))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const note=join(dir,'note.md'),base=join(dir,'пример урока')
  const read=p=>readFileSync(p,'utf8')
  const data=JSON.parse(read('skills/learning-html/example.json'))
  const run=(mode,...args)=>{
    writeFileSync(base+'.json',JSON.stringify(data))
    return spawnSync(process.execPath,['skills/learning-'+mode+'/scripts/render.mjs',base+'.json',...args],{encoding:'utf8'})
  }
  writeFileSync(note,'Мои записи')
  const html=run('html')
  assert.equal(html.status,0,html.stderr)
  const pdf=run('slides')
  assert.equal(pdf.status,0,pdf.stderr)
  const bytes=readFileSync(base+'.pdf')
  assert.equal(bytes.subarray(0,5).toString(),'%PDF-')
  data.sections[0].code='<script>alert(1)</script>'
  assert.equal(run('html').status,0)
  assert.equal(read(note),'Мои записи')
  assert.deepEqual(readdirSync(dir).sort(),['note.md','пример урока.html','пример урока.json','пример урока.pdf'])
  for(const mode of ['html','slides']) assert.notEqual(run(mode,note).status,0)
  const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROME||undefined})
  t.after(()=>browser.close())
  for(const [width,colorScheme] of [[320,'dark'],[1024,'light']]){
    const page=await browser.newPage({offline:true,colorScheme,viewport:{width,height:800}})
    await page.goto(pathToFileURL(base+'.html').href)
    await page.evaluate(async()=>{await document.fonts.ready})
    assert.equal(await page.locator('code').first().textContent(),data.sections[0].code)
    const answer=page.locator('details p').first()
    assert.equal(await answer.isVisible(),false)
    await page.locator('summary').first().click()
    assert.equal(await answer.isVisible(),true)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  }
  data.sections[0].text='Текст '.repeat(500)
  assert.match(run('slides').stderr,/слайд 2/)
  assert.deepEqual(readFileSync(base+'.pdf'),bytes)
  assert.equal(read(note),'Мои записи')
})
