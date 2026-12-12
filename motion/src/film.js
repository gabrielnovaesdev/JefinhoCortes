import {hairVS,hairFS} from './hair.js'
import {snowVS,snowFS,grade} from './lens.js'
import {scene} from './scene.js'
const header=`#version 300 es
precision highp float;
precision highp int;
uniform float A,mobile,T,t;
vec3 hash3(float x){
 vec3 p=fract(x*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.xxy+p.yzz)*p.zyx);
}
float hash(vec2 v){
 vec3 p=fract(v.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
`
const vs=`out vec2 uv;
void main(){uv=vec2(gl_VertexID%2,gl_VertexID/2);gl_Position=vec4(uv*2.-1.,0.,1.);}`
export async function createFilm(canvas,url,raw=false){
 const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,alpha:false,antialias:false})
 if(!gl)throw Error('WebGL2 indisponível')
 const W=canvas.width,H=canvas.height,A=W/H
 function program(f,v=vs){
   const p=gl.createProgram()
   for(const [type,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
     const s=gl.createShader(type)
     gl.shaderSource(s,header+code);gl.compileShader(s)
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
     gl.attachShader(p,s)
   }
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   return p
 }
 const hair=program(hairFS,hairVS),stage=program(scene),dust=program(snowFS,snowVS),finish=program(grade,raw?vs:vs.replace('0.,1.);','0.,1.);uv.y=1.-uv.y;'))
 const bind=(f)=>gl.bindFramebuffer(gl.FRAMEBUFFER,f)
 function tex(im){
   const b=gl.createTexture()
   gl.bindTexture(gl.TEXTURE_2D,b)
   for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   if(im)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)
   else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   gl.generateMipmap(gl.TEXTURE_2D)
   return b
 }
 const images=await Promise.all(['fibra','platinado','real-reflexo-barba','real-nevou-perfil'].map(async name=>{
    const im=new Image();im.src=url(name+'.png');await im.decode();return tex(im)
 }))
 function target(){
   const fb=gl.createFramebuffer();bind(fb)
   const b=tex()
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,b,0)
   return [fb,b]
 }
 const [hairBuffer,locks]=target(),[comp,frame]=target(),ms=gl.createFramebuffer()
 bind(ms)
 for(const [attachment,fmt] of [[gl.COLOR_ATTACHMENT0,gl.RGBA8],[gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24]]){
   const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb)
   gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,fmt,W,H)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,rb)
 }
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('MSAA')
 function mips(b){gl.bindTexture(gl.TEXTURE_2D,b);gl.generateMipmap(gl.TEXTURE_2D)}
 return function draw(i){
  const t=(i%288)/24,T=t>10.7?t-12:t
  function use(p,inputs={}){
    gl.useProgram(p)
    for(const [k,v] of Object.entries({A,mobile:A<1?1:0,T,t}))gl.uniform1f(gl.getUniformLocation(p,k),v)
    Object.entries(inputs).forEach(([k,b],idx)=>{
     gl.activeTexture(gl.TEXTURE0+idx);gl.bindTexture(gl.TEXTURE_2D,b)
     gl.uniform1i(gl.getUniformLocation(p,k),idx)
    })
  }
  if(T<3.64||T>5.5&&T<8.66){
    bind(ms);use(hair);gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0,0,0,.78);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,642,1960)
    gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,hairBuffer)
    gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST)
    bind(null);mips(locks)
  }
  bind(comp);use(stage,{locks,fiber:images[0],photo:images[t<8.96?1:t<9.94?2:3]})
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  use(dust);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,t>10.65?4200:811)
  gl.disable(gl.BLEND);bind(null);mips(frame)
  use(finish,{frame});gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  if(gl.getError())throw Error('Falha de render WebGL no quadro '+i)
  if(raw){
    const out=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,out);return out
  }
 }
}
