import {createRequire} from 'node:module'
import path from 'node:path'
import {studio,input,esc,content,documentHTML,publish} from '../../learning-html/scripts/material.mjs'

const job=input()
const {title,intro,sections}=job.data
const {chromium}=createRequire(path.join(studio,'runtime/package.json'))('playwright-core')
const css=`
@page{size:1280px 720px;margin:0}
article{height:720px;width:1280px;padding:48px 80px;display:flex;flex-direction:column;justify-content:space-between;break-after:page;font-size:30px;line-height:1.42}
article:last-child{break-after:auto}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:24px;color:var(--muted);font-size:20px}
header{border-bottom:2px solid var(--line);padding-bottom:18px}
main{display:grid;grid-template-columns:100%;gap:24px;margin:24px 0}
h1{font-size:82px;max-width:1070px}
h2{font-size:55px}
article:first-child p{font-size:36px;color:var(--muted)}
aside{padding:18px 26px;background:var(--soft);border-radius:16px;font-weight:800}
i{width:230px;height:7px;background:var(--line)}
span{display:block;background:var(--accent);height:100%}
`
const slides=['<h1>'+esc(title)+'</h1><p>'+esc(intro)+'</p>']
for(const s of sections){
  slides.push('<h2>'+esc(s.title)+'</h2>'+content(s)+(s.question?'<aside>'+esc(s.question)+'</aside>':''))
  if(s.answer) slides.push('<h2>'+esc(s.question)+'</h2><p>'+esc(s.answer)+'</p>')
}
const html=documentHTML(title,css,slides.map((slide,i)=>`<article>
<header><strong><b>●</b>　Learning Studio</strong><div>${i?esc(title):''}</div></header>
<main>${slide}</main>
<footer><i><span style="width:${100*(i+1)/slides.length}%"></span></i>${i+1} / ${slides.length}</footer>
</article>`).join(''))
const browser=await chromium.launch({executablePath:process.env.STUDIO_CHROME||undefined})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  await page.emulateMedia({media:'print'})
  await page.setContent(html)
  await page.evaluate(async()=>{
    await document.fonts.ready
    if([...document.fonts].some(f=>f.status==='error')) throw Error('Font load failed')
    for(const [i,a] of [...document.querySelectorAll('article')].entries()){
      if(a.lastElementChild.getBoundingClientRect().bottom>a.getBoundingClientRect().bottom-45 ||
        [...a.querySelectorAll('*')].some(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth))
        throw Error('Сократи или раздели слайд '+(i+1))
    }
  })
  publish(job,'pdf',await page.pdf({preferCSSPageSize:true,printBackground:true,tagged:true}))
}finally{await browser.close()}
