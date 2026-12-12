import React, {useLayoutEffect, useRef, useState} from 'react'
import {Composition,registerRoot,useCurrentFrame,useVideoConfig,staticFile,delayRender,continueRender,cancelRender} from 'remotion'
import {createFilm} from './film.js'

export function Nevou(){
 const frame=useCurrentFrame()
 const {width,height}=useVideoConfig()
 const ref=useRef(null)
 const [draw,setDraw]=useState(null)
 const [handle]=useState(()=>delayRender('Preparando as texturas'))
 useLayoutEffect(()=>{
   let disposed=false
   createFilm(ref.current,staticFile).then(render=>{
     if(!disposed)setDraw(()=>render)
   }).catch(cancelRender)
   return ()=>{disposed=true}
 },[])
 const ready=useRef(false)
 useLayoutEffect(()=>{
   if(!draw)return
   draw(frame)
   if(!ready.current){
     ready.current=true
     continueRender(handle)
   }
 },[frame,draw,handle])
 return <canvas style={{display:'block',width,height}} width={width} height={height} ref={ref}/>
}
const Film=()=> <>
 <Composition id="Nevou-Desktop" component={Nevou} width={1920} height={1080} fps={24} durationInFrames={288}/>
 <Composition id="Nevou-Mobile" component={Nevou} width={1080} height={1350} fps={24} durationInFrames={288}/>
</>
registerRoot(Film)
