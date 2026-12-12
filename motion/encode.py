"""Empacotamento web em duas passagens, a partir de masters BT.709 sem perdas."""
from pathlib import Path
import os, subprocess as sp, sys, time
from datetime import datetime
import imageio_ffmpeg
ff=os.environ.get('FFMPEG') or imageio_ffmpeg.get_ffmpeg_exe()
def run(args):
    sp.run([ff,'-hide_banner','-nostdin','-loglevel','error','-y',*args],check=True)
def encode(key,ext):
    w,h=(1920,1080) if key=='desktop' else (1080,1350)
    master=Path('work/'+key+'.yuv')
    start=time.time()
    while not master.exists() or master.stat().st_size < w*h*432:
        if time.time()-start>600:raise RuntimeError('Master incompleto')
        time.sleep(2)
    assert master.stat().st_size==w*h*432
    base=['-f','rawvideo','-pixel_format','yuv420p','-video_size',f'{w}x{h}','-framerate','24','-i',str(master),'-an','-map_metadata','-1']
    col=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv']
    ident='hero-'+key+'.'+ext
    target='out/'+ident
    mp4=ext=='mp4'
    if mp4:
        run(base+['-vf','select=eq(n\\,0),scale=in_color_matrix=bt709:out_color_matrix=bt601:out_range=full','-frames:v','1','-q:v','2','-pix_fmt','yuvj420p','out/hero-poster-'+key+'.jpg'])
    limit=([4000000,3000000] if key=='desktop' else [2500000,2350000])[int(not mp4)]
    rate=round(limit*.965/1500)
    opts=(['-c:v','libx264','-preset','slow','-threads','8','-profile:v','high','-g','144','-bf','4','-pix_fmt','yuv420p'] if mp4 else
          ['-c:v','libvpx-vp9','-quality','good','-cpu-used','3','-row-mt','1','-tile-columns','2','-threads','10','-g','144','-auto-alt-ref','1','-lag-in-frames','25','-pix_fmt','yuv420p'])
    for tries in range(3):
        for p in (1,2):
            print(datetime.now().time(),ident,p,rate,flush=True)
            dest=['-f','null',os.devnull] if p==1 else (['-movflags','+faststart',target] if mp4 else [target])
            run(base+opts+col+['-b:v',str(rate)+'k','-pass',str(p),'-passlogfile','work/'+ident]+dest)
        size=Path(target).stat().st_size
        print(datetime.now().time(),target,size,flush=True)
        if size<=limit:break
        rate=int(.97*rate*limit/size)
    assert size<=limit
if __name__=='__main__':
    Path('out').mkdir(exist_ok=True)
    for key in ['desktop','mobile']:
        for ext in sys.argv[1:] or ['mp4','webm']:encode(key,ext)

