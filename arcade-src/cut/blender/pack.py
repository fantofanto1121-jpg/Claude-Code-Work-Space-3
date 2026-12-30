from PIL import Image,ImageEnhance as E
import os
O='/home/claude/cut/b/o/';T='/home/claude/cut/pub/t/';os.makedirs(T,exist_ok=True)
def g(i,b=1,c=1):
    a=i.getchannel('A');q=E.Color(E.Brightness(i.convert('RGB')).enhance(b)).enhance(c);q.putalpha(a);return q
for f in sorted(os.listdir(O)):
    n=f[:-4];i=Image.open(O+f)
    if n=='bg0':
        import numpy as np;from PIL import ImageFilter as F;r=i.convert('RGB');l=np.asarray(r.convert('L').filter(F.GaussianBlur(28)),float);k=np.minimum(1,30/np.maximum(l,1));i=Image.fromarray(np.clip(np.asarray(r,float)*k[...,None],0,255).astype('uint8'))
    if n[:2]=='bg':i=g(i.convert('RGBA'),{'bg0':2.1,'bg1':1.15,'bg3':1.25}.get(n,1)).convert('RGB');i.save(T+n+'.webp',quality=84,method=6)
    elif n[2:] in('_a','_b','_c'):g(i.convert('RGBA'),1.12 if n[-1]=='b' else 1.04,1.16 if n[-1]=='b' else 1.06).save(T+n+'.webp',quality=90,method=6)
    elif n in('vase','shard'):i.convert('RGBA').save(T+n+'.webp',quality=90,method=6)
