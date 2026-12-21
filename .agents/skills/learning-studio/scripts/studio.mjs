import {mkdirSync,readFileSync,readdirSync,writeFileSync,lstatSync,linkSync,unlinkSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {review} from './review.mjs'
import {isDeepStrictEqual} from 'node:util'
const [cmd,area,arg]=process.argv.slice(2)
const check=(ok,message)=>{if(!ok) throw Error(message)}
const slug=s=>typeof s==='string' && /^[a-z][a-z0-9-]{0,62}$/.test(s)
const nonempty=s=>typeof s==='string' && s.trim().length>0
const validDate=d=>/^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d
const read=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''))
function validate(e){
  check(e && typeof e.id==='string' && /^\d{4}-\d\d-\d\d-[a-z][a-z0-9-]*-[1-9]\d{0,7}$/.test(e.id) && validDate(e.id.slice(0,10)) && nonempty(e.next),'Invalid id or next')
  const keys=['id','next','skill','criterion','work','hints','independent','result']
  check(Object.keys(e).every(k=>keys.includes(k)),'Unknown field')
  if(Object.keys(e).length===2)return
  check(slug(e.skill)&&nonempty(e.work)&&nonempty(e.criterion),'Missing skill, work or criterion')
  check(['guided','verified','transfer','justify','error','recognize','explain','unfinished'].includes(e.result),'Invalid result')
  check((e.hints===null||Number.isSafeInteger(e.hints)&&e.hints>=0)&&[null,false,true].includes(e.independent),'Missing help information')
  if(e.independent===true)check(e.hints===0,'Inconsistent help')
  if(e.result==='guided')check(e.hints>0&&e.independent===false,'Missing hint')
  if(['verified','transfer','justify'].includes(e.result))check(e.independent===true&&e.hints===0,'Independence required')
}
function run(){
  check(slug(area)&&['init','save','status'].includes(cmd),'init AREA "goal" | save AREA file.json | status AREA YYYY-MM-DD')
  const root='learning/'+area,dir=root+'/events'
  if(cmd==='init')check(nonempty(arg),'Goal required')
  for(const path of ['learning',root,dir]){
    if(cmd==='init'||path===dir)mkdirSync(path,{recursive:true})
    check(lstatSync(path).isDirectory(),'Expected local directory')
  }
  if(cmd==='init'){
    try{writeFileSync(root+'/plan.md','# '+arg+'\n\n## Программа\n\n## Источники\n\n## Первый шаг\n',{flag:'wx'})}
    catch(e){if(e.code!=='EEXIST')throw e}
    return root+'/plan.md'
  }
  if(cmd==='save'){
    const e=read(arg)
    validate(e)
    const dest=dir+'/'+e.id+'.json',tmp=dir+'/'+randomUUID()+'.tmp'
    writeFileSync(tmp,JSON.stringify(e,null,2)+'\n',{flag:'wx'})
    try{linkSync(tmp,dest)}
    catch(err){
      if(err.code!=='EEXIST')throw err
      check(lstatSync(dest).isFile()&&isDeepStrictEqual(read(dest),e),'Conflicting event')
      return 'Already saved'
    }finally{unlinkSync(tmp)}
    return dest
  }
  check(validDate(arg),'Local date required')
  const events=readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>{
    check(lstatSync(dir+'/'+f).isFile(),'Invalid event file')
    const e=read(dir+'/'+f)
    validate(e)
    check(f===e.id+'.json','Event filename mismatch')
    return e
  }).sort((a,b)=>a.id.slice(0,10).localeCompare(b.id.slice(0,10))||Number(a.id.split('-').at(-1))-Number(b.id.split('-').at(-1))||a.id.localeCompare(b.id))
  const skills=Object.create(null)
  for(const e of events){
    if(!e.skill)continue
    const old=skills[e.skill]
    const r=review(e.id.slice(0,10),old?.interval??0,e.result)
    if(r)skills[e.skill]={...r,mastery:r.demonstrated??old?.mastery??null,evidence:e.id}
  }
  const due=Object.keys(skills).filter(k=>skills[k].next_review<=arg).sort((a,b)=>skills[a].next_review.localeCompare(skills[b].next_review)).slice(0,3)
  return {area,plan:root+'/plan.md',last:events.at(-1)??null,skills,due}
}
try{console.log(JSON.stringify(run(),null,2))}catch(e){console.error(e.message);process.exitCode=1}
