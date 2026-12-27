# モモンガ: 骨格から体の形を作り、毛を1本ずつ生やして Cycles で描く。体の座標 x:頭のほう y:背中 z:横
import bpy,numpy as np,math,sys,json,time
from skimage.measure import marching_cubes
rad=math.radians;A=np.array;nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def rot(ax,a):
  c,s=math.cos(a),math.sin(a);return A({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax],float)
def cone(P,a,b,ra,rb,fl=None):
  a,b=A(a,float),A(b,float);d=b-a;q=P-a;t=np.clip(q@d/max(d@d,1e-9),0,1);v=q-t[...,None]*d
  if fl is not None:n,k=fl;n=A(n,float)/np.linalg.norm(n);v=v+(v@n)[...,None]*n*(1/k-1)
  return np.linalg.norm(v,axis=-1)-(ra+(rb-ra)*t)
def ell(P,c,r,R=np.eye(3)):
  q=(P-A(c))@R;r=A(r,float);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def field(S,P):
  d=None
  for f,k in S:
    e=f(P);d=e if d is None else smin(d,e,k)
  return d
def mc(S,lo,hi,h):
  g=[np.arange(a,b,h) for a,b in zip(lo,hi)];P=np.stack(np.meshgrid(*g,indexing='ij'),-1);v,f,_,_=marching_cubes(field(S,P),0,spacing=(h,)*3);v=v+A(lo);e=.004;n=np.stack([field(S,v+A(o)*e)-field(S,v-A(o)*e) for o in np.eye(3)],-1);n=nz(n)
  a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]
  if (np.cross(b-a,c-a)*n[f[:,0]]).sum()<0:f=f[:,::-1]
  return v,f,n
def pose(kind,s=0,bend=0,look=None):
  # 関節の位置。kind: fly / hang
  J={}
  if kind=='fly':
    J['hip']=A([-.5,.0,0]);J['mid']=A([-.06,.04,0]);J['ch']=A([.36,.02,0]);J['nk']=A([.55,.07,0]);J['hd']=A([.88,.13,0])
    for i,q in((1,'L'),(-1,'R')):
      J['sh'+q]=A([.44,-.03,.2*i]);J['el'+q]=A([.56,-.03,.62*i]);J['wr'+q]=A([.86,.03,.98*i]);J['fa'+q]=nz(A([.72,.12,.62*i]))
      J['th'+q]=A([-.5,-.03,.19*i]);J['kn'+q]=A([-.5,-.05,.58*i]);J['an'+q]=A([-.86,.02,.9*i]);J['ta'+q]=nz(A([-.75,.1,.6*i]))
    J['tail']=[A([-.75,.03,0]),A([-1.12,.08+.05*bend,.05*bend]),A([-1.52,.1+.16*bend,.1*bend]),A([-1.92,.07+.32*bend,.16*bend])]
  else:
    b=bend;J['ch']=A([.28,.0,0]);J['mid']=A([-.1,.05-.05*b,0]);J['hip']=A([-.48,.02-.2*b,0]);J['nk']=A([.46,-.04,0]);J['hd']=A([.66,-.24,0])
    for i,q in((1,'L'),(-1,'R')):
      J['sh'+q]=A([.36,.0,.23*i]);J['el'+q]=A([.84,.1,.4*i]);J['wr'+q]=A([1.34,.06,.1*i]);J['fa'+q]=nz(A([.95,-.05,-.3*i]))
      J['th'+q]=J['hip']+A([-.02,-.03,.18*i]);J['kn'+q]=J['hip']+A([-.12-.08*i*s,-.33-.06*b,.3*i]);J['an'+q]=J['hip']+A([-.52-.1*i*s,-.24-.24*b,.3*i]);J['ta'+q]=nz(A([-.8,-.5-.3*b,.12*i]))
    h=J['hip'];J['tail']=[h+A([-.22,.05,0]),h+A([-.6,.1-.14*b,.03]),h+A([-1.0,.08-.4*b,.06]),h+A([-1.38,-.02-.76*b,.08])]
  return J
