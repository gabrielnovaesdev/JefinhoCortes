// Replay both encodings and both crops, three whole cycles each, in the local decoder.
import puppeteer from 'puppeteer-core'
import path from 'node:path'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const b=await puppeteer.launch({channel:'chrome',userDataDir:path.resolve('work/review-chrome'),args:['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-background-networking','--allow-file-access-from-files']})
try{
 for(const ext of process.argv.slice(2).length?process.argv.slice(2):['mp4','webm']){
  fs.writeFileSync('work/player.html','<!doctype html><body style="background:#111;margin:0;display:flex;align-items:center">'+['desktop','mobile'].map(key=>'<video playsinline muted loop style="width:'+(key==='desktop'?880:396)+'px;" preload="auto" src="../out/hero-'+key+'.'+ext+'"></video>').join(''))
  const page=await b.newPage()
  await page.setViewport({width:1280,height:500})
  await page.goto(pathToFileURL(path.resolve('work/player.html')).href)
  page.on('console',msg=>console.log(msg.text()))
  const stats=await page.evaluate(async()=>{
    const videos=[...document.querySelectorAll('video')]
    const monitor=(v,k)=>new Promise(async(resolve,reject)=>{
      const label=k?'mobile':'desktop',w=k?100:224,h=k?125:126
      const ctxs=[0,1,2].map(()=>{
        const sheet=document.createElement('canvas'); sheet.width=w*6; sheet.height=h*6
        return sheet.getContext('2d')
      })
      let pass=0,prev=-1,seen=[0,0,0],tick=0
      const capture=(time,metadata)=>{
       let n=Math.round(metadata.mediaTime*24)
       if(n<prev-144){
        console.log(label,'loop',pass+1,'seam',prev,n)
        pass++;tick=0
       }
       prev=n
       if(pass>=3){
        v.pause()
        const q=v.getVideoPlaybackQuality()
        resolve({seen,dropped:q.droppedVideoFrames,total:q.totalVideoFrames,sheets:ctxs.map(c=>c.canvas.toDataURL('image/jpeg',.94).split(',')[1])})
        return
       }
       seen[pass]++
       if(tick<36&&n>=tick*8+[0,3,6][pass]){
        const ctx=ctxs[pass];ctx.save();ctx.translate(tick%6*w,Math.floor(tick/6)*h)
        ctx.drawImage(v,0,0,w,h)
        if(pass===1){
         ctx.fillStyle='rgba(80,135,170,.50)'
         ctx.strokeStyle='rgba(180,229,255,.8)'
         for(const [x,y,W,H] of k?[[0,.78,1,.22]]:[[0,.75,.30,.25],[.78,0,.22,.32]]){
          ctx.fillRect(x*w,y*h,W*w,H*h);ctx.strokeRect(x*w,y*h,W*w,H*h)
         }
        }
        ctx.restore();tick++
       }
       v.requestVideoFrameCallback(capture)
      }
      v.requestVideoFrameCallback(capture)
      await v.play().catch(reject)
      setTimeout(()=>reject(Error('Playback timed out')),55000)
    })
    return await Promise.all(videos.map(monitor))
  })
  for(const [k,{sheets,...report}] of stats.entries()){
   console.log(ext,k,report)
   sheets.forEach((item,i)=>fs.writeFileSync('work/'+ext+k+'-pass'+(i+1)+'.jpg',Buffer.from(item,'base64')))
  }
  await page.close()
 }
}finally{await b.close()}
