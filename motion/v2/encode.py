"""Converte uma única vez por corte. Todas as versões derivam dos MOV."""
from nevou import ff, out, col, sp, sys, os, Path
import time
def run(*args):
 sp.run([ff,'-nostdin','-y','-loglevel','error',*map(str,args)],check=True)
def encode(key,formats):
 desk=key=='desktop'
 w,h=(1920,1080) if desk else (1080,1350)
 mov=out/('hero-master-desktop-4k.mov' if desk else 'hero-master-mobile.mov')
 raw=Path('work/'+key+'.yuv')
 if not raw.exists() or raw.stat().st_size!=w*h*432 or raw.stat().st_mtime<mov.stat().st_mtime:
  run('-i',mov,'-vf',f'scale={w}:{h}:flags=lanczos+accurate_rnd:in_color_matrix=bt709:out_color_matrix=bt709','-an','-pix_fmt','yuv420p','-f','rawvideo',raw)
 assert raw.stat().st_size==w*h*432
 base=['-f','rawvideo','-pixel_format','yuv420p','-video_size',f'{w}x{h}','-framerate','24','-i',raw,'-an','-map_metadata','-1']
 run(*base,'-vf','scale=in_color_matrix=bt709:out_color_matrix=bt601:out_range=full','-frames:v','1','-q:v','2','-pix_fmt','yuvj420p','-huffman','optimal',out/f'hero-poster-{key}.jpg')
 for ext in formats or ('mp4','webm'):
  mp=ext=='mp4'
  budget=(4000000 if mp else 3000000) if desk else 2500000
  dest=out/f'hero-{key}.{ext}'
  options=['-c:v','libx264','-preset','slow','-threads','10','-profile:v','high','-bf','4','-x264-params','aq-mode=3:aq-strength=0.77:deblock=-1,-1'] if mp else ['-c:v','libvpx-vp9','-quality','good','-cpu-used','3','-row-mt','1','-tile-columns','2','-threads','11','-auto-alt-ref','1','-lag-in-frames','25']
  rate=round(budget*.970/1500)
  for trial in range(4):
   for p in [1,2]:
    print(time.strftime('%H:%M:%S'),dest,p,rate,flush=True)
    tail=['-f','null',os.devnull] if p==1 else (['-movflags','+faststart',dest] if mp else [dest])
    run(*base,*options,'-g','144','-pix_fmt','yuv420p',*col,'-b:v',str(rate)+'k','-pass',p,'-passlogfile','work/'+dest.name,*tail)
   size=dest.stat().st_size
   print(dest,size,flush=True)
   if size<=budget:break
   rate=round(rate*budget*.966/size)
  assert size<=budget
if __name__=='__main__':encode(sys.argv[1],sys.argv[2:])
