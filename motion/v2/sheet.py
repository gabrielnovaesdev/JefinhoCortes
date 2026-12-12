import sys
sys.path.insert(0,'work/lib')
import numpy as np, cv2 as cv
from pathlib import Path
def read(f,ns,w,cols,out):
 c=cv.VideoCapture(str(f)); fps=c.get(5);h=round(w*c.get(4)/c.get(3))
 ims=[]
 for i in range(max(ns)+1):
  if not c.grab(): break
  if i in ns:
   im=cv.resize(c.retrieve()[1],(w,h),interpolation=cv.INTER_AREA)
   cv.putText(im,f'{i/fps:.2f}',(5,h-6),0,.4,(180,210,240),1,cv.LINE_AA)
   ims.append(im)
 c.release()
 while len(ims)%cols:ims.append(ims[-1]*0)
 cv.imwrite('work/'+out+'.jpg',np.vstack([np.hstack(ims[j:j+cols]) for j in range(0,len(ims),cols)]),[1,94])

