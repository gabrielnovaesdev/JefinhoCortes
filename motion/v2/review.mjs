import puppeteer from 'puppeteer-core'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
process.chdir(import.meta.dirname)
const [mode="proxy",job="loops"]=process.argv.slice(2)
const preview=['proof','proxy'].includes(mode)
const server=http.createServer((req,r)=>{
 const name=decodeURIComponent(req.url.split('?')[0]).slice(1)||'index.html'
 if(name=='blank')return r.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html>')
 if(name.includes('..')||name.includes('\\'))return r.writeHead(403).end()
 let file=path.resolve('../../dist',name)
 if(name.startsWith('media/hero-')){
  const cut=name.includes('mobile')?'mobile':'desktop'
  if(preview)file=name.endsWith('.jpg')?'work/'+cut+'0.jpg':'work/'+mode+'-'+cut+'.mp4'
  else file='../out/v2/'+path.basename(name)
  if(name.endsWith('webm')&&mode!='webm')return r.writeHead(404).end()
 }
 if(!fs.existsSync(file)||!fs.statSync(file).isFile())return r.writeHead(404).end()
 const size=fs.statSync(file).size
 const type=({'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp4':'video/mp4','.webm':'video/webm','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.woff2':'font/woff2','.svg':'image/svg+xml'})[path.extname(file)]
 const range=req.headers.range, [start,end]=range?range.slice(6).split('-').map(Number):[0,size-1]
 let last=end||size-1
 r.writeHead(range?206:200,{'Content-Type':type||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':last-start+1,...(range?{'Content-Range':'bytes '+start+'-'+last+'/'+size}:{})})
 fs.createReadStream(file,{start,end:last}).pipe(r)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port+'/'
const browser=await puppeteer.launch({channel:'chrome',args:['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-background-networking','--autoplay-policy=no-user-gesture-required']})
async function setup(w,h,full=false,reduced=false){
 const context=await browser.createBrowserContext()
 const page=await context.newPage()
 await page.setViewport({width:w,height:h})
 await page.setRequestInterception(true)
 page.on('request',r=>r.url().startsWith(base)||r.url().startsWith('data:')?r.continue():r.abort())
 if(reduced)await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
 if(full){
  await page.goto(base+'blank')
  const cut=w<=960?'mobile':'desktop'
  await page.setContent('<html><body style="margin:0;background:black"><video class="hero-film" preload="auto" autoplay muted loop playsinline style="width:100vw;height:100vh" src="'+base+'media/hero-'+cut+'.'+(mode=='webm'?'webm':'mp4')+'"></video></body></html>')
 }else{
  await page.goto(base,{waitUntil:'domcontentloaded'})
  await page.waitForSelector('.hero-film',{timeout:8000})
  await page.evaluate(()=>document.querySelector('.hero-stage').scrollIntoView({block:'center',behavior:'instant'}))
 }
 await page.waitForFunction(()=>document.querySelector('video.hero-film')?.readyState>=2,{timeout:25000,polling:100})
 return page
}
async function loops(w,h,full){
 const page=await setup(w,h,full)
 await sleep(4600)
 const report=await page.evaluate(async(proof)=>{
  let v=document.querySelector('.hero-film')
  v.pause();v.currentTime=0;await new Promise(ok=>{v.onseeked=ok;setTimeout(ok,500)})
  const baseline=v.getVideoPlaybackQuality().droppedVideoFrames
  const W=v.videoWidth>v.videoHeight?203:112,H=Math.round(W*v.videoHeight/v.videoWidth)
  const sheet=document.createElement('canvas');sheet.width=6*W;sheet.height=6*H
  let ctx=sheet.getContext('2d'),prev=-1,pass=0,tick=0,seen=[0,0,0],joins=[]
  return new Promise((ok,fail)=>{
   const next=(_,d)=>{
    let n=Math.round(d.mediaTime*24)
    if(prev-n>v.duration*12){joins.push([prev,n]);pass++;tick=0}
    prev=n
    if(pass==3){
     v.pause()
     const q=v.getVideoPlaybackQuality()
     ok({seen,joins,dropped:q.droppedVideoFrames-baseline,src:v.currentSrc,sheet:sheet.toDataURL('image/jpeg',.95).split(',')[1]})
     return
    }
    seen[pass]++
    if(tick<12&&n>=tick*(proof?5:24)+pass*(proof?2:8)){
      let i=pass*12+tick++
      ctx.drawImage(v,i%6*W,Math.floor(i/6)*H,W,H)
    }
    v.requestVideoFrameCallback(next)
   }
   v.requestVideoFrameCallback(next);v.play().catch(fail)
   setTimeout(()=>fail(Error('timeout '+JSON.stringify({prev,seen,src:v.currentSrc}))),52000)
  })
 },mode=='proof')
 const {sheet,...stats}=report
 console.log(mode,w,full,JSON.stringify(stats))
 fs.writeFileSync('work/'+mode+'-'+w+'-'+full+'.jpg',Buffer.from(sheet,'base64'))
 await page.browserContext().close()
}
async function hero(w,h,reduced=false){
 const page=await setup(w,h,false,reduced)
 await sleep(2750)
 const el=await page.$('.hero-stage')
 let box=await el.boundingBox()
 console.log(w,reduced,await page.evaluate(()=>['.hero-stage','.hero-backdrop','.hero-film','.hero-chip','.hero-pdf'].map(s=>{
 let e=document.querySelector(s),r=e.getBoundingClientRect()
 return [s,...[r.left,r.top,r.width,r.height].map(Math.round),e.currentSrc||'',e.paused]
 })))
 for(let n of reduced?['poster']:[0,60,171,241,287]){
  if(!reduced){
   await page.mouse.move(n==171?w-3:4,n==171?8:h-4)
   await page.evaluate(async n=>{
    let v=document.querySelector('video.hero-film');v.pause()
    await new Promise(ok=>{v.onseeked=ok;v.currentTime=(n+.1)/24;setTimeout(ok,700)})
   },n)
   await sleep(n==171?1000:140)
  }
  await el.screenshot({path:'work/'+mode+'-hero'+w+'-'+n+'.jpg',quality:92})
 }
 await page.browserContext().close()
}
try{
 if(job=='loops')await Promise.all((preview?[[1440,900,false],[390,844,false],[1280,720,true],[640,800,true]]:[[1440,900,false],[390,844,false]]).map(a=>loops(...a)))
 else{
  for(const pairs of [[[1440,900],[390,844]],[[1024,768],[360,800]],[[961,768],[960,768]],[[1440,900,true],[360,800,true]]])await Promise.all(pairs.map(p=>hero(...p)))
 }
}finally{await browser.close();server.close()}



