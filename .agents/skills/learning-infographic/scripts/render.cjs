const path=require('node:path')
const fs=require('node:fs')
const render=require('../../learning-studio/scripts/render.cjs')
render(async ({page,draw,d,out})=>{
 const states=d.scene==='route'?[['24',4],['25',10]]:d.scene==='window'?[['window',5]]:[['overview',0]]
 for(const [suffix,t] of states){
   const customSteps=d.scene==='steps'&&d.steps.some(([id])=>id.startsWith('object:'))
   const byFile=['object-grid','anatomy','code-breakdown','nested','before-after','timeline','swimlanes'].includes(d.scene)
   const name=(byFile||customSteps)?path.parse(process.argv[2]).name:d.scene
   const file=path.join(out,name+'-'+suffix+'.png')
   await draw(t)
   await page.evaluate(async ()=>{
     const images=Array.from(document.querySelectorAll('svg image'))
     if(!images.length)return
     await Promise.all(images.map(e=>{
       const img=new Image()
       img.src=e.href.baseVal
       return img.decode()
     }))
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   })
   fs.writeFileSync(file,await page.screenshot({type:'png'}),{flag:'wx'})
   console.log(file)
 }
},require('./templates.cjs')).catch(e=>{console.error(e.message);process.exitCode=1})