def shapes(J,kind,HR):
  fl=(A([0,1,0]),.78) if kind=='fly' else None
  body=[(lambda P:cone(P,J['hip'],J['mid'],.365,.355,fl),0),(lambda P:cone(P,J['mid'],J['ch'],.345,.32,fl),.12),(lambda P:cone(P,J['ch'],J['nk'],.29,.26),.12)]
  for q in'LR':
    body+=[(lambda P,q=q:cone(P,J['sh'+q],J['el'+q],.135,.088),.12),(lambda P,q=q:cone(P,J['el'+q],J['wr'+q],.088,.058),.05),(lambda P,q=q:cone(P,J['th'+q],J['kn'+q],.19,.115),.14),(lambda P,q=q:cone(P,J['kn'+q],J['an'+q],.112,.06),.06)]
  feet=[]
  for q,z in(('L',1),('R',-1)):
    for w,f,sc in(('wr','fa',1),('an','ta',1.2)):
      a=J[w+q];d=J[f+q];side=nz(np.cross(d,A([0,1,0]) if kind=='fly' else A([0,0,1.])));c=a+d*.075*sc;feet.append((lambda P,a=a,c=c,sc=sc:cone(P,a-(c-a)*.2,c,.044*sc,.056*sc),.03))
      for k,o in enumerate((-1.5,-.5,.5,1.5) if w=='wr' else(-1.6,-.8,0,.8,1.6)):
        t=c+(d+side*o*.3*(1 if kind=='fly' else .55))*.125*sc
        feet.append((lambda P,c=c,t=t,o=o,side=side,sc=sc:cone(P,c+side*o*.026*sc,t,.021*sc,.013*sc),.012))
  h=J['hd'];L=lambda x,y,z:h+HR@A([x,y,z]);head=[(lambda P:ell(P,h,(.42,.395,.45),HR),0),(lambda P:ell(P,L(.27,-.14,0),(.21,.155,.2),HR),.13),(lambda P:ell(P,L(.08,-.16,.19),(.24,.2,.2),HR),.12),(lambda P:ell(P,L(.08,-.16,-.19),(.24,.2,.2),HR),.12),(lambda P:cone(P,J['nk'],h-HR@A([.1,.05,0]),.27,.26),.12)]
  ears=[]
  for z in(1,-1):
    R=HR@rot('x',rad(24*z))@rot('y',rad(-22*z))@rot('z',rad(-12));c=L(-.08,.375,.27*z);ears.append((lambda P,c=c,R=R:np.maximum(ell(P,c,(.055,.155,.115),R),-ell(P,c+R@A([.06,.02,0]),(.06,.12,.082),R)),.02))
  t=J['tail'];tail=[(lambda P,i=i:cone(P,t[i],t[i+1],[.09,.12,.12][i],[.12,.12,.05][i]),.06 if i else 0) for i in range(3)]
  return body,feet,head,ears,tail,L
rng=np.random.default_rng(3)
def scatter(v,f,n,N):
  a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]];ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2;i=rng.choice(len(f),N,p=ar/ar.sum());u=rng.random((N,2));m=u.sum(1)>1;u[m]=1-u[m];w=np.stack([1-u.sum(1),u[:,0],u[:,1]],1);t=f[i];return (v[t]*w[...,None]).sum(1),nz((n[t]*w[...,None]).sum(1)),ar.sum()
def noise3(p,fr,seed):
  o=np.zeros_like(p)
  for k in range(3):
    a=np.random.default_rng(seed+k).normal(size=(5,3))*fr;ph=np.random.default_rng(seed+9+k).random(5)*6.28;o[:,k]=np.sin(p@a.T+ph).mean(1)*1.6
  return o
def strands(p,n,flow,ln,lift,K=6,clump=.25,grav=None):
  d=nz(flow-(flow*n).sum(1,keepdims=True)*n);d=nz(d+noise3(p,6,1)*.35+noise3(p,17,4)*clump+rng.normal(size=p.shape)*.13);ln=(ln*(.72+.45*rng.random(len(p))))[:,None];li=lift if np.ndim(lift)==0 else lift[:,None];t=np.linspace(0,1,K)[None,:,None];q=p[:,None]-n[:,None]*.008+n[:,None]*(ln*li)[:,None]*(t*(1.55-.75*t))+d[:,None]*(ln*np.sqrt(np.maximum(0,1-li*li)))[:,None]*(.35*t+.65*t*t)
  if grav is not None:q=q+grav[None,None]*(ln[:,None])*t*t
  return q
