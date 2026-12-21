const path=require('node:path')
const fs=require('node:fs')
const {spawn}=require('node:child_process')
const {pipeline}=require('node:stream/promises')
const {once}=require('node:events')
const render=require('../../learning-studio/scripts/render.cjs')
render(async ({page,draw,d,out,frame})=>{
 const dest=path.join(out,d.scene+'.mp4')
  if(fs.existsSync(dest))throw Error('Video already exists')
  const enc=spawn('ffmpeg',['-n','-loglevel','error','-f','image2pipe','-framerate','30','-i','-','-vf','scale=1920:1080:flags=lanczos','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',dest],{stdio:['pipe','ignore','inherit'],windowsHide:true})

 async function* frames(){
   let prev='',buf
   for(let i=0;i<(d.scene==='route'?330:210);i++){
     const t=i/30,s=frame(d,t)
     if(s!==prev){await draw(t);buf=await page.screenshot({type:'png'});prev=s}
     yield buf
   }
 }
 const [[code]]=await Promise.all([once(enc,'close'),pipeline(frames(),enc.stdin)])
 if(code!==0)throw Error('FFmpeg failed')
 console.log(dest)
}).catch(e=>{console.error(e.message);process.exitCode=1})
