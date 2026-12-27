# モモンガとフクロウの形を、なめらかにつながる楕円体から作る。x:前 y:上 z:横
import numpy as np,json,struct
from skimage.measure import marching_cubes
def ell(P,c,r,rot=0,ax='z'):
  q=P-np.array(c);a=np.radians(rot);C,S=np.cos(a),np.sin(a);x,y,z=q[...,0],q[...,1],q[...,2]
  if ax=='z':q=np.stack([C*x+S*y,-S*x+C*y,z],-1)
  elif ax=='y':q=np.stack([C*x-S*z,y,S*x+C*z],-1)
  else:q=np.stack([x,C*y+S*z,-S*y+C*z],-1)
  r=np.array(r);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def smin(a,b,k):
  h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def build(parts,box,step):
  g=[np.arange(a,b,step) for a,b in box];P=np.stack(np.meshgrid(*g,indexing='ij'),-1);d=None
  for f,k in parts:
    e=f(P);d=e if d is None else smin(d,e,k)
  v,f,n,_=marching_cubes(d,0,spacing=(step,)*3);v+=np.array([b[0] for b in box]);return v,f[:,::-1],n
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
E=lambda *a,**k:(lambda P:ell(P,*a,**k))
S={}
def put(n,v,f,nr,c):
  # 面の向きを外側へそろえる
  a=v[f[:,0]];b=v[f[:,1]];d=v[f[:,2]];fn=np.cross(b-a,d-a);
  if (fn*nr[f[:,0]]).sum()<0:nr=-nr
  if np.einsum('ij,ij->',a,np.cross(b,d))<0:f=f[:,::-1]
  cen=v.mean(0)
  if ((v-cen)*nr).sum()<0:nr=-nr
  S[n]=(v.astype('f4'),nr.astype('f4'),np.clip(c,0,1).astype('f4'),f.astype('u4'));print(n,len(v),len(f))
# 色: R=腹の白さ G=濃い毛 B=桃色
v,f,n=build([(E((0,0,0),(.62,.36,.37)),0),(E((-.42,-.03,0),(.4,.37,.4)),.2),(E((.45,.05,0),(.3,.28,.29)),.2)],[(-1.1,1),(-.6,.6),(-.6,.6)],.045)
be=sm(.02,-.14,v[:,1]+.02*np.sin(v[:,0]*18));put('body',v,f,n,np.stack([be,.55*sm(.1,.34,v[:,1])*(1-be),0*be],1))
v,f,n=build([(E((0,0,0),(.43,.4,.44)),0),(E((.26,-.12,0),(.26,.2,.27)),.16),(E((.1,-.14,.22),(.24,.2,.18)),.14),(E((.1,-.14,-.22),(.24,.2,.18)),.14),(E((-.08,.38,.25),(.07,.17,.12),-18),.07),(E((-.08,.38,-.25),(.07,.17,.12),-18),.07)],[(-.6,.7),(-.55,.75),(-.6,.6)],.036)
x,y,z=v.T;be=sm(-.02,-.16,y-.25*(x-.1))*sm(-.3,0,x);az=np.abs(z);er=np.exp(-(((x-.27)/.17)**2+((y-.07)/.17)**2+((az-.27)/.15)**2)**1.4);ear=sm(.34,.44,y);inn=ear*sm(-.09,-.02,x);put('head',v,f,n,np.stack([be*(1-er),np.maximum(er*.95,.35*sm(.12,.4,y)*(1-ear))+ear*.35,inn],1))
v,f,n=build([(E((-.5,0,0),(.62,.12,.24)),0),(E((-.95,0,0),(.45,.12,.27)),.15),(E((-.15,0,0),(.28,.12,.13)),.12)],[(-1.55,.25),(-.3,.3),(-.45,.45)],.042)
be=.55*sm(.02,-.08,v[:,1]);put('tail',v,f,n,np.stack([be,.7*sm(-1.0,-1.35,v[:,0])+.25*sm(0,.1,v[:,1]),0*be],1))
v,f,n=build([(E((.22,0,0),(.3,.1,.1)),0),(E((.5,-.01,0),(.13,.085,.1)),.07),(E((.6,0,.05),(.08,.035,.03)),.03),(E((.62,0,0),(.08,.035,.03)),.03),(E((.6,0,-.05),(.08,.035,.03)),.03)],[(-.2,.8),(-.2,.2),(-.2,.25)],.026)
h=sm(.36,.48,v[:,0]);be=.5*sm(.02,-.06,v[:,1])*(1-h);put('limb',v,f,n,np.stack([be,.3*(1-h),h],1))
# どんぐり
v,f,n=build([(E((0,-.08,0),(.25,.36,.25)),0),(E((0,-.4,0),(.05,.1,.05)),.05)],[(-.4,.4),(-.6,.4),(-.4,.4)],.035);put('nut',v,f,n,np.stack([0*v[:,0]]*3,1))
v,f,n=build([(lambda P:np.maximum(ell(P,(0,.12,0),(.31,.24,.31)),-(P[...,1]-.08)),0),(E((0,.42,0),(.04,.13,.04)),.04)],[(-.45,.45),(-.1,.7),(-.45,.45)],.035);put('cap',v,f,n,np.stack([0*v[:,0]]*3,1))
# フクロウ
v,f,n=build([(E((0,0,0),(.62,.5,.5),-14),0),(E((.52,.22,0),(.42,.4,.44)),.14),(E((.55,.6,.27),(.07,.17,.08),20),.06),(E((.55,.6,-.27),(.07,.17,.08),20),.06),(E((-.75,-.12,0),(.42,.09,.3),10),.15)],[(-1.4,1.15),(-.8,1),(-.75,.75)],.055)
x,y,z=v.T;fa=sm(.55,.75,x)*sm(-.1,.05,y)*sm(.58,.5,y);be=sm(0,-.25,y-.2*x);bar=.5+.5*np.sin(x*22+3*np.cos(z*9));put('owl',v,f,n,np.stack([np.maximum(fa*.95,be*(.55+.3*bar)),.8*bar*(1-be)*(1-fa),0*be],1))
import sys;sys.path.insert(0,'.')
buf=b'';meta={}
for k,(v,n,c,f) in S.items():
  # 16bitに詰める
  lo=v.min(0);hi=v.max(0);q=np.round((v-lo)/(hi-lo)*65535).astype('<u2');nq=np.round(n/np.linalg.norm(n,axis=1,keepdims=True)*127).astype('i1');cq=np.round(c*255).astype('u1');ix=f.reshape(-1).astype('<u2');assert len(v)<65536
  def add(a):
    global buf
    while len(buf)%4:buf+=b'\0'
    o=len(buf);buf+=a.tobytes();return o
  meta[k]=dict(lo=lo.tolist(),s=(hi-lo).tolist(),v=len(v),i=len(ix),p=add(q),n=add(nq),c=add(cq),x=add(ix))
open('/home/claude/momo/site/tex/shape.bin','wb').write(buf);json.dump(meta,open('/home/claude/momo/src/shape.json','w'));print(len(buf))
