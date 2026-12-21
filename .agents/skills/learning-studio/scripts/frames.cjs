const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const ink='#39352f',accent='#d65326',muted='#6d665c',paper='#f1eee7',pale='#fbfaf7'
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const text=(x,y,s,size=32,fill=ink,anchor='middle',font='Manrope',weight=800)=>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(s)}</text>`
const mono=(x,y,s,size=28,c=ink,a='middle')=>text(x,y,s,size,c,a,'JetBrains Mono',500)
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const path=(d,c,w=3,other='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" ${other}/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const group=(s,opacity=1,attr='')=>`<g opacity="${opacity}" ${attr}>${s}</g>`
const icon=(name,x,y,size,color)=>readFileSync(join(__dirname,'../assets/icons',name+'.svg'),'utf8').replace('width="24"',`x="${x}" y="${y}" width="${size}"`).replace('height="24"',`height="${size}"`).replace('#665e54',color)
const defs=`<defs>
<pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#d9d3c8"/></pattern>
<linearGradient id="metal" x2="0" y2="1"><stop stop-color="#fffefa"/><stop offset="1" stop-color="#dcd6cb"/></linearGradient>
<linearGradient id="screen" x2="1" y2="1"><stop stop-color="#504a41"/><stop offset="1" stop-color="#27241f"/></linearGradient>
<pattern id="stripe" width="14" height="14" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><path d="M0 0V14" stroke="#ded7ca" stroke-width="5"/></pattern>
</defs>`
function header(title,tag,glyph){
 return rect(0,0,1440,810,paper)+icon(glyph,60,37,35,accent)+mono(111,65,tag,26,muted,'start')+
 text(58,149,title,60,ink,'start')+rect(62,183,1316,2,'#d7d0c4')+rect(62,184,1316,406,'url(#grid)')
}
function device(type,x,y,label,address,focus){
 const laptop=rect(-82,-57,164,108,ink,10)+rect(-76,-51,152,98,'url(#screen)',6)+
 path('M-51 -19l15 14 -15 14M-23 10H4', '#ff976b',6)+rect(-100,48,200,11,ink,5)+rect(-97,47,194,7,'#c7c0b4',4)+rect(-23,47,46,5,ink,2)
 const rack=[-61,-19,23].map(y=>rect(-72,y,144,40,ink,7)+rect(-68,y+4,136,32,'url(#metal)',4)+circle(-51,y+20,5,accent)+[0,1,2,3,4,5].map(i=>rect(5+i*9,y+13,4,14,muted,2)).join('')).join('')
 const router=rect(-88,-28,176,62,ink,13)+rect(-84,-24,168,54,'url(#metal)',10)+[0,1,2].map(i=>circle(-62+i*18,3,5,i?muted:accent)).join('')+path('M4 -5H59l-9 -9M60 11H5l9 9',ink,4)
 const dy=type==='gateway'?76:106
 return group(`<ellipse cy="${type==='gateway'?36:62}" rx="92" ry="7" fill="#dcd6ca"/>`+(type==='gateway'?router:type==='server'?rack:laptop)+
 text(0,dy,label,34)+mono(0,dy+38,address,27,muted)+group(circle(-94,dy-12,7,accent),focus),1,`transform="translate(${x} ${y})"`)
}
function arrow(x,y,X,Y,opacity,progress){
 const l=Math.hypot(X-x,Y-y),angle=Math.atan2(Y-y,X-x)*180/Math.PI
 const p=(l-48)*progress+13
 const mail=rect(-24,-17,48,34,accent,6)+path('M-18 -10L0 3L18 -10',pale,3)
 return group(path('M0 0H'+(l-17),'#aaa193',4,'stroke-dasharray="9 13"')+
 group(path('M0 0H'+(l-15),accent,6)+`<path d="M${l} 0l-24 -13v26Z" fill="${accent}"/>`+
 group(mail,Math.sin(Math.PI*progress)**.3,`transform="translate(${p} 0)"`),opacity),1,`transform="translate(${x} ${y}) rotate(${angle})"`)
}
function route(d,t){
 const {network:n,host:h,gateway:g,server:s}=d
 if(!/^([0-9]{1,3}\.){2}[0-9]{1,3}$/.test(n)||n.split('.').some(v=>+v>255||String(+v)!==v)||![h,g,s].every(Number.isInteger)||h===g||Math.min(h,g)<1||Math.max(h,g)>126||s<129||s>254)throw Error('Requires host and gateway .1–126, server .129–254')
 const reveal=ease((t-.95)/.6),mix=ease((t-5)/1.35),far=mix>=.5
 const a=84,b=1356,end=b-(b-a)*mix/2,mark=a+(b-a)*s/255
 return header(d.title,'IPv4   /   Первый переход','route')+
 mono(1373,144,far?'/25':'/24',90,accent,'end')+
 arrow(356,397,1104,397,(1-mix)*reveal,ease((t-1.6)/2.2))+arrow(340,355,608,260,mix,ease((t-7)/1.8))+
 device('laptop',219,397,'Ноутбук',n+'.'+h,0)+device('gateway',720,246,'Шлюз',n+'.'+g,mix)+device('server',1221,397,'Сервер',n+'.'+s,(1-mix)*reveal)+
 rect(62,578,1316,2,'#d7d0c4')+
 group(text(a,633,'Адрес сервера входит в подсеть ноутбука?',33,ink,'start'),1-reveal)+group(text(a,633,far?'Сервер за пределами подсети. Кадр получит шлюз.':'Сервер в той же подсети. Кадр пойдёт напрямую.',33,ink,'start'),reveal)+
 rect(a,687,b-a,24,'url(#stripe)',6)+rect(a,687,end-a,24,accent,6)+
 Array.from({length:17},(_,i)=>rect(a+i*(b-a)/16-1,687,2,24,paper)).join('')+
 mono(a,758,n+'.0',29,ink,'start')+mono(b,758,'.255',29,ink,'end')+
 group(mono(720,758,'.127',29)+path('M720 679v39',ink,3),mix)+
 path('M'+mark+' 678v41',ink,4)+circle(mark,699,11,ink)+circle(mark,699,5,pale)+
 mono(Math.min(mark,1324),673,'.'+s,26,ink)
}
function windowFrame(d,t){
 const blend=ease((t-1.8)/1.7),w=218*blend
 return header(d.title,d.topic,'clock')+
 group(rect(720-w,245,2*w,265,'#f7ddcb',12),blend)+
 [0,1].map(i=>{const x=720+(i?1:-1)*w;return group(path('M'+x+' 248V509',accent,4)+mono(x,553,d.bounds[i],32,accent),blend)}).join('')+
 path('M76 393H1362',muted,4)+`<path d="M1374 393l-22 -13v26Z" fill="${muted}"/>`+
 group(path('M'+(720-w)+' 393h'+2*w,accent,7),blend)+
 d.events.map((v,i)=>{const x=234+i*486;return group(mono(x,315,d.method,24,muted)+mono(x,360,v,33)+circle(x,393,16,i===1&&blend>.6?accent:ink)+circle(x,393,7,pale)+mono(x,462,d.result,36,i===1&&blend>.6?accent:ink),i===1?1:1-.51*blend)}).join('')+
 rect(62,600,1316,155,ink,22)+icon('terminal',98,650,55,'#ff9368')+
 group(text(183,693,'Какая строка останется между границами?',38,pale,'start'),1-ease((t-3.1)/.4))+group(mono(183,666,d.method+' '+d.events[1]+'   '+d.result,36,'#ffab84','start')+text(183,718,d.caption,32,pale,'start', 'Manrope',600),ease((t-3.5)/.5))
}
module.exports=(d,t)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="810" viewBox="0 0 1440 810">${defs}${d.scene==='route'?route(d,t):windowFrame(d,t)}</svg>`
module.exports.parts={ink,accent,muted,paper,pale,text,mono,rect,path,circle,group,icon,defs,header,device,arrow}
