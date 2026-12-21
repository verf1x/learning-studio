import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,cpSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {spawnSync} from 'node:child_process'
const cli=resolve(process.env.STUDIO_CLI||'.agents/skills/learning-studio/scripts/studio.mjs')
test('Install-independent records, review, duplicate and conflict handling',t=>{
 const root=mkdtempSync(join(tmpdir(),'studio-check-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 let cwd=root
 const run=(cmd,arg,ok=true)=>{
   const p=spawnSync(process.execPath,[cli,cmd,'photo',arg],{cwd,encoding:'utf8'})
   assert.equal(p.status,ok?0:1,p.stderr)
   if(ok)return JSON.parse(p.stdout)
 }
 const save=(e,ok)=>{writeFileSync(join(cwd,'input.json'),JSON.stringify(e));return run('save','input.json',ok)}
 run('init','Light')
 const e={id:'2026-12-21-light-1',next:'Next',skill:'light',criterion:'Identify light',work:'Shadow',hints:1,independent:false,result:'guided'}
 save(e)
 assert.equal(save(e),'Already saved')
 save({...e,next:'Conflict'},false)
 save({...e,id:'2026-12-21-light-2',result:'verified'},false)
 assert.equal(run('status','2026-12-21').skills.light.mastery,3)
 save({id:'2026-12-21-pause-2',next:'Resume'})
 cpSync(join(root,'learning'),join(root,'new','learning'),{recursive:true})
 cwd=join(root,'new')
 const state=run('status','2026-12-22')
 assert.equal(state.last.next,'Resume')
 assert.deepEqual(state.due,['light'])
 save({...e,id:'2026-12-22-light-1',hints:0,independent:true,result:'transfer'})
 assert.equal(run('status','2026-12-22').skills.light.next_review,'2026-12-25')
})
