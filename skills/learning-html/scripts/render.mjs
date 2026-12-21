import {input,esc,content,documentHTML,publish} from './material.mjs'
const job=input()
const {title,intro,sections}=job.data
const css=`
@media(prefers-color-scheme:dark){
 :root{--bg:#292520;--panel:#35302a;--ink:#fbfaf7;--muted:#d7cfc2;--accent:#ff9368;--line:#655e54;--soft:#513327}
}
main{width:min(780px,90%);margin:4vw auto 12vh}
header,section{display:grid;grid-template-columns:100%;gap:22px;border-bottom:1px solid var(--line);padding:42px 0}
h1{font-size:clamp(36px,7vw,68px)}
h2{font-size:clamp(27px,4vw,36px)}
header p{font-size:1.17em;color:var(--muted)}
details{background:var(--soft);border-radius:12px;padding:18px 22px}
summary{cursor:pointer;font-weight:800}
summary::marker{color:var(--accent)}
details p{margin-top:12px}
a{color:inherit;text-underline-offset:5px;text-decoration-color:var(--accent)}
nav{display:grid;gap:8px}
@media(max-width:500px){body{font-size:17px}}
`
const answer=s=>s.question?'<details><summary>'+esc(s.question)+'</summary><p>'+esc(s.answer)+'</p></details>':''
const html=documentHTML(title,css,`<main><header><small><b>●</b>　Learning Studio</small>
<h1>${esc(title)}</h1><p>${esc(intro)}</p><nav>${sections.map((s,i)=>`<a href="#s${i}">${i+1}. ${esc(s.title)}</a>`).join('')}</nav></header>
${sections.map((s,i)=>`<section id="s${i}"><h2><b>${i+1}.</b> ${esc(s.title)}</h2>${content(s)}${answer(s)}</section>`).join('')}</main>`)
publish(job,'html',html)
