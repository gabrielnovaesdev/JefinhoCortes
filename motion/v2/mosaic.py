from sheet import *
def capture(key):
 rows=[]
 for w in (1440,1024,961,960,390,360):
  row=[]
  for n in (0,60,171,241,287):
   im=cv.imread(f'work/{key}-hero{w}-{n}.jpg')
   h=round(im.shape[0]*285/im.shape[1]) if w>390 else 290
   im=cv.resize(im,(round(h*im.shape[1]/im.shape[0]),h),interpolation=cv.INTER_AREA)
   left=(290-im.shape[1])//2
   im=cv.copyMakeBorder(im,3,3,left,290-left-im.shape[1],cv.BORDER_CONSTANT,value=(18,16,15))
   row.append(im)
  rows.append(np.hstack(row))
 cv.imwrite('work/'+key+'-site.jpg',np.vstack(rows),[1,96])
if __name__=='__main__':capture(sys.argv[1])
