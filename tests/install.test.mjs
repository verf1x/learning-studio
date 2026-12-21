import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, writeFileSync, readdirSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {spawnSync} from 'node:child_process'

test('Only skills are installed, learner data starts in the caller project', t=>{
  const cwd=mkdtempSync(join(tmpdir(),'studio install '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const run=(...args)=>spawnSync(process.execPath,args,{cwd,encoding:'utf8'})
  const install=()=>run(resolve('install.mjs'),'install')
  const pkg=join(cwd,'package.json')
  writeFileSync(pkg,'{}')
  const result=install()
  assert.equal(result.status,0,result.stderr)
  assert.deepEqual(readdirSync(cwd).sort(),['.agents','package.json'])
  assert.equal(readFileSync(pkg,'utf8'),'{}')
  const dest=join(cwd,'.agents','skills')
  assert.equal(readdirSync(dest).length,7)
  const skill=join(dest,'learning-studio','SKILL.md')
  writeFileSync(skill,'custom')
  assert.notEqual(install().status,0)
  assert.equal(readFileSync(skill,'utf8'),'custom')
  assert.equal(run(join(dest,'learning-studio/scripts/studio.mjs'),'init','photo','Light').status,0)
  assert.match(readFileSync(join(cwd,'learning/photo/plan.md'),'utf8'),/Light/)
})
