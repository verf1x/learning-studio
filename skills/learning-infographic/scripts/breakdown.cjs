const fs=require('node:fs'),path=require('node:path')
const {defs,ink,pale,paper,accent,muted,text,mono,rect,circle,header,path:line}=require('../../learning-studio/scripts/frames.cjs').parts
function sourceText(x,y,s,size,color,anchor='middle'){
 return mono(x,y,s,size,color,anchor).replace('<text ','<text xml:space="preserve" style="white-space:pre;font-variant-ligatures:none" ')
}
function check(ok,msg){if(!ok)throw Error(msg)}
function resolveParts(source,parts){
 check(typeof source==='string'&&source.trim()&&!/[\x00-\x09\x0b-\x1f]/.test(source),'Use text with LF and spaces')
 const lines=source.split('\n')
 check(lines.length<=10,'Use at most 10 lines')
 const ranges=parts.map(p=>{
   check(typeof p.match==='string'&&p.match.trim()&&!p.match.includes('\n'),'Expected a single-line match')
   const hits=[]
   lines.forEach((s,i)=>{
     let pos=0
     while((pos=s.indexOf(p.match,pos))!==-1){
       hits.push({...p,index:i,start:pos,end:pos+p.match.length})
       pos++
     }
   })
   check(hits.length,'Missing fragment: '+p.match)
   check(hits.length===1||p.occurrence!==undefined,'Ambiguous fragment: '+p.match)
   const n=p.occurrence??1
   check(Number.isInteger(n)&&n>=1&&n<=hits.length,'Invalid occurrence')
   return hits[n-1]
 }).sort((a,b)=>a.index-b.index||a.start-b.start)
 for(let i=1;i<ranges.length;i++){
   const prev=ranges[i-1],r=ranges[i]
   if(prev.index===r.index)check(lines.length===1&&prev.end<=r.start,'Overlapping matches or multiple notes on one code line')
 }
 return {lines,ranges}
}

async function widths(page,strings,size,font='JetBrains Mono',weight=500){
 return page.evaluate(async ({strings,size,font,weight})=>{
   const style=weight+' '+size+'px "'+font+'"'
   await document.fonts.load(style,'Код ABC 123')
   const ctx=document.createElement('canvas').getContext('2d')
   ctx.font=style
   return strings.map(s=>ctx.measureText(s).width)
 },{strings,size,font,weight})
}

function readObject(id){
 check(typeof id==='string'&&/^[a-z][a-z0-9-]*$/.test(id),'Invalid object name')
 const file=path.join(__dirname,'../assets/objects',id)
 const meta=JSON.parse(fs.readFileSync(file+'.json','utf8'))
 const {width,height}=meta
 check(width>0&&height>0,'Missing illustration dimensions')
 const data=fs.readFileSync(file+'.svg').toString('base64')
 const image=(x,y,w,h)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/svg+xml;base64,${data}"/>`
 return {...meta,image}
}
function objectParts(id,parts){
 const {width,height,anchors,layout,image}=readObject(id)
 const side=layout==='side'
 const scale=side?Math.min(560/width,598/height):Math.min(1200/width,(layout==='wide'?310:160)/height)
 const extra=Math.max(0,Math.ceil((height*scale-(side?354:160))/2)*2)
 const left=720-width*scale/2,top=386+(extra-height*scale)/2
 const seen=new Set()
 const pins=parts.map(p=>{
   check(Object.hasOwn(anchors,p.anchor)&&!seen.has(p.anchor),'Unknown or duplicate anchor: '+p.anchor)
   seen.add(p.anchor)
   const [x,y]=anchors[p.anchor]
   check(x>=0&&x<=width&&y>=0&&y<=height,'Anchor outside illustration')
   return {...p,x:left+x*scale,y:top+y*scale,side:p.side??(side?(x<width/2?'left':'right'):(y<height/2?'top':'bottom'))}
 })
 return {pins,body:image(left,top,width*scale,height*scale),extra,side}
}

async function inline(d,page,code,ranges){
 const [length]=await widths(page,[d.source],60)
 const size=Math.min(code?56:64,Math.floor(60*1210/length))
 check(size>=30,'Select a shorter source or a multiline example')
 const [w,...points]=await widths(page,[d.source,...ranges.flatMap(p=>[d.source.slice(0,p.start),d.source.slice(0,p.end)])],size)
 const left=720-w/2
 let body=rect(62,321,1316,130,code?ink:pale,21)
 const pins=ranges.map((p,i)=>{
   const a=left+points[2*i],b=left+points[2*i+1],side=p.side??(i%2?'bottom':'top')
   const y=side==='top'?343:429
   body+=line('M'+(a+2)+' '+y+'H'+(b-2),code?'#ff9368':accent,5)
   return {...p,x:(a+b)/2,y,side}
 })
 body+=sourceText(720,386+size*.34,d.source,size,code?pale:ink)
 return {body,pins}
}

