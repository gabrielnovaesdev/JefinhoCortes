from sheet import *
import json,subprocess as sp,shutil
out=Path('../out/v2')
probe=shutil.which('ffprobe') or 'work/node_modules/@ffprobe-installer/win32-x64/ffprobe.exe'
def check(f):
 key='mobile' if 'mobile' in f.name else 'desktop'
 mp=f.suffix=='.mp4'
 master=f.suffix=='.mov'
 w,h=(1080,1350) if key=='mobile' else (1920,1080)
 if master:w*=2;h*=2
 data={'file':f.name,'bytes':f.stat().st_size,'width':w,'height':h}
 if f.suffix=='.jpg':
  assert cv.imread(str(f)).shape[:2]==(h,w)
  return data
 m=json.loads(sp.check_output([probe,'-v','error','-show_streams','-show_format','-of','json',str(f)]))
 s,=m['streams']
 assert s['codec_type']=='video'
 assert (s['width'],s['height'])==(w,h)
 assert s['avg_frame_rate']=='24/1' and s['r_frame_rate']=='24/1'
 assert abs(float(m['format']['duration'])-12)<.001
 assert s['color_space']==s['color_primaries']==s['color_transfer']=='bt709'
 data.update(duration=m['format']['duration'],fps=s['avg_frame_rate'],codec=s['codec_name'],profile=s['profile'],pixel_format=s['pix_fmt'],audio=False,color_space=s['color_space'])
 if master:
  assert s['codec_name']=='prores' and s['profile']=='HQ' and s['pix_fmt']=='yuv422p10le'
 else:
  assert s['codec_name']==('h264' if mp else 'vp9') and s['pix_fmt']=='yuv420p'
  assert data['bytes']<=(2500000 if key=='mobile' else (4000000 if mp else 3000000))
  if mp:
   content=f.read_bytes()
   assert 0<content.find(b'moov')<content.find(b'mdat')
   data.update(faststart=True)
 cap=cv.VideoCapture(str(f))
 frames=[]; strips=[]; mid=[]; deltas=[]
 a,b=(146,183) if key=='mobile' else (272,153)
 while True:
  ok,img=cap.read()
  if not ok:break
  i=len(frames)
  x=cv.resize(img,(a,b),interpolation=cv.INTER_AREA)
  if i<4 or i>=284:strips.append(x)
  if i in (0,56,145,166,170,171,172,175,183,194,228,244):mid.append(x)
  if master and i in (57,171,183,242):
   u=int((.35 if key=='mobile' else .48)*w);v=int((.55 if key=='mobile' else .58)*h)
   cv.imwrite(f'work/native-{key}-{i}.jpg',img[v-270:v+270,u-470:u+470],[1,97])
  frames.append(cv.cvtColor(x,cv.COLOR_BGR2GRAY))
 cap.release()
 assert len(frames)==288
 for i in range(288):
  deltas.append(round(float(cv.absdiff(frames[i],frames[i-1]).mean()),3))
 assert min(deltas)>0
 data.update(frames=len(frames),delta_join=deltas[0],delta_adjacent=deltas[-3:]+deltas[1:4],peak=max(deltas),peak_frame=int(np.argmax(deltas)))
 cv.imwrite('work/join-'+f.name+'.jpg',np.vstack([np.hstack(strips[4:]),np.hstack(strips[:4])]),[1,97])
 cv.imwrite('work/inspect-'+f.name+'.jpg',np.vstack([np.hstack(mid[i:i+4]) for i in (0,4,8)]),[1,96])
 return data
if __name__=='__main__':
 for f in sorted(out.glob('hero-*')):
  if len(sys.argv)>1 and f.suffix[1:] not in sys.argv[1:]:continue
  obj=check(f)
  print(obj,flush=True)
  Path('work/'+f.name+'.json').write_text(json.dumps(obj,indent=2))

