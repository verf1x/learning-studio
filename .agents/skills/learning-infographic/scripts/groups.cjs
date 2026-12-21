const {ink,accent,muted,text,rect,group}=require('../../learning-studio/scripts/frames.cjs').parts

function validateGroups(d,ids){
 const groups=d.groups===undefined?[]:d.groups
 if(!Array.isArray(groups)||groups.length>24||(!groups.length&&d.scene==='nested'))
   throw Error('Expected 1–24 groups for nested layout')
 const byId=new Map()
 for(const g of groups){
   if(typeof g.id!=='string'||!g.id.trim()||ids.has(g.id)||byId.has(g.id))throw Error('Missing or duplicate group id: '+g.id)
   if(typeof g.label!=='string'||!g.label.trim()||g.label.length>48||/[\r\n]/.test(g.label))throw Error('Invalid group label: '+g.id)
   byId.set(g.id,g)
 }
 const occupied=new Set()
 for(const g of groups){
   const seen=new Set([g.id])
   let id=g.parent
   while(id!=null){
     if(!byId.has(id))throw Error('Unknown parent group: '+id)
     if(seen.has(id))throw Error('Cycle in groups: '+id)
     seen.add(id)
     id=byId.get(id).parent
   }
 }
 for(const n of d.nodes){
   let id=n.group
   while(id!=null){
     if(!byId.has(id))throw Error('Unknown group: '+id)
     occupied.add(id)
     id=byId.get(id).parent
   }
 }
 for(const g of groups)if(!occupied.has(g.id))throw Error('Empty group: '+g.id)
}

function nest(d,sizes,dir){
 const nodes=sizes.children.map(({id,width,height})=>({id,width,height}))
 if(!d.groups?.length)return nodes
 const root=[],groups=new Map()
 const incoming=new Set()
 // Reserve room beside the heading for links entering from above.
 if(dir==='DOWN'){
   const parents=new Map(d.groups.map(g=>[g.id,g.parent]))
   const membership=new Map(d.nodes.map(n=>{
     const ancestors=new Set()
     for(let id=n.group;id!=null;id=parents.get(id))ancestors.add(id)
     return [n.id,ancestors]
   }))
   for(const e of d.edges)for(const id of membership.get(e.to))
     if(!membership.get(e.from).has(id))incoming.add(id)
 }
 d.groups.forEach((g,i)=>{
   const min=sizes.groupWidths[i]
   const left=incoming.has(g.id)?min-18:28
   groups.set(g.id,{id:'g'+i,children:[],layoutOptions:{
     'elk.padding':'[top=76,left='+left+',bottom=28,right=28]',
     'elk.nodeSize.constraints':'MINIMUM_SIZE',
     'elk.nodeSize.minimum':'('+min+',120)',
     'elk.spacing.nodeNode':'32',
     'elk.layered.spacing.nodeNodeBetweenLayers':'54'
   }})
 })
 const children=id=>id==null?root:groups.get(id).children
 for(const g of d.groups)children(g.parent).push(groups.get(g.id))
 d.nodes.forEach((n,i)=>children(n.group).push(nodes[i]))
 return root
}

// ELK returns child coordinates relative to the parent and routes relative
// to the edge container (the common ancestor of its two endpoints).
function flatten(layout,sizes){
 const groups=[],children=[],origins=new Map([['root',{x:0,y:0}]])
 function visit(box,origin,depth){
   const {id,width,height}=box
   const x=origin.x+box.x,y=origin.y+box.y
   const abs={id,width,height,x,y}
   if(!box.children){children.push(abs);return}
   origins.set(id,abs)
   const titleWidth=sizes.groupWidths[Number(id.slice(1))]-32
   groups.push({...abs,depth,heading:{x:x+16,y:y+11,width:titleWidth,height:49}})
   for(const child of box.children)visit(child,abs,depth+1)
 }
 for(const box of layout.children)visit(box,origins.get('root'),0)
 const edges=layout.edges.map(e=>{
   const origin=origins.get(e.container??'root')
   if(!origin)throw Error('Unknown edge origin: '+e.container)
   const shift=p=>({...p,x:p.x+origin.x,y:p.y+origin.y})
   return {...e,labels:(e.labels||[]).map(shift),sections:e.sections?.map(s=>({
     ...s,startPoint:shift(s.startPoint),endPoint:shift(s.endPoint),bendPoints:s.bendPoints?.map(shift)
   }))}
 })
 return {...layout,groups,children,edges}
}

function drawGroup(box,g,symbol){
 const {width:w,height:h,x,y,depth}=box
 const border=g.active?accent:depth?'#bcb3a6':'#b0a697'
 const bg=g.active?'#f7e5da':depth%2?'#fbfaf7':'#eae5da'
 const c=g.active?accent:muted
 return group(rect(0,0,w,h,border,23)+rect(2,2,w-4,h-4,bg,21)+
   symbol(g.icon||'layers',39,37,35,c)+text(69,47,g.label,28,g.active?accent:ink,'start'),
   1,`transform="translate(${x} ${y})"`)
}
module.exports={validateGroups,nest,flatten,drawGroup}
