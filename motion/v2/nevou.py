"""Nevou | Cena procedural, unidades em alturas de enquadramento."""
import sys, os, time, math, subprocess as sp
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
sys.path.insert(0,'work/lib')
from PIL import Image
import moderngl as gl, imageio_ffmpeg
out=Path('../out/v2')
out.mkdir(exist_ok=True,parents=True)
Path('work').mkdir(exist_ok=True)
ff=imageio_ffmpeg.get_ffmpeg_exe()
col=['-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv']
def ramp(a,b,t):
 v=min(1,max(0,(t-a)/(b-a)))
 return v*v*(3-2*v)
def camera(t,m):
 # Deslocamento do ponto de interesse e distância focal
 i=ramp(-1.7,4.5,t)
 j=ramp(3.46,5.97,t)
 k=ramp(8.16,9.99,t)
 f=j-k
 H=math.exp((1-f)*math.log((1.055-.74*i+.757*k-.33*ramp(10.15,12,t))*(1+.21*m))+f*math.log((.022-.004*ramp(5.45,7.95,t))*(1+.18*m)))
 x=(.10-.40*i+.10*k-.182*m-.4*ramp(9.5,12.2,t))*(1-.55*m)
 y=.216-.115*i+.116*k-.054*m+.06*ramp(10.,12.,t)
 return dict(t=t,H=H,shift=(x*(1-f)+f*(.10-.139*ramp(4.9,8.7,t)-.067*m),y*(1-f)+f*(-.146-.069*ramp(5.,6.79,t)+.082*m)),
  yaw=.24*math.sin(t*.74-.7),roll=-.17+.11*math.sin(t*1.52)+.436*f+.125*m,mobile=float(m))
vs='''#version 430
void main(){gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);}'''
def src(f):return Path(f).read_text(encoding='utf8').lstrip('\ufeff')
class Scene:
 def __init__(self,w,h):
  self.w=w; self.h=h;self.m=w<h
  ctx=self.ctx=gl.create_standalone_context(require=430)
  common=src('scene.glsl')
  vert='\n'.join(l for l in common.splitlines() if 'gl_FragCoord' not in l)
  def obj(f,v=None):
   program=ctx.program(vertex_shader=vert+'\n'+src(v) if v else vs,fragment_shader=common+'\n'+src(f))
   return ctx.vertex_array(program,[])
  self.curl=obj('curl.frag','curl.vert')
  self.ice=obj("ice.frag","ice.vert")
  self.stage=obj('stage.frag')
  self.lens=obj('lens.frag')
  self.final=ctx.vertex_array(ctx.program(vertex_shader=vs,fragment_shader='''#version 430
  uniform sampler2D result;
  out vec4 col;
  void main(){
   float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
   col=texelFetch(result,ivec2(gl_FragCoord.xy),0)+vec4(vec3(d/280.),0.);
  }'''),[])
  def fb(w,h,d=False,fmt='f2'):
   tex=ctx.texture((w,h),4,dtype=fmt)
   tex.repeat_x=tex.repeat_y=False
   return ctx.framebuffer(tex,ctx.depth_renderbuffer((w,h)) if d else None)
  self.buff=[fb(w//2,h//2,True),fb(w,h,True),fb(w,h,True),fb(w,h),fb(w,h),fb(w,h,False,'f1')]
  for i,k in enumerate(['back','bundle','tips']): self.stage.program[k]=i
  self.lens.program['stage']=3
  self.final.program['result']=4
 def render(self,n,samples=1):
  w,h=self.w,self.h
  ctx=self.ctx
  self.buff[4].clear()
  for s in range(samples):
   frac=(s+.5)/samples-.5
   t=(n+.39*frac)/24.
   jt=(frac,((s*3%samples)+.5)/samples-.5)
   for side in range(2 if t>=10.51 else 1):
    p=camera(t-12*side,self.m)
    self.expose(jt,p,samples,t,side)
  ctx.enable_only(0)
  self.buff[4].color_attachments[0].use(4)
  self.buff[5].use();self.final.render(vertices=3)
  return self.buff[5].read(components=3,alignment=1)
 def expose(self,jt,p,samples,now,side):
   ctx=self.ctx
   def draw(o,b,mode=gl.TRIANGLES,count=3,num=1,**kw):
    b.use()
    for k,val in dict(p,res=b.size,jitter=jt,**kw).items():
     if k in o.program:o.program[k].value=val
    o.render(mode,vertices=count,instances=num)
   ctx.enable_only(gl.DEPTH_TEST)
   for i,(layers,first,count,steps) in enumerate([([1,2,3],7,174,380),([0],0,535,960),([0],0,6,960)]):
    b=self.buff[i]; b.clear()
    for l in layers:
     draw(self.curl,b,gl.TRIANGLE_STRIP,(steps+1)*2,count,steps=steps,first=first,layer=l)
    tx=b.color_attachments[0]
    if i!=2:tx.build_mipmaps(max_level=6)
    tx.use(i)
   ctx.enable_only(0)
   draw(self.stage,self.buff[3])
   ctx.enable_only(gl.BLEND)
   ctx.blend_func=gl.ONE,gl.ONE_MINUS_SRC_ALPHA
   draw(self.ice,self.buff[3],gl.TRIANGLE_STRIP,4,161,layer=0)
   tx=self.buff[3].color_attachments[0];tx.build_mipmaps(max_level=6);tx.use(3)
   ctx.enable_only(gl.BLEND)
   ctx.blend_func=gl.ONE,gl.ONE
   draw(self.lens,self.buff[4],layer=0,weight=1/samples,now=now,side=side)
def make(mode,key,frames=None,samples=1):
 m=key=='mobile'
 master=mode=='master'
 w,h=((2160,2700) if m else (3840,2160)) if master else ((560,700) if m else (1024,576))
 scene=Scene(w,h)
 start=time.perf_counter()
 if frames is None:
  file=out/('hero-master-mobile.mov' if m else 'hero-master-desktop-4k.mov') if master else Path(f'work/{mode}-{key}.mp4')
  opts=['-c:v','prores_ks','-profile:v','3','-pix_fmt','yuv422p10le','-threads','10','-vendor','apl0'] if master else ['-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','faststart']
  proc=sp.Popen([ff,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','24','-i','-','-vf','vflip,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int','-an',*opts,*col,str(file)],stdin=sp.PIPE)
  frames=range(141,207) if mode=='proof' else range(288)
 else:proc=None
 for j,n in enumerate(frames):
  data=scene.render(n,samples)
  if proc:proc.stdin.write(data)
  else:Image.frombytes('RGB',(w,h),data).transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(f'work/{key}{n}.jpg',quality=96)
  if j%24==0 or not proc:print(mode,key,n,round(time.perf_counter()-start,2),flush=True)
 if proc:
  proc.stdin.close();assert proc.wait()==0
if __name__=='__main__':
 mode,key=sys.argv[1:3]
 make(mode,key,[int(a) for a in sys.argv[3:]] or None,int(os.environ.get('SAMPLES','1')))




