import p from 'puppeteer-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const b=await p.launch({channel:'chrome',args:['--allow-file-access-from-files','--enable-gpu']})
try{
 const t=await b.newPage()
 await t.setViewport({width:1440,height:900})
 await t.goto(pathToFileURL(path.resolve('revisao.html')).href)
 for(const codec of ['MP4','WebM']){
  await t.select('select',codec)
  await t.waitForFunction(()=>Array.from(document.querySelectorAll('video')).every(v=>v.readyState>=2))
  let report=await t.evaluate(async()=>{
   const v=document.querySelector('video')
   v.style='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;z-index:20'
   let pass=0,prev=-1;const joins=[]
   const start=v.getVideoPlaybackQuality().droppedVideoFrames
   await v.play()
   return await new Promise((ok,fail)=>{
    function next(_,d){
     const n=Math.round(d.mediaTime*24)
     if(prev-n>144){pass++;joins.push([prev,n])}
     prev=n
     if(pass===3){v.pause();ok({joins,dropped:v.getVideoPlaybackQuality().droppedVideoFrames-start})}
     else v.requestVideoFrameCallback(next)
    }
    v.requestVideoFrameCallback(next);setTimeout(()=>fail('timeout'),51000)
   })
  })
  console.log(codec,JSON.stringify(report))
 }
}finally{await b.close()}
