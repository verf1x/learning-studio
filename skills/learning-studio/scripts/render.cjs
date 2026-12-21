const fs=require('node:fs'),path=require('node:path')
const frame=require('./frames.cjs')
async function render(exportScene,templates={}){
 if(process.argv.length!==4)throw Error('Use scene.json output-directory')
 const [src,out]=process.argv.slice(2)
 const {chromium}=require('node:module').createRequire(require.resolve('../runtime/package.json'))('playwright-core')
 const d=JSON.parse(fs.readFileSync(src,'utf8').replace(/^\uFEFF/,''))
 const custom=Object.hasOwn(templates,d.scene)
 if(!(custom||['route','window'].includes(d.scene))||!d.title||!out)throw Error('Unknown scene or missing title')
 if(d.scene==='window'&&(d.events?.length!==3||d.bounds?.length!==2))throw Error('Three events and two bounds required')
 fs.mkdirSync(out,{recursive:true})
 const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROME||undefined})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:810},deviceScaleFactor:2})
 const fonts=path.join(__dirname,'../assets/fonts')
 const css=fs.readFileSync(path.join(fonts,'studio.css'),'utf8').replace(/url\(\.\/(.*?)\)/g,(_,name)=>'url(data:font/woff2;base64,'+fs.readFileSync(path.join(fonts,name)).toString('base64')+')')
 await page.setContent('<style>'+css+'body{margin:0}svg{display:block}</style><main></main>')
 const svg=custom?await templates[d.scene](d,page):null
 const draw=async t=>page.evaluate(async svg=>{
   document.querySelector('main').innerHTML=svg
   document.body.offsetWidth
   await document.fonts.ready
   for(const e of document.querySelectorAll('text')){
    const b=e.getBoundingClientRect()
    if(b.left<0||b.right>1440)throw Error('Label overflow '+e.textContent)
   }
   const labels=[...document.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
   if(document.querySelector('[data-static]'))for(const [i,a] of labels.entries()){
     if(a.top<0||a.bottom>innerHeight)throw Error('Vertical overflow')
     for(const b of labels.slice(i+1)){
       if(Math.min(a.right,b.right)>Math.max(a.left,b.left) && Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)){
         const names=[...document.querySelectorAll('text')].map(e=>e.textContent)
         throw Error('Overlapping labels: '+names[i]+' / '+names[labels.indexOf(b)])
       }
     }
   }
 },svg??frame(d,t))

 await exportScene({page,draw,d,out,frame})
 }finally{await browser.close()}
}
module.exports=render
// Older image-only calls still work. Video has its own entry point.
if(require.main===module)require('../../learning-infographic/scripts/render.cjs')
