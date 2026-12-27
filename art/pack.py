# 描き出したモモンガのコマを1枚にまとめる
import json,numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
H='/home/claude/momo/hair/';M=json.load(open(H+'meta.json'));W=2048;P=6;F=[]
for k in range(len(M)):
  a=np.array(Image.open(f'{H}c{k}.png').convert('RGBA'));m=np.array(Image.open(f'{H}m{k}.png').convert('RGBA'));al=a[...,3];ys,xs=np.where(al>6);x0,x1,y0,y1=max(0,xs.min()-P),min(512,xs.max()+P+1),max(0,ys.min()-P),min(512,ys.max()+P+1)
  def fill(q,t):i=edt(t,return_distances=False,return_indices=True);return q[i[0],i[1]]
  c=fill(a[...,:3],al<140);g=fill(m[...,:3],m[...,3]<140);F.append((k,x0,y0,c[y0:y1,x0:x1],al[y0:y1,x0:x1],g[y0:y1,x0:x1]))
x=y=h=0;pos={}
for f in sorted(F,key=lambda f:-f[3].shape[0]):
  hh,ww=f[3].shape[:2]
  if x+ww>W:x=0;y+=h;h=0
  pos[f[0]]=(x,y);x+=ww;h=max(h,hh)
T=(y+h+3)//4*4;C=np.zeros((T,W,4),'u1');G=np.zeros((T,W,3),'u1');J=[]
for k,x0,y0,c,al,g in F:
  px,py=pos[k];hh,ww=al.shape;C[py:py+hh,px:px+ww,:3]=c;C[py:py+hh,px:px+ww,3]=al;G[py:py+hh,px:px+ww]=g
  u=4.6/512;m=M[str(k)];J.append(dict(t='fpq'.index(m['t']),a=round(m['a'],1),h=[round(v,3) for v in m['h'][:2]],b=[round((x0-256)*u,4),round((256-y0)*u,4),round(ww*u,4),round(hh*u,4)],r=[px/W,py/T,ww/W,hh/T]))
Image.fromarray(C).save('/home/claude/momo/site/tex/momo.webp',quality=88,alpha_quality=92,method=6,exact=True)
Image.fromarray(G).resize((W//2,T//2),3).save('/home/claude/momo/site/tex/momo-m.webp',quality=80,method=6)
json.dump(J,open('/home/claude/momo/src/momo.json','w'),separators=(',',':'));print(W,T,len(J))
