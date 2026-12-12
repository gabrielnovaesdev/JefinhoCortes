"""Execute na pasta v2 com py render.py [proof|proxy|master|web|all]."""
from nevou import make,sys,out
from rec709 import tag
from encode import encode
import subprocess
def produce(stage):
 for cut in ('desktop','mobile'):
  if stage in ('all','proof','proxy','master'):
   if stage=='all':
    for part in ('proof','proxy'):
     subprocess.run([sys.executable,'render.py',part,cut],check=True)
   make('master' if stage=='all' else stage,cut,None,11 if stage in ('all','master') else 5)
   if stage in ('master','all'):
    tag(next(out.glob(f'hero-master-{cut}*.mov')))
  if stage in ('all','web'):
   encode(cut,[])
   for ext in ['mp4','webm']:tag(out/f'hero-{cut}.{ext}')
if __name__=='__main__':
 stage=sys.argv[1] if len(sys.argv)>1 else 'all'
 if len(sys.argv)>2:make(stage,sys.argv[2],None,5)
 else:
  if stage not in ('all','proof','proxy','master','web'):raise ValueError(stage)
  produce(stage)
