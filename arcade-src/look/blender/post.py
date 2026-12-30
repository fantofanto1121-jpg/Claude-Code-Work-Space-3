import sys,json,os
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
O='/home/claude/look/b/o/';T='/home/claude/look/pub/t/'
out={}
for n in sys.argv[1:]:
    A=Image.open(O+n+'_a.png').convert('RGB');B=Image.open(O+n+'_b.png').convert('RGB');W,H=A.size;R=json.load(open(O+n+'.json'))
    a,b=[np.asarray(i.filter(ImageFilter.GaussianBlur(W/800))).astype(float) for i in(A,B)];d=np.abs(a-b).max(2);m=nd.binary_closing(d>13,iterations=max(1,W//400));L,k=nd.label(m);S=nd.sum(m,L,range(1,k+1));M={r:np.zeros(m.shape,bool) for r in R};lost=0
    for i,(sl,ar) in enumerate(zip(nd.find_objects(L),S),1):
        if ar<W*W/26000:continue
        ys,xs=np.nonzero(L[sl]==i);xs=(xs+sl[1].start)/W;ys=(ys+sl[0].start)/H;best=None
        for r,(x0,y0,x1,y1) in R.items():
            c=((xs>x0-.012)&(xs<x1+.012)&(ys>y0-.016)&(ys<y1+.016)).mean();q=(c if c<.55 else 1-(x1-x0)*(y1-y0)*.5,r)
            if c>.12 and(best is None or q>best):best=q
        if best:M[best[1]][sl]|=(L[sl]==i)
        else:lost+=ar
    J=[];print(n,'ひろえない',int(lost))
    for r in R:
        ar=M[r].sum()*(1280/W)**2
        if ar<500:print('   小さい',r,int(ar));continue
        z=nd.binary_dilation(M[r],iterations=W//150);ys,xs=np.nonzero(z);p=W//100;x0,x1,y0,y1=max(0,xs.min()-p),min(W,xs.max()+p),max(0,ys.min()-p),min(H,ys.max()+p)
        al=Image.fromarray((z*255).astype('uint8')).filter(ImageFilter.GaussianBlur(W/320));q=B.convert('RGBA');q.putalpha(al);q=q.crop((x0,y0,x1,y1));f=f'{n}_{len(J)}';os.makedirs(T,exist_ok=True);q.save(T+f+'.webp',quality=88,method=6)
        ys,xs=np.nonzero(M[r]);J.append(dict(n=r,x=round(x0/W,4),y=round(y0/H,4),w=round((x1-x0)/W,4),h=round((y1-y0)/H,4),c=[round((xs.min()+xs.max())/2/W,4),round((ys.min()+ys.max())/2/H,4),round(max(.028,(xs.max()-xs.min())/2/W),4),round(max(.037,(ys.max()-ys.min())/2/H),4)],a=int(ar)));print('   ',r,int(ar))
    A.save(T+n+'.webp',quality=88,method=6);out[n]=J
f='/home/claude/look/src/scn.json';old=json.load(open(f)) if os.path.exists(f) else {};old.update(out);json.dump(old,open(f,'w'),ensure_ascii=False)
