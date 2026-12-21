import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

export const studio=fileURLToPath(new URL('../../learning-studio/',import.meta.url))
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const asset=p=>read(path.join(studio,'assets',p))
export const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const valid=s=>typeof s==='string' && s.trim()
export function input(){
  const [src,...rest]=process.argv.slice(2)
  if(!src || !/\.json$/i.test(src) || rest.length)
    throw Error('node render.mjs source.json')
  const data=JSON.parse(read(src))
  if(!valid(data.title)||!valid(data.intro)||!Array.isArray(data.sections)||!data.sections.length)
    throw Error('Required: title, intro, sections[]')
  for(const [i,s] of data.sections.entries()){
    if(!valid(s?.title)||!valid(s.text)||['code','question','answer'].some(k=>k in s&&!valid(s[k]))||
      ('question' in s)!==('answer' in s)) throw Error('Invalid section '+(i+1))
  }
  return {data,base:path.resolve(src).slice(0,-5)}
}

export function documentHTML(title,css,body){
  const fonts=asset('fonts/studio.css').replace(/url\(\.\/(.*?)\)/g,(_,name)=>
    'url(data:font/woff2;base64,'+fs.readFileSync(path.join(studio,'assets/fonts',name)).toString('base64')+')')
  return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><style>${fonts}
:root{--bg:#f1eee7;--panel:#fbfaf7;--ink:#39352f;--muted:#6d665c;--accent:#d65326;--line:#e4dfd4;--soft:#f7e5da}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:600 19px/1.6 Manrope,sans-serif;overflow-wrap:anywhere}
h1,h2{font-weight:800;line-height:1.13;letter-spacing:-.035em;margin:0;text-wrap:balance}
p,pre{white-space:pre-wrap;margin:0}
pre{font:500 .9em/1.5 "JetBrains Mono",monospace;background:var(--panel);padding:1em;border-left:4px solid var(--accent);border-radius:8px}
small{font-size:.77em;color:var(--muted);letter-spacing:.04em}
b{color:var(--accent);font-weight:800}
${css}</style><body>${body}</body></html>`
}
export function content(s){
  return '<p>'+esc(s.text)+'</p>'+(s.code?'<pre><code>'+esc(s.code)+'</code></pre>':'')
}

export function publish({base},ext,bytes){
  const dest=base+'.'+ext
  fs.writeFileSync(dest,bytes)
  console.log(dest)
}
