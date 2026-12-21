const {readObject}=require('./breakdown.cjs')
const {defs,ink,muted,pale,paper,rect,text,mono,header}=require('../../learning-studio/scripts/frames.cjs').parts

function fit(id,x,y,w,h){
 const o=readObject(id)
 const k=Math.min(w/o.width,h/o.height)
 return o.image(x-o.width*k/2,y-o.height*k/2,o.width*k,o.height*k)
}

async function grid(d,page,{label}){
 if(!Array.isArray(d.rows)||!d.rows.length||d.rows.length>6)throw Error('Use 1–6 rows')
 const rows=d.rows.map(row=>{
   if(!Array.isArray(row)||!row.length||row.length>3)throw Error('Use 1–3 objects per row')
   const cells=row.map(id=>({id,...readObject(id)}))
   return {cells,h:cells.every(c=>c.width/c.height>=3)?270:370}
 })
 const height=Math.max(810,rows.reduce((sum,r)=>sum+r.h,280))
 await page.setViewportSize({width:1440,height})
 let y=211
 let body=rect(0,0,1440,height,paper)+header(label(d.title,43),label(d.topic,50),'layers')+
   rect(62,185,1316,height-190,paper)
 for(const {cells,h} of rows){
   const gap=20,w=(1316-(cells.length-1)*gap)/cells.length
   cells.forEach(({id,name,width,height,image},i)=>{
     const x=62+(w+gap)*i,k=Math.min((w-52)/width,(h-160)/height),cx=x+w/2
     body+=rect(x,y,w,h-gap,pale,20)+image(cx-width*k/2,y+(h-106-height*k)/2,width*k,height*k)+
       text(cx,y+h-79,name,32,ink)+mono(cx,y+h-42,id,25,muted)
   })
   y+=h
 }
 body+=text(62,y+24,'Условные иллюстрации. Размеры устройств показаны в разном масштабе.',25,muted,'start','Manrope',600)
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="${height}" data-static="1">${defs}${body}</svg>`
}
module.exports={fit,grid}
