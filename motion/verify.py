"""Valida os arquivos de entrega e mede a costura no sinal decodificado."""
from pathlib import Path
import numpy as np,cv2 as cv
import subprocess as sp,json,sys
from PIL import Image
probe='node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe'
def check(f):
    mobile='mobile' in f.name
    w,h=(1080,1350) if mobile else (1920,1080)
    if f.suffix=='.jpg':
        assert Image.open(f).size==(w,h)
        print(f.name, f.stat().st_size, (w,h))
        return
    raw=json.loads(sp.check_output([probe,'-v','error','-of','json','-show_streams','-show_format',str(f)]))
    [s]=raw['streams']
    mp=f.suffix=='.mp4'
    assert (w,h)==(s['width'],s['height'])
    assert s['codec_name']==('h264' if mp else 'vp9')
    assert s['pix_fmt']=='yuv420p'
    assert s['avg_frame_rate']=='24/1' and abs(float(raw['format']['duration'])-12)<.005
    data=f.read_bytes()
    assert len(data)<=((2500000 if mobile else 4000000) if mp else 3000000)
    if mp:assert 0<data.find(b'moov')<data.find(b'mdat')
    print(f.name,len(data),w,h,s['codec_name'],s['avg_frame_rate'],s.get('color_space'),raw['format']['duration'],'s')
    cap=cv.VideoCapture(str(f))
    n=0;d=[];a=[]
    while True:
        ok,img=cap.read()
        if not ok:break
        x=cv.cvtColor(cv.resize(img,(w//4,h//4),interpolation=cv.INTER_AREA),cv.COLOR_BGR2GRAY)
        if not n:
            first=x
            poster=cv.imread('out/hero-poster-'+('mobile' if mobile else 'desktop')+'.jpg')
            print('poster MAE',cv.absdiff(img,poster).mean().round(3))
        else:d.append(float(cv.absdiff(prev,x).mean()))
        if n<5 or n>=283:a.append(img)
        prev=x;n+=1
    cap.release()
    assert n==288
    seam=cv.absdiff(prev,first)
    print(n,'frames | mean luma deltas',np.round(d[-4:]+[seam.mean()]+d[:4],3),'| seam p99',np.percentile(seam,99),'| strongest changes',np.argsort(d)[-6:]+1)
    u,v=(208,260) if mobile else (320,180)
    imgs=[cv.resize(pic,(u,v),interpolation=cv.INTER_AREA) for pic in a]
    cv.imwrite('work/'+f.name+'-join.jpg',np.vstack([np.hstack(imgs[5:]),np.hstack(imgs[:5])]))
if __name__=='__main__':
    for f in sorted(Path('out').glob('hero-*')):
        if len(sys.argv)==1 or f.suffix[1:] in sys.argv:check(f)
