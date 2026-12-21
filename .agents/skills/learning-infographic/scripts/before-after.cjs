const {defs,ink,pale,paper,accent,muted,text,mono,rect,path,circle,header,group}=require('../../learning-studio/scripts/frames.cjs').parts
const orange='#ad401a'
const description={same:'Без изменений',change:'Изменено',add:'Добавлено',remove:'Удалено'}
const signs={same:'=',change:'≠',add:'+',remove:'−'}

function delta(a,b){
 for(const v of [a,b])if(v!==null&&(typeof v!=='string'||!v.trim()||/[\r\n]/.test(v)))throw Error('Use a nonempty string or null for each state')
 if(a===null&&b===null)throw Error('Both states absent')
 return a===b?'same':a===null?'add':b===null?'remove':'change'
}
function fields(rows,label){
 if(!Array.isArray(rows)||!rows.length||rows.length>6)throw Error('Use 1–6 fields')
 const names=new Set()
 const h=Math.min(106,Math.max(76,306/rows.length)),height=2*Math.ceil(Math.max(810,504+rows.length*h)/2)
 const mid=(height-30)/2,top=mid-(h*rows.length+74)/2
 let svg=rect(62,top,1316,74+h*rows.length,pale,20)
 for(const [x,s] of [[104,'Параметр'],[544,'До'],[940,'После'],[1130,'Результат']]){
   svg+=text(x,top+49,s,30,muted,x===104||x===1130?'start':'middle')
 }
 rows.forEach((row,i)=>{
   if(!Array.isArray(row)||row.length!==3)throw Error('Expected [label,before,after]')
   const [key,a,b]=row,kind=delta(a,b),same=kind==='same'
   if(names.has(key))throw Error('Duplicate field: '+key)
   names.add(key)
   const y=top+74+i*h,cy=y+h/2,c=same?muted:orange
   if(!same)svg+=rect(76,y+4,1288,h-8,'#f7e5da',12)+rect(76,y+4,7,h-8,accent,3)
   svg+=path('M98 '+y+'H1340','#ddd7cb',2)+text(104,cy+11,label(key,14),31,ink,'start')+
     mono(544,cy+11,a===null?'—':label(a,16),31,a===null?muted:ink)+
     circle(742,cy,23,same?'#eae6de':accent)+text(742,cy+10,signs[kind],31,same?muted:pale)+
     mono(940,cy+11,b===null?'—':label(b,16),31,c)+text(1130,cy+10,description[kind],27,c,'start','Manrope',600)
 })
 return {height,svg}
}

function prepare(d){
 if(!Array.isArray(d.nodes)||!Array.isArray(d.edges))throw Error('Expected nodes and edges')
 const nodes=d.nodes.map(n=>{
   if(!('before' in n||'after' in n))return {...n,kind:'same'}
   if('detail' in n)throw Error('Use detail or before/after, not both')
   const kind=delta(n.before,n.after),a=n.before||'',b=n.after||''
   return {...n,kind,detail:[...a].length>=[...b].length?a:b}
 })
 const lookup=new Map(nodes.map(n=>[n.id,n]))
 for(const e of d.edges){
   if(e.phase!==undefined&&!['before','after'].includes(e.phase))throw Error('Invalid edge phase')
   for(const side of ['before','after']){
     if(e.phase&&e.phase!==side)continue
     if([e.from,e.to].some(id=>lookup.get(id)?.[side]===null))throw Error('Edge points to absent node in '+side)
   }
 }
 return {...d,nodes}
}

async function diagram(input,page,{label,symbol}){
 const {validate,measure,layoutGraph,drawNode,drawEdge}=require('./graph.cjs')
 const {drawGroup}=require('./groups.cjs')
 const d=prepare(input),ids=validate(d)
 for(const n of d.nodes){
   label(n.label,60)
   for(const v of [n.detail,n.before,n.after])if(v!=null)label(v,30)
 }
 for(const e of d.edges)if(e.label!=null)label(e.label,24)
 const sizes=await measure(page,d)
 // Route the union once. Both panels reuse every bend, node and group.
 const {layout:g,scale:s}=await layoutGraph(d,ids,sizes)
 const scale=Math.min(s,1080/g.width)
 if(scale<.8||g.height*scale>950)throw Error('Split the comparison into smaller diagrams')
 const panel=Math.max(203,Math.ceil(g.height*scale)+64),height=404+panel*2
 const frames=(g.groups||[]).map(b=>drawGroup(b,{...d.groups[Number(b.id.slice(1))],active:false},symbol)).join('')
 const x=269+(1080-g.width*scale)/2
 let svg=path('M62 '+(184+panel)+'H1378','#d7d0c4',2)
 for(const [j,side] of ['before','after'].entries()){
   const cy=184+panel*(j+.5)
   svg+=text(82,cy+12,j?'После':'До',38,j?orange:ink,'start')
   const edges=g.edges.map(e=>{
     const raw=d.edges[Number(e.id.slice(1))]
     if(raw.phase&&raw.phase!==side)return ''
     return drawEdge(e,{active:!!raw.phase},raw.phase==='before')
   }).join('')
   const nodes=g.children.map(b=>{
     const i=Number(b.id.slice(1)),n=d.nodes[i]
     if(n[side]===null)return ''
     const active=n.kind==='remove'||(j===1&&n.kind!=='same')
     const node=drawNode(b,{...n,detail:n[side]??n.detail,active},sizes.children[i].lines,symbol)
     return node+(active?circle(b.x+b.width-6,b.y+5,18,accent)+text(b.x+b.width-6,b.y+13,signs[n.kind],26,pale):'')
   }).join('')
   svg+=group(frames+edges+nodes,1,`transform="translate(${x} ${cy-g.height*scale/2}) scale(${scale})"`)
 }
 return {height,svg}
}
async function render(d,page,tools){
 if('fields' in d&&('nodes' in d||'edges' in d||'groups' in d))throw Error('Choose fields or a diagram')
 const {symbol,label}=tools
 const {height,svg}='fields' in d?fields(d.fields,label):await diagram(d,page,tools)
 await page.setViewportSize({width:1440,height})
 const bottom=height-208,glyph='table-columns-split'
 const body=rect(0,0,1440,height,paper)+header(label(d.title,42),label(d.topic,48),glyph)+
  rect(62,590,1316,height-810,'url(#grid)')+svg+
  rect(62,bottom,1316,154,ink,22)+symbol(glyph,129,bottom+77,58,'#ff9368')+
  mono(195,bottom+61,label(d.key,57),32,'#ffab84','start')+
  text(195,bottom+115,label(d.summary,64),32,pale,'start','Manrope',600)
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="${height}" data-static="1">${defs}${body}</svg>`
}
module.exports={render,delta,prepare,fields}
