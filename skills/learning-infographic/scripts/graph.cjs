const {validateGroups,nest,flatten,drawGroup}=require('./groups.cjs')
const ELK=require('node:module').createRequire(require.resolve('../../learning-studio/runtime/package.json'))('elkjs/lib/elk.bundled.js')
const {defs,ink,pale,paper,accent,muted,text,mono,rect,path,header,group}=require('../../learning-studio/scripts/frames.cjs').parts

function validate(d){
 const {nodes,edges}=d
 if(!Array.isArray(nodes)||nodes.length<(d.groups?.length?1:2)||nodes.length>32||!Array.isArray(edges)||(!edges.length&&!d.groups?.length)||edges.length>60)
   throw Error('Check nodes (max 32) and edges (max 60). Empty edges require groups.')
 if(d.direction && !['RIGHT','DOWN','AUTO'].includes(d.direction))throw Error('Use AUTO, RIGHT or DOWN')
 const ids=new Map()
 for(const n of nodes){
   if(typeof n.id!=='string'||!n.id.trim()||ids.has(n.id))throw Error('Missing or duplicate node id: '+n.id)
   ids.set(n.id,'n'+ids.size)
 }
 validateGroups(d,ids)
 const parents=new Map()
 const pairs=new Set()
 for(const e of edges){
   if(!ids.has(e.from)||!ids.has(e.to))throw Error('Unknown endpoint: '+e.from+' → '+e.to)
   const pair=ids.get(e.from)+'-'+ids.get(e.to)
   if(e.from===e.to||pairs.has(pair))throw Error('Self or duplicate edge: '+pair)
   pairs.add(pair)
   if(d.scene==='tree'){
     if(parents.has(e.to))throw Error('Two parents: '+e.to)
     parents.set(e.to,e.from)
   }
 }
 if(d.scene==='tree'){
   if(parents.size!==nodes.length-1)throw Error('A tree needs one root')
   for(let id of ids.keys()){
     for(let i=0;parents.has(id);i++){
       if(i>=nodes.length)throw Error('Cycle in tree')
       id=parents.get(id)
     }
   }
 }
 return ids
}

async function measure(page,d){
 return page.evaluate(async ({nodes,edges,groups=[]})=>{
   const title='800 32px Manrope',mono='500 26px "JetBrains Mono"',edge='500 24px "JetBrains Mono"'
   for(const font of [title,mono,edge])await document.fonts.load(font,'Данные ABC 012')
   const ctx=document.createElement('canvas').getContext('2d')
   const w=(s,font)=>{ctx.font=font;return Math.ceil(ctx.measureText(s).width)}
   const children=nodes.map((n,i)=>{
     const lines=[]
     for(const word of n.label.trim().split(/\s+/)){
       const last=lines.at(-1)
       if(last&&w(last+' '+word,title)<=258)lines[lines.length-1]+=' '+word
       else lines.push(word)
     }
     if(lines.length>3)throw Error('Shorten node label: '+n.label)
     const width=Math.max(216,104+Math.max(w(n.detail||'',mono),...lines.map(s=>w(s,title))))
     return {id:'n'+i,width,height:84+(lines.length-1)*46+(n.detail?34:0),lines}
   })
   return {children,groupWidths:groups.map(g=>Math.max(145,96+w(g.label,'800 28px Manrope'))),widths:edges.map(e=>e.label?w(e.label,edge)+24:0)}
 },d)
}

function points(edge){
 if(edge.sections?.length!==1)throw Error('Missing route: '+edge.id)
 const s=edge.sections[0]
 return [s.startPoint,...s.bendPoints||[],s.endPoint]
}
function overlaps(a,b){
 return a.x<b.x+b.width && b.x<a.x+a.width && a.y<b.y+b.height && b.y<a.y+a.height
}
function clear(layout){
 const boxes=[...layout.children,...(layout.groups||[]).map(g=>g.heading),...layout.edges.flatMap(e=>e.labels.map(l=>({...l,owner:e.id})))]
 for(const [i,a] of boxes.entries())if(boxes.slice(i+1).some(b=>overlaps(a,b)))return false
 for(const e of layout.edges){
   const ps=points(e)
   for(let i=1;i<ps.length;i++){
     const a=ps[i-1],b=ps[i]
     const segment={x:Math.min(a.x,b.x)-2,y:Math.min(a.y,b.y)-2,width:Math.abs(b.x-a.x)+4,height:Math.abs(b.y-a.y)+4}
     if(boxes.some(box=>box.owner!==e.id&&box.id!==e.sources[0]&&box.id!==e.targets[0]&&overlaps(segment,box)))return false
   }
 }
 return true
}

