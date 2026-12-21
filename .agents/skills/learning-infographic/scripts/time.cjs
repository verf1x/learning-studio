const {defs,ink,pale,paper,accent,muted,text,mono,rect,path,circle,header}=require('../../learning-studio/scripts/frames.cjs').parts
const orange='#ad401a',soft='#f7e5da'
function check(ok,msg){if(!ok)throw Error(msg)}
function axis(a,left,right){
 const {start,end,step,unit,clock}=a||{}
 check([start,end,step].every(Number.isFinite)&&start<end&&step>0,'Expected finite start < end and positive step')
 check(typeof unit==='string'&&unit.trim()&&unit.length<=10,'Supply a short time unit')
 const count=(end-start)/step,n=Math.round(count)
 check(n>=1&&n<=16&&Math.abs(n-count)<1e-8,'Choose 1–16 equal divisions')
 const round=t=>Number(t.toFixed(8))
 const ticks=Array.from({length:n+1},(_,i)=>i===n?end:i===0?start:round(start+i*step))
 check(ticks.every((t,i)=>!i||t>ticks[i-1]),'Change time precision')
 const inside=t=>Number.isFinite(t)&&t>=start&&t<=end
 const x=t=>left+(right-left)*(t-start)/(end-start)
 let format=t=>String(t).replace('.',',')
 if(clock!==undefined){
   check(typeof clock==='string'&&/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(clock)&&[start,end,step].every(Number.isSafeInteger)&&unit==='с','Use HH:MM:SS, integer second offsets and unit с')
   const zero=clock.split(':').reduce((s,v)=>60*s+Number(v),0)
   check(zero+start>=0&&zero+end<86400,'Clock axis must stay within one day')
   format=t=>{
     check(Number.isInteger(t),'Use whole seconds')
     return new Date((zero+t)*1000).toISOString().slice(11,19)
   }
 }
 const range=(a,b)=>{check(inside(a)&&inside(b)&&a<b,'Invalid interval');format(a);format(b)}
 return {ticks,inside,x,format,range,unit}
}

function spans(lane,a){
 check(Array.isArray(lane.slots)!==Array.isArray(lane.spans),'Choose slots or spans')
 let bars
 if(lane.slots){
   check(lane.slots.length===a.ticks.length-1,'One slot per division required')
   bars=lane.slots.flatMap((label,i)=>label===null?[]:[{start:a.ticks[i],end:a.ticks[i+1],label}])
 }else bars=[...lane.spans].sort((a,b)=>a.start-b.start)
 for(const [i,b] of bars.entries()){
   a.range(b.start,b.end)
   check(!i||b.start>=bars[i-1].end,'Overlapping spans in '+lane.name)
 }
 return bars
}
function tickLabels(a,y,size){
 const labels=a.ticks.map(t=>a.format(t))
 const gap=a.x(a.ticks[1])-a.x(a.ticks[0])
 check(labels.every(l=>l.length*size*.61+8<=gap),'Too many tick labels. Increase step.')
 return a.ticks.map((t,i)=>mono(a.x(t),y,labels[i],size,muted)).join('')
}
function timeline(d,{label}){
 const left=148,right=1292,a=axis(d.axis,left,right)
 check(Array.isArray(d.events)&&d.events.length>=1&&d.events.length<=12,'Expected 1–12 events')
 // Assign nearby captions to separate rows without shifting their time positions.
 const rows=[],used=new Set()
 const events=[...d.events].sort((a,b)=>a.at-b.at).map(e=>{
   check(a.inside(e.at),'Event outside axis')
   const value=label(e.label,25),stamp=a.format(e.at)
   const x=a.x(e.at),w=Math.ceil(Math.max(value.length*19,stamp.length*15))+42
   const cx=Math.max(68+w/2,Math.min(1372-w/2,x))
   let row=0
   while(rows[row]!=null&&rows[row]+20>cx-w/2)row++
   rows[row]=cx+w/2
   return {x,cx,w,row,value,stamp,active:!!e.active,at:e.at}
 })
 const height=810+108*(rows.length-1),base=height-382
 let svg=''
 if(d.focus!=null){
   check(Array.isArray(d.focus)&&d.focus.length===2,'Expected focus interval')
   a.range(...d.focus)
   const [x,y]=d.focus.map(a.x)
   svg+=rect(x,base-92,y-x,118,soft,9)+[x,y].map(p=>path('M'+p+' '+(base-92)+'v118',accent,3,'stroke-dasharray="6 7"')).join('')
   const duration=String(Number((d.focus[1]-d.focus[0]).toFixed(8))).replace('.',',')+' '+a.unit
   const mid=(x+y)/2,gap=duration.length*9+22
   if(y-x>2*gap+45)svg+=path('M'+x+' '+(base+102)+'v12H'+(mid-gap)+'M'+y+' '+(base+102)+'v12H'+(mid+gap),accent,3)
   svg+=mono(Math.max(70+gap,Math.min(mid,1370-gap)),base+124,duration,30,orange)
 }else svg+=mono(720,base+124,'Время, '+a.unit,28,muted)
 svg+=path('M78 '+base+'H1355',muted,4)+`<path d="M1376 ${base}l-24 -13v26Z" fill="${muted}"/>`
 if(d.focus)svg+=path('M'+a.x(d.focus[0])+' '+base+'H'+a.x(d.focus[1]),accent,7)
 for(const t of a.ticks)svg+=path('M'+a.x(t)+' '+base+'v18',muted,3)
 svg+=tickLabels(a,base+65,29)
 // Paint leaders first so they never cover another caption.
 for(const {cx,x,row,active} of events){
   const y=base-112-row*108
   svg+=path('M'+x+' '+base+'V'+(y+22)+'L'+cx+' '+y,active?accent:muted,3)
 }
 for(const {cx,x,w,row,value,stamp,active,at} of events){
   const y=base-112-row*108,onTick=a.ticks.includes(at)
   svg+=rect(cx-w/2,y-94,w,94,active?accent:'#d7d0c4',17)+rect(cx-w/2+2,y-92,w-4,90,active?soft:pale,15)+
     mono(cx,y-(onTick?36:53),value,31,active?orange:ink)
   if(!onTick)svg+=mono(cx,y-16,stamp,24,muted)
 }
 for(const {x,active} of [...events].sort((a,b)=>a.active-b.active)){
   if(!used.has(x)||active)svg+=circle(x,base,active?18:13,active?accent:ink)+circle(x,base,6,pale)
   used.add(x)
 }
 return {height,svg}
}

