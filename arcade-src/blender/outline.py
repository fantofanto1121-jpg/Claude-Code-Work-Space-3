# 題字の外側に縁と影を付ける
import sys
from PIL import Image,ImageFilter,ImageChops
import numpy as np
def outline(src,dst,col,w=16,sh=10,shc=(20,20,30,110),maxw=1000):
    i=Image.open(src).convert('RGBA');i=i.crop(i.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox());p=w*2+sh
    c=Image.new('RGBA',(i.width+2*p,i.height+2*p));c.paste(i,(p,p),i);a=c.getchannel('A')
    from scipy.ndimage import distance_transform_edt as dt
    d=dt(np.array(a)<128);o=Image.fromarray((np.clip(w+.5-d,0,1)*255).astype('uint8'))
    r=Image.new('RGBA',c.size);s=Image.new('RGBA',c.size,shc);sm=ImageChops.offset(o,0,sh).filter(ImageFilter.GaussianBlur(4));r=Image.composite(s,r,sm.point(lambda v:v));r.putalpha(sm.point(lambda v:v*shc[3]//255))
    l=Image.new('RGBA',c.size,col);l.putalpha(o);r.alpha_composite(l);r.alpha_composite(c);r=r.crop(r.getbbox())
    if r.width>maxw:r=r.resize((maxw,r.height*maxw//r.width),Image.LANCZOS)
    r.save(dst)
if __name__=='__main__':outline(sys.argv[1],sys.argv[2],sys.argv[3])