async function layoutGraph(d,ids,sizes){
 const engine=new ELK()
 const directions=d.direction&&d.direction!=='AUTO'?[d.direction]:d.scene==='tree'?['DOWN','RIGHT']:['RIGHT','DOWN']
 let best
 for(const dir of directions){
   const raw=await engine.layout({
     id:'root',layoutOptions:{
       ...(d.groups?.length?{'elk.hierarchyHandling':'INCLUDE_CHILDREN'}:{}),
       'elk.algorithm':'layered','elk.direction':dir,'elk.edgeRouting':'ORTHOGONAL',
       'elk.layered.nodePlacement.bk.fixedAlignment':'BALANCED',
       'elk.padding':'[top=0,left=0,bottom=0,right=0]',
       'elk.spacing.nodeNode':'42','elk.spacing.edgeNode':'24',
       'elk.layered.spacing.nodeNodeBetweenLayers':dir==='DOWN'?'60':'78',
       'elk.layered.spacing.edgeNodeBetweenLayers':'28','elk.layered.spacing.edgeEdgeBetweenLayers':'25',
       'elk.layered.mergeEdges':'false','elk.layered.considerModelOrder.strategy':'NODES_AND_EDGES'
     },
     children:nest(d,sizes,dir),
     edges:d.edges.map((e,i)=>({id:'e'+i,sources:[ids.get(e.from)],targets:[ids.get(e.to)],
       labels:e.label?[{text:e.label,width:sizes.widths[i],height:36,layoutOptions:{'elk.edgeLabels.inline':'true'}}]:[]}))
   })
   const layout=d.groups?.length?flatten(raw,sizes):raw
   const scale=Math.min(1.13,1300/layout.width,Math.max(.92,366/layout.height))
   const score=scale-Math.max(0,layout.height*scale-366)/900
   if(scale>=.85&&layout.height*scale<1850&&clear(layout)&&(!best||score>best.score))
     best={layout,scale,score}
 }
 if(!best)throw Error('Layout too dense or obstructed. Shorten labels, use AUTO or split the diagram.')
 return best
}

function drawEdge(e,raw,removed=false){
 const c=raw.active?accent:muted
 const ps=points(e),end=ps.at(-1),prev=ps.at(-2)
 const angle=Math.atan2(end.y-prev.y,end.x-prev.x)*180/Math.PI
 const line=path('M'+ps.map(p=>p.x+' '+p.y).join('L'),c,raw.active?5:3.5,'stroke-linejoin="round"'+(removed?' stroke-dasharray="14 11"':''))
 const head=group(`<path d="M0 0L-17 -9V9Z" fill="${c}"/>`,1,`transform="translate(${end.x} ${end.y}) rotate(${angle})"`)
 return line+head+e.labels.map(l=>rect(l.x,l.y,l.width,l.height,paper,7)+mono(l.x+l.width/2,l.y+27,l.text,24,c)).join('')
}
function drawNode(box,n,lines,symbol){
 const {width:w,height:h,x,y}=box
 const c=n.active?accent:'#c9c1b4'
 const inner=rect(0,0,w,h,c,18)+rect(2,2,w-4,h-4,n.active?'#f7e5da':pale,16)+
   symbol(n.icon||'box',45,h/2,50,n.active?accent:ink)+
   lines.map((s,i)=>text(82,53+i*46,s,32,ink,'start')).join('')+
   (n.detail?mono(82,h-24,n.detail,26,muted,'start'):'')
 return group(inner,1,`transform="translate(${x} ${y})"`)
}

async function render(d,page,{label,symbol}){
 const ids=validate(d)
 for(const n of d.nodes){label(n.label,60);if(n.detail!=null)label(n.detail,30)}
 for(const e of d.edges)if(e.label!=null)label(e.label,24)
 const sizes=await measure(page,d)
 const {layout:g,scale}=await layoutGraph(d,ids,sizes)
 const height=Math.max(810,Math.ceil((g.height*scale+444)/2)*2)
 await page.setViewportSize({width:1440,height})
 const x=(1440-g.width*scale)/2,y=184+(height-404-g.height*scale)/2
 const glyph=d.scene==='tree'?'git-branch':d.scene==='nested'?'layers':d.scene==='architecture'?'network':'workflow'
 const frames=(g.groups||[]).map(b=>drawGroup(b,d.groups[Number(b.id.slice(1))],symbol)).join('')
 const edges=g.edges.map(e=>drawEdge(e,d.edges[Number(e.id.slice(1))])).join('')
 const nodes=g.children.map(b=>{
   const i=Number(b.id.slice(1))
   return drawNode(b,d.nodes[i],sizes.children[i].lines,symbol)
 }).join('')
 const bottom=height-208
 const body=rect(0,0,1440,height,paper)+header(label(d.title,42),label(d.topic,48),glyph)+
   rect(62,590,1316,height-810,'url(#grid)')+
   group(frames+edges+nodes,1,`transform="translate(${x} ${y}) scale(${scale})"`)+
   rect(62,bottom,1316,154,ink,22)+symbol(glyph,129,bottom+77,58,'#ff9368')+
   mono(195,bottom+61,label(d.key,57),32,'#ffab84','start')+
   text(195,bottom+115,label(d.summary,64),32,pale,'start','Manrope',600)
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="${height}" data-static="1">${defs}${body}</svg>`
}
module.exports={render,validate,layoutGraph,clear,measure,drawNode,drawEdge}