function swimlanes(d,{symbol,label}){
 const left=400,right=1330,a=axis(d.axis,left,right)
 check(Array.isArray(d.lanes)&&d.lanes.length>=2&&d.lanes.length<=8,'Expected 2–8 lanes')
 const row=Math.min(112,Math.max(82,Math.floor(310/d.lanes.length)))
 const offGrid=d.marker!==undefined&&!a.ticks.includes(d.marker)
 const height=Math.max(810,500+row*d.lanes.length+(offGrid?48:0))
 const top=271,bottom=top+row*d.lanes.length
 let svg=rect(62,202,1316,bottom-192,pale,18)+mono(103,248,a.unit,28,muted,'start')+tickLabels(a,248,27)
 for(const t of a.ticks)svg+=path('M'+a.x(t)+' '+(top-6)+'V'+bottom,'#d7d0c4',2)
 let matched=false
 const names=new Set()
 for(const [i,lane] of d.lanes.entries()){
   const y=top+row*i,cy=y+row/2
   const name=label(lane.name,17)
   check(!names.has(name),'Duplicate lane: '+name);names.add(name)
   svg+=path('M84 '+y+'H1350','#e4dfd4',2)+symbol(lane.icon||'clock',109,cy,40,muted)+text(149,cy+10,name,28,ink,'start')
   for(const b of spans(lane,a)){
     const x=a.x(b.start),w=a.x(b.end)-x
     const value=label(b.label,40),active=b.active===true||d.highlight===value
     if(d.highlight===value)matched=true
     check(value.length*29*.61+18<=w,'Shorten span label: '+value)
     const bh=Math.min(74,row-18),by=cy-bh/2
     svg+=rect(x+3,by,w-6,bh,active?accent:'#e9e4da',10)
     if(lane.waiting||b.waiting)svg+=rect(x+3,by,w-6,bh,'url(#stripe)',10)
     if(active)svg+=rect(x+6,by+3,w-12,bh-6,soft,8)
     if(active&&(lane.waiting||b.waiting))svg+=rect(x+7,by+4,w-14,bh-8,'url(#stripe)',7)
     svg+=mono(x+w/2,cy+10,value,29,active?orange:ink)
   }
 }
 check(d.highlight===undefined||matched,'Highlight not found')
 if(d.marker!==undefined){
   check(a.inside(d.marker),'Marker outside axis')
   const x=a.x(d.marker)
   svg+=path('M'+x+' '+(top-5)+'V'+bottom,accent,4)+circle(x,top-5,6,accent)
   if(offGrid)svg+=mono(x,bottom+37,a.format(d.marker),25,orange)
 }
 return {height,svg}
}
async function render(d,page,tools){
 const {symbol,label}=tools
 const lanes=d.scene==='swimlanes',glyph=lanes?'layers':'clock'
 const {height,svg}=lanes?swimlanes(d,tools):timeline(d,tools)
 await page.setViewportSize({width:1440,height})
 const bottom=height-208
 const body=rect(0,0,1440,height,paper)+header(label(d.title,42),label(d.topic,48),glyph)+
  rect(62,590,1316,height-810,'url(#grid)')+svg+
  rect(62,bottom,1316,154,ink,22)+symbol(glyph,129,bottom+77,58,'#ff9368')+
  mono(195,bottom+61,label(d.key,57),32,'#ffab84','start')+
  text(195,bottom+115,label(d.summary,64),32,pale,'start','Manrope',600)
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="${height}" data-static="1">${defs}${body}</svg>`
}
module.exports={axis,spans,timeline,swimlanes,render}
