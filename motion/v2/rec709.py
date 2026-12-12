"""Grava sinalização Rec.709 no contêiner e no fluxo, sem recodificar."""
from nevou import out,Path,ff,col,sp,sys
def tag(f):
 tmp=Path('work')/('tag-'+f.name)
 if f.suffix=='.mov':
  opts=['-bsf:v','prores_metadata=color_primaries=bt709:color_trc=bt709:colorspace=bt709','-movflags','+write_colr']
 elif f.suffix=='.mp4':
  opts=['-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1','-movflags','+write_colr+faststart']
 else:
  opts=['-bsf:v',r'vp9_metadata=color_space=bt709:color_range=tv,setts=duration=if(eq(N\,287)\,42\,DURATION)']
 sp.run([ff,'-loglevel','error','-y','-i',str(f),'-an','-c:v','copy',*opts,*col,str(tmp)],check=True)
 if f.suffix=='.mov':
  with tmp.open('rb') as stream:
   stream.seek(-24000,2)
   assert b'colrnclc\0\1\0\1\0\1' in stream.read()
 tmp.replace(f)
if __name__=='__main__':
 for pattern in sys.argv[1:] or ('*.mov','*.webm','*.mp4'):
  for f in out.glob(pattern):tag(f)

