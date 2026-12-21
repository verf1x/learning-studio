const {readdirSync}=require('node:fs')
const {join}=require('node:path')
const {defs,ink,pale,paper,accent,muted,text,mono,rect,path,circle,header,icon,arrow}=require('../../learning-studio/scripts/frames.cjs').parts
const icons=new Set(readdirSync(join(__dirname,'../../learning-studio/assets/icons')).filter(s=>s.endsWith('.svg')).map(s=>s.slice(0,-4)))
function label(s,n=55){
 if(typeof s!=='string'||!s.trim()||s.length>n||/[\r\n]/.test(s))throw Error('Missing or long label: '+s)
 return s
}
function symbol(id,x,y,size,color=ink){
 if(!icons.has(id))throw Error('Unknown local icon: '+id)
 return icon(id,x-size/2,y-size/2,size,color)
}
function scene(build,glyph){
 return d=>{
  const result=rect(62,602,1316,154,ink,22)+symbol(glyph,129,679,58,'#ff9368')+
   mono(195,663,label(d.key,57),32,'#ffab84','start')+text(195,717,label(d.summary,64),32,pale,'start','Manrope',600)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="810" data-static="1">${defs}${header(label(d.title,42),label(d.topic,48),glyph)}${build(d)}${result}</svg>`
 }
}
function list(xs,min,max=min){
 if(!Array.isArray(xs)||xs.length<min||xs.length>max)throw Error('Expected '+min+'–'+max+' entries')
 return xs
}
function exchange(d){
 const msgs=list(d.messages,2,4)
 let html=list(d.actors,2).map(([id,name],i)=>{
  const x=i?1214:226
  return path('M'+x+' 287V575','#b4ac9f',3,'stroke-dasharray="7 9"')+
    rect(x-155,199,310,78,pale,18)+symbol(id,x-109,238,51)+text(x+24,249,label(name,12),31)
 }).join('')
 for(const [i,[side,code,meaning]] of msgs.entries()){
  if(!['left','right'].includes(side))throw Error('Expected sender left or right')
  const y=342+i*218/(msgs.length-1),l=side==='left'
  html+=arrow(l?226:1214,y,l?1214:226,y,1,0)+circle(l?226:1214,y,8,accent)+
    mono(588,y-16,label(code,14),30,accent,'end')+text(616,y-16,label(meaning,28),30,ink,'start','Manrope',600)
 }
 return html
}
function steps(d){
 const nodes=list(d.steps,3,4),gap=1310/nodes.length
 const padding=id=>id.startsWith('object:')?gap*.36:98
 return nodes.map(([id,name,detail],i)=>{
  const x=65+gap*(i+.5),end=i===nodes.length-1
  return (end?'':arrow(x+padding(id),327,x+gap-padding(nodes[i+1][0]),327,1,0))+
   (id.startsWith('object:')?require('./objects.cjs').fit(id.slice(7),x,327,gap*.66,194):
     circle(x,327,78,end?'#f7ddcb':pale)+symbol(id,x,327,94,end?accent:ink))+
   text(x,469,label(name,nodes.length===4?12:17),36)+mono(x,521,label(detail,nodes.length===4?15:20),29,muted)
 }).join('')
}
function compare(d){
 const rows=list(d.rows,2,3),cols=[96,545,955]
 let html=rect(62,204,1316,366,pale,18)
 html+=list(d.columns,3).map((s,i)=>text(cols[i],262,label(s,18),31,muted,'start')).join('')
 const h=279/rows.length
 rows.forEach((row,i)=>{
  const y=283+i*h
  html+=path('M93 '+y+'H1345','#dfd8cc',2)
  html+=list(row,3).map((s,j)=>mono(cols[j],y+h/2+11,label(s,19),32,j===2?accent:ink,'start')).join('')
 })
 return html
}
const graph=(d,page)=>require('./graph.cjs').render(d,page,{symbol,label})
const beforeAfter=(d,page)=>require('./before-after.cjs').render(d,page,{symbol,label})
const time=(d,page)=>require('./time.cjs').render(d,page,{symbol,label})
const breakdown=(d,page)=>require('./breakdown.cjs').render(d,page,{symbol,label})
module.exports={'object-grid':(d,page)=>require('./objects.cjs').grid(d,page,{label}),anatomy:breakdown,'code-breakdown':breakdown,timeline:time,swimlanes:time,'before-after':beforeAfter,exchange:scene(exchange,'network'),steps:scene(steps,'workflow'),compare:scene(compare,'table-columns-split'),graph,architecture:graph,tree:graph,nested:graph}
