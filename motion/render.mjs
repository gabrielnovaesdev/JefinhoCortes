import puppeteer from 'puppeteer-core'
import http from 'node:http'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import path from 'node:path'
const ff=process.env.FFMPEG||execFileSync('python',['-c','import imageio_ffmpeg as ff;print(ff.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
for(const d of ['work','out'])fs.mkdirSync(d,{recursive:true})
const mode=process.argv[2]||'all', previews=process.argv.slice(3).map(Number)
let encoder
const server=http.createServer(async(req,res)=>{
  if(req.method==='POST'){
    const dest=previews.length?fs.createWriteStream('work/'+req.url.slice(1)+'.rgba'):encoder.stdin
    for await(const chunk of req)if(!dest.write(chunk))await once(dest,'drain')
    if(previews.length)dest.end()
    res.end('ok')
  } else if(req.url==='/favicon.ico'){res.statusCode=204;res.end()}
  else if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<canvas></canvas>')}
  else if(/^\/(src|public)\/[a-z.\-]+$/.test(req.url)){
    res.setHeader('Content-Type',req.url.endsWith('.js')?'text/javascript':'image/png')
    fs.createReadStream('.'+req.url).pipe(res)
  }else{res.statusCode=404;res.end()}
})
server.listen(0,'127.0.0.1');await once(server,'listening')
const b=await puppeteer.launch({channel:'chrome',userDataDir:path.resolve('work/profile'),args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-networking','--disable-background-timer-throttling','--disable-renderer-backgrounding'],protocolTimeout:600000})
try{
 for(const key of mode==='all'?['desktop','mobile']:[mode]){
  let [w,h]=key==='desktop'?[1920,1080]:[1080,1350]
  const page=await b.newPage()
  page.on('console',msg=>console.log(msg.text()))
  await page.goto('http://127.0.0.1:'+server.address().port)
  if(!previews.length){
   encoder=spawn(ff,['-v','error','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r','24','-i','pipe:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-f','rawvideo','-y','work/'+key+'.yuv'],{stdio:['pipe','inherit','inherit'],windowsHide:true})
  }
  await page.evaluate(async({key,w,h,previews})=>{
    const {createFilm}=await import('/src/film.js')
    const canvas=document.querySelector('canvas');canvas.width=w;canvas.height=h
    const draw=await createFilm(canvas,x=>'/public/'+x,true)
    for(let i of previews.length?previews:Array.from({length:288},(_,i)=>i)){
     const res=await fetch('/'+key+i,{method:'POST',body:draw(i)})
     if(!res.ok)throw Error('Falha no envio')
     if(i%24===0)console.log(key,i,new Date().toISOString())
    }
  },{key,w,h,previews})
  if(!previews.length){encoder.stdin.end();const [code]=await once(encoder,'exit');if(code)throw Error('FFmpeg '+code)}
  await page.close()
 }
}finally{if(encoder?.stdin.writable)encoder.stdin.end();await b.close();server.close()}