async function sideNotes(page,pins,label,extra){
 let svg=''
 for(const p of pins){
   check(['left','right'].includes(p.side),'Use left or right')
   label(p.label,25);label(p.note,36)
 }
 const titles=await widths(page,pins.map(p=>p.label),33,'Manrope',800)
 const notes=await widths(page,pins.map(p=>p.note),29,'Manrope',600)
 check(Math.max(...titles,...notes)<335,'Shorten side caption')
 for(const side of ['left','right']){
   const left=side==='left',arr=pins.filter(p=>p.side===side).sort((a,b)=>a.y-b.y)
   let start=255
   for(const p of arr){p.cy=Math.max(start,p.y);start=p.cy+122}
   let end=522+extra
   for(const p of [...arr].reverse()){p.cy=Math.min(end,p.cy);end=p.cy-122}
   check(!arr.length||arr[0].cy>=245,'Too many side labels')
   for(const p of arr){
     const x=left?387:1053,anchor=left?'end':'start',delta=left?-1:1
     svg+=line('M'+p.x+' '+p.y+'H'+(x-delta*42)+'L'+x+' '+p.cy,accent,3)+
       circle(p.x,p.y,8,accent)+circle(p.x,p.y,3,pale)+
       text(x+delta*14,p.cy-9,p.label,33,ink,anchor)+text(x+delta*14,p.cy+37,p.note,29,muted,anchor,'Manrope',600)
   }
 }
 return svg
}
async function callouts(page,pins,label,extra=0){
 let svg=''
 for(const p of pins){
   check(['top','bottom'].includes(p.side),'Use top or bottom')
   label(p.label,25);label(p.note,36)
 }
 const titles=await widths(page,pins.map(p=>p.label),33,'Manrope',800)
 const notes=await widths(page,pins.map(p=>p.note),29,'Manrope',600)
 for(const side of ['top','bottom']){
   const top=side==='top',arr=pins.map((p,i)=>({...p,w:Math.max(titles[i],notes[i])+36})).filter(p=>p.side===side).sort((a,b)=>a.x-b.x)
   let left=60
   for(const p of arr){
     p.cx=Math.max(left+p.w/2,p.x)
     left=p.cx+p.w/2
   }
   let right=1380
   for(const p of [...arr].reverse()){
     p.cx=Math.min(p.cx,right-p.w/2)
     right=p.cx-p.w/2
   }
   check(right>=59,'Shorten callouts or move one to the other side')
   for(const p of arr){
     const y=top?287:486+extra,mid=top?302:471+extra
     svg+=line('M'+p.x+' '+p.y+'V'+mid+'L'+p.cx+' '+y,accent,3)+circle(p.x,p.y,8,accent)+circle(p.x,p.y,3,pale)+
       text(p.cx,top?226:521+extra,p.label,33)+text(p.cx,top?273:568+extra,p.note,29,muted,'middle','Manrope',600)
   }
 }
 return svg
}
async function multiline(page,lines,ranges,label){
 const size=32,widthsByLine=await widths(page,lines,size)
 const right=Math.max(715,Math.ceil(Math.max(...widthsByLine))+224)
 const labelWidths=await widths(page,ranges.map(r=>label(r.label,32)),30,'Manrope',800)
 check(right+110+Math.max(...labelWidths)<=1380,'Shorten the code line or its note')
 const h=Math.max(400,lines.length*78+50),top=190,dy=(h-50)/lines.length
 let svg=rect(62,top,right-62,h,ink,21)
 for(const [i,s] of lines.entries()){
   const y=top+25+(i+.5)*dy,part=ranges.find(p=>p.index===i)
   svg+=mono(124,y+10,i+1,25,'#c7c0b4','end')
   if(part){
     check(!part.note,'For multiline code use label only')
     const [a,b]=await widths(page,[s.slice(0,part.start),s.slice(0,part.end)],size)
     svg+=rect(151+a,y-26,b-a+12,52,'#834127',8)+
       line('M'+right+' '+y+'h80',accent,3)+circle(right,y,8,accent)+
       text(right+100,y+10,part.label,30,ink,'start')
   }
   svg+=sourceText(157,y+11,s,size,pale,'start')
 }
 return {svg,height:h+410}
}
async function render(d,page,{symbol,label}){
 const code=d.scene==='code-breakdown',glyph=code?'terminal':'search'
 check(Array.isArray(d.parts)&&d.parts.length>0&&d.parts.length<=10,'Expected 1–10 parts')
 let svg,height=810,visual
 if(d.object!==undefined){
   check(!code&&d.source===undefined,'Object needs anatomy without source')
   visual=objectParts(d.object,d.parts)
 }else{
   const {lines,ranges}=resolveParts(d.source,d.parts)
   if(lines.length>1){
     check(code,'Multiline input requires code-breakdown')
     ;({svg,height}=await multiline(page,lines,ranges,label))
   }else visual=await inline(d,page,code,ranges)
 }
 if(visual){
   height+=visual.extra||0
   svg=visual.body+await (visual.side?sideNotes:callouts)(page,visual.pins,label,visual.extra)
 }
 await page.setViewportSize({width:1440,height})
 const bottom=height-208
 const body=rect(0,0,1440,height,paper)+header(label(d.title,42),label(d.topic,48),glyph)+
  rect(62,590,1316,height-810,'url(#grid)')+svg+
  rect(62,bottom,1316,154,ink,22)+symbol(glyph,129,bottom+77,58,'#ff9368')+
  mono(195,bottom+61,label(d.key,57),32,'#ffab84','start')+
  text(195,bottom+115,label(d.summary,64),32,pale,'start','Manrope',600)
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="${height}" data-static="1">${defs}${body}</svg>`
}
module.exports={render,resolveParts,objectParts,readObject}
