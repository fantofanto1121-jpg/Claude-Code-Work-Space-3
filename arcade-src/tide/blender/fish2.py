# 魚の絵。体の丸み、うろこ、ひれの筋を1枚ずつ計算で描く。頭が右
import numpy as np,cv2,sys,math
from scipy.interpolate import PchipInterpolator as PC
from PIL import Image
O='/home/claude/tide/b/o2/';import os;os.makedirs(O,exist_ok=True)
SS=2;W0=1100
def lin(h):h=h.lstrip('#');return np.array([(int(h[i:i+2],16)/255)**2.2 for i in(0,2,4)])
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t):t=np.asarray(t)[...,None] if np.ndim(t) else t;return a*(1-t)+b*t
def noise(h,w,cell,seed,oc=4,ay=1.):
    r=np.random.RandomState(seed);o=np.zeros((h,w),np.float32);a=1;s=0
    for k in range(oc):
        c=max(2,cell/2**k);n=r.rand(int(h/c/ay)+4,int(w/c)+4).astype(np.float32);o+=a*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC);s+=a;a*=.5
    o/=s;return (o-o.mean())/(o.std()+1e-6)
class Cv:
    def __init__(s,w,h):s.w,s.h=w*SS,h*SS;s.c=np.zeros((s.h,s.w,3),np.float32);s.a=np.zeros((s.h,s.w),np.float32)
    def over(s,c,a):
        a=np.clip(a,0,1).astype(np.float32);A=a+s.a*(1-a);s.c=np.where(A[...,None]>1e-5,(c*a[...,None]+s.c*(s.a*(1-a))[...,None])/np.maximum(A,1e-5)[...,None],0);s.a=A
def warp(P,Q,w,h,rays,spiny=0,cur=0.,tw=720,uh=260):
    """ひれの(t,u)座標を画面に張る。P:根元 Q:先 (px)"""
    n=len(P);m=10;tm=np.full((h,w),-1,np.float32);um=np.zeros((h,w),np.float32)
    gx=[];nt=(n-1)*6
    def at(L,t):
        q=t*(n-1);i=min(int(q),n-2);f=q-i;return L[i]*(1-f)+L[i+1]*f
    G=np.zeros((nt+1,m+1,2))
    for i in range(nt+1):
        t=i/nt;p=at(P,t);q=at(Q,t);d=q-p;nn=np.array([-d[1],d[0]])
        for j in range(m+1):u=j/m;G[i,j]=p+d*u+nn*cur*math.sin(u*math.pi*.5)*u
    # 四角ごとに塗る
    for i in range(nt):
        for j in range(m):
            q=np.array([G[i,j],G[i+1,j],G[i+1,j+1],G[i,j+1]]);x0,y0=np.floor(q.min(0)).astype(int)-1;x1,y1=np.ceil(q.max(0)).astype(int)+2;x0=max(0,x0);y0=max(0,y0);x1=min(w,x1);y1=min(h,y1)
            if x1<=x0 or y1<=y0:continue
            src=q.astype(np.float32);
            if abs(cv2.contourArea(src))<.2:continue
            M=cv2.getPerspectiveTransform(src,np.array([[0,0],[1,0],[1,1],[0,1]],np.float32));X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);z=M[2,0]*X+M[2,1]*Y+M[2,2];z=np.where(abs(z)<1e-9,1e-9,z);a=(M[0,0]*X+M[0,1]*Y+M[0,2])/z;b=(M[1,0]*X+M[1,1]*Y+M[1,2])/z;k=(a>=-.02)&(a<=1.02)&(b>=-.02)&(b<=1.02);tm[y0:y1,x0:x1][k]=((i+np.clip(a,0,1))/nt)[k];um[y0:y1,x0:x1][k]=((j+np.clip(b,0,1))/m)[k]
    return tm,um
def fish(S,n):
    r=np.random.RandomState(S.get('seed',n+1));T,B=S['top'],S['bot'];DZ=S.get('dz',1.2);tl,hh,fk=S.get('tail',(.34,.30,.5));bill=S.get('bill',0)
    # 体の長さを1、尾びれは後ろに。S内の高さは半長さ基準(全長2)なので半分にする
    tl*=.5;hh*=.5;mxT=max(max(p[1] for p in T)/2*DZ+max([0]+[f[2] for f in S.get('dor',[])])*.55,hh)+.05;mxB=max(-min(p[1] for p in B)/2*DZ+max([0]+[f[2] for f in S.get('ana',[])]+[S.get('pel',(0,.16))[1]])*.55,hh)+.05
    L=1/(1+tl+.10+bill*.30+.02);w=W0;h=int((mxT+mxB)*L*W0);c=Cv(w,h);w*=SS;h*=SS;LL=L*w;x0=w-LL*(.035+bill*.30);cy=mxT*LL
    X,Y=np.meshgrid(np.arange(w)+.5,np.arange(h)+.5);X=X.astype(np.float32);Y=Y.astype(np.float32);u=(x0-X)/LL;yy=(cy-Y)/LL
    def pc(P):
        a=np.array(P,float);x=a[:,0];y=a[:,1]/2*DZ
        # 鼻先を丸める: 0の近くを平方根で立ち上げる
        f=PC(x,y);x1=max(.05,x[1]);m0=(T[0][1]+B[0][1])/4*DZ;
        def g(q):
            q=np.clip(q,0,1);v=f(q);k=np.clip(q/x1,0,1);yb=f(x1);r0=m0+(yb-m0)*np.sqrt(1-(1-k)**2)**1.30;w_=k*k*(3-2*k);return np.where(q<x1,r0*(1-w_)+v*w_,v)
        return g
    Tf,Bf=pc(T),pc(B);uc=np.clip(u,0,1);xs=np.linspace(0,1,2001);t1=Tf(xs).astype(np.float32);b1=Bf(xs).astype(np.float32);ui=np.clip((uc*2000).astype(int),0,2000);t=t1[ui];b=b1[ui];hh_=np.maximum((t-b)/2,1e-5);v=(yy-(t+b)/2)/hh_
    px=lambda a:x0-a*LL;P2=lambda a,z:np.array([px(a),cy-z*LL])
    bk,sd,be=lin(S['col'][0]),lin(S['col'][2]),lin(S['col'][1]);fa,fb=[lin(q) for q in S.get('fin',(S['col'][0],S['col'][2]))]
    def fin(P,Q,rays,al=.86,spiny=0,cur=0.,dark=1.,ed=0,near=0):
        # 根元は体に少しもぐらせる
        tm,um=warp(np.array(P,float),np.array(Q,float),w,h,rays,spiny,cur);k=tm>=0
        if not k.any():return
        q=tm*rays;fr=np.abs((q%1)-.5)*2                     # 1=すじ 0=膜の中央
        ray=ss(.55,.95,fr);thin=ss(.62,1,np.abs(((q*(1+3*ss(.35,.8,um)))%1)-.5)*2)*ss(.3,.6,um) if not spiny else 0
        scl=np.ones_like(tm)
        if spiny:sp=tm<spiny;scl=np.where(sp,.78+.22*fr**1.5,.97+.03*fr)
        else:scl=.955+.045*fr
        nz=NS[2]*.06;A=ss(1.0,.955,um/scl)*ss(-.001,.004,tm)*ss(1.001,.992,tm)
        C=mix(fa,fb,np.clip(um*1.05+nz,0,1));C=mix(C,C*.42+fa*.05,(.55*ray+.35*np.asarray(thin))*(.75 if not spiny else .9));seg=.5+.5*np.sin(um*uhz*6.28);C=C*(1-.12*seg*ray)[...,None]
        # 膜のうねりで明暗をつける
        sh=.80+.34*(1-fr)*.6+.18*np.sin(tm*9+um*3+n)-.20*um*0;C=C*sh[...,None]*dark;C=C+np.array([.9,.95,1.])*(ss(.35,.0,fr)*ss(.1,.5,um)*ss(1,.6,um)*.05)[...,None]
        if ed:C=mix(C,lin('#101418')*1.,ss(.80,.95,um/scl)*ed)
        M=(al+(1-al)*np.maximum(ray,ss(.45,.0,um)))*A
        c.over(C.astype(np.float32),M*k)
    uhz=26;NS=[noise(h,w,q*SS,n*7+i,4) for i,q in enumerate((120,38,60))]
    tz=lambda a:float(Tf(a));bz=lambda a:float(Bf(a));Ln=lambda f,a,e,d,m=12:[P2(a+(e-a)*i/(m-1),float(f(a+(e-a)*i/(m-1)))+d) for i in range(m)]
    SH=lambda P,i:float(PC([p[0] for p in P],[p[1] for p in P])(i))
    # 尾びれ
    ta,tb=tz(1),bz(1);mid=(ta+tb)/2;K=[math.copysign(abs(1-2*i/16)**.85,1-2*i/16) for i in range(17)];lob=S.get('lob',1)
    fin([P2(.975,mid+(ta-mid)*.95*(1-2*i/16)) for i in range(17)],[P2(1+tl*(1-fk*(1-abs(k)**1.25))-.0*k,mid+k*hh*(1 if k>0 else lob)) for k in K],26,.90,0,0,1,S.get('ted',0))
    for a,e,H,shp,sp in S.get('dor',[]):
        P=Ln(Tf,a,e,-.012);m=len(P);H=H*.5;pr=[(0,.72),(.12,.98),(.3,1),(.62,.72),(1,.34)] if shp==0 else [(0,.86),(.08,1),(.2,.88),(.45,.46),(1,.20)] if shp==1 else [(0,.35),(.2,.9),(.5,1),(.85,.9),(1,.45)]
        fin(P,[p+np.array([(.045+(.05 if shp==1 else .035)*(i/(m-1)))*LL*min(1,H*8),-(SH(pr,i/(m-1))*H+.012)*LL])*np.array([-1,1]) for i,p in enumerate(P)],max(5,int((e-a)*(46 if sp else 58))),.80,sp,0,1,S.get('ded',0))
    for a,e,H,shp in S.get('ana',[]):
        P=Ln(Bf,a,e,.012);m=len(P);H=H*.5;pr=[(0,.80),(.15,1),(.5,.72),(1,.32)]
        fin(P,[p+np.array([-(.045+.03*(i/(m-1)))*LL*min(1,H*8),(SH(pr,i/(m-1))*H+.012)*LL]) for i,p in enumerate(P)],max(4,int((e-a)*56)),.80,0)
    pv=S.get('pel',(.36,.16))
    def pel(dk,off):
        a=pv[0]+off;p=P2(a,bz(a)+.02);H=pv[1]*.5;ww=.035
        fin([p+np.array([-ww*LL*(i/6-.5),0]) for i in range(7)],[p+np.array([-(.03+.085*(i/6)+H*.25)*LL,(H*(1-.42*(i/6)**1.4)+.02)*LL]) for i in range(7)],8,.86,0,0,dk)
    if pv[1]:pel(.62,-.012)
    # ---- 体
    ins=(u>0)&(u<1)&(np.abs(v)<1);e=np.minimum(1-np.abs(v),1)*hh_*LL;A=np.where((u>=0)&(u<=1.0),ss(-.8,.9,e)*np.where(S.get('eel',0)>0,1,ss(1.0,.965,u+.030*np.clip(v*v,0,1)+.004*np.sin(v*40))),0)
    n1,n2,n3=NS;flat=S.get('flat',0);vb=v+.10*n1*.5
    lb=S.get('lb',-.42);C=mix(be,sd,ss(lb-.22,lb+.42,vb));C=mix(C,bk,ss(.18,.86,vb))
    pcx=[lin(q) for q in S.get('pc',['#202020'])];pat=S.get('pat');g=S.get('gill',.24);hd=ss(g+.03,g-.01,u+.03*(v*v))  # 頭
    AR=(LL*hh_);
    if pat=='bars':
        pn=S.get('pn',7);q=np.sin((u*pn+.10*np.sin(v*3+u*9)+.05*n1)*6.283);C=mix(C,pcx[0],ss(.12,.62,q)*ss(-.8,-.25,v)*(1-hd*S.get('hb',.7))*S.get('pk',.8))
    elif pat=='parr':
        pn=S.get('pn',8);f=(u*pn)%1-.5;id_=np.floor(u*pn);C=mix(C,pcx[0],ss(1.0,.55,np.sqrt((f/.30)**2+((v+.02)/.42)**2)+.08*n2)*ss(.24,.30,u)*ss(.97,.9,u)*S.get('pk',.6))
        C=spots(C,u,v,hh_,r,150,.0042,pcx[-1],.12,.85,.05,.98,LL)
    elif pat=='spots':C=spots(C,u,v,hh_,r,S.get('ns',260),S.get('rs',.006),pcx[0],S.get('v0',-.25),.95,S.get('u0',.06),.99,LL,S.get('sk',.85))
    elif pat=='line':C=mix(C,pcx[0],ss(.26,.04,np.abs(v-S.get('lv',.05)+.03*n2))*ss(.10,.22,u)*S.get('pk',.8))
    elif pat=='wavy':
        q=np.sin(u*150+2.6*np.sin(v*7+u*30)+n2*1.5);C=mix(C,pcx[0],ss(.05,.5,q)*ss(.18,.38,v+.05*n1)*(1-hd)*.9)
    elif pat=='mottle':C=mix(C,pcx[0],ss(.15,.9,n1+.4*n2)*.82*ss(-1,-.45,v));C=mix(C,pcx[-1],ss(.35,1.1,-n1+.4*n3)*.62*ss(-1,-.45,v))
    elif pat=='koi':
        q=noise(h,w,300*SS,91,2)+.10*n2;C=mix(C,pcx[0],ss(.05,.16,q)*ss(-.55,-.35,v+.1*n1));q=noise(h,w,190*SS,37,2)+.08*n2;C=mix(C,pcx[1],ss(1.05,1.16,q)*ss(-.1,.1,v+.1*n1))
    elif pat=='stripe':
        q=0
        for i in range(4):q=np.maximum(q,ss(.055,.02,np.abs(v+.22+i*.15-.25*(u-.4)**2+.02*n1)))
        C=mix(C,lin('#1c2230'),q*ss(.27,.36,u)*ss(.93,.8,u)*.85)
    if S.get('band'):C=mix(C,lin(S['band']),ss(.13,.04,np.abs(v-.12+.02*n1))*ss(.03,.1,u)*.9)
    if pat=='line' and S.get('spk'):C=spots(C,u,v,hh_,r,S['spk'],.0045,lin('#1c2018'),-.1,.98,.08,.99,LL,.8)
    if S.get('blue'):C=spots(C,u,v,hh_,r,110,.0030,lin('#6ac4ec'),.05,.92,.26,.92,LL,.75)
    if S.get('ear'):C=mix(C,lin('#10202c'),ss(1.1,.8,np.hypot((u-g-.005)/.022,(v-.22)/.13)))
    metal=S.get('metal',.3)
    # うろこ: 互いちがいに並ぶ半円
    bump=S.get('bump',.2);bm=np.zeros_like(u);cr=np.zeros_like(u)
    if bump>.02:
        sz=S.get('ssz',.018)*LL;arc=np.arcsin(np.clip(v,-1,1))/1.5708*AR*1.28;nx_=(u*LL)/sz;ny_=arc/(sz*.92)
        best=np.full_like(u,-1e9);sd1=np.zeros_like(u)
        for row in(0,1):
            jy=np.floor(ny_/2-row*.5+.5)*2+row;fy=ny_-jy;ix=np.floor(nx_-row*.5)
            for dx in(0,1):
                cx_=ix+dx+row*.5;fx=nx_-cx_;rr=np.sqrt((fx*.86)**2+fy**2);k=(rr<1.02)
                z=-cx_  # 頭に近いほど上
                up=k&(z>best);best=np.where(up,z,best);sd1=np.where(up,rr,sd1);idr=np.sin(cx_*127.1+jy*311.7)*43758.5;bm=np.where(up,idr-np.floor(idr),bm)
        edge=ss(.70,1.0,sd1);cr=edge*(1-hd)*ss(1.0,.86,np.abs(v))*ss(.995,.95,u)
        C=C*(1-bump*1.15*cr)[...,None]*(1+(bm-.5)*bump*.55*(1-hd))[...,None];C=C+(ss(.35,.62,sd1)*ss(.80,.62,sd1)*(1-hd)*ss(1,.7,np.abs(v))*bump*.20*(.4+metal))[...,None]*mix(sd,np.ones(3),.5)
    C=C*(1+.05*n2+.04*noise(h,w,7*SS,n+50,2))[...,None]
    # 光: 断面のだ円から面の向きを出す
    ny=np.clip(v,-1,1)*(1-flat*.45);nz=np.sqrt(np.maximum(0,1-ny*ny));sl=np.gradient((t1+b1)/2+(t1-b1)*0,1/2000)[ui];nxx=np.gradient(np.sqrt(np.maximum(t1-b1,0)),1/2000)[ui];nxx=np.clip(nxx*.35,-1.2,1.2)*nz
    nn=np.sqrt(nxx**2+ny**2+nz**2);dif=np.clip((nxx*.18+ny*.62+nz*.76)/nn,0,1);sky=np.clip(ny,0,1);bou=np.clip(-ny,0,1)
    lit=.46+.70*dif+.08*sky+.10*bou*0;lit=lit*(1-.42*ss(.72,1.0,np.abs(v))**1.5)
    F_=lit
    # えらぶた・ほお
    gc=u-(g-.030*(v/.95)**2+.012);gm=ss(1.0,.86,np.abs(v+.03));gm=gm*S.get('gk',1);C=C*(1-.62*ss(.0045,.0,np.abs(gc))*gm)[...,None];F_=F_*(1-.42*ss(.028,.0,gc)*ss(-.001,.001,gc)*gm);F_=F_*(1+.26*ss(-.022,-.002,gc)*ss(.001,-.001,gc)*gm)
    p2=g*.70;gc2=u-(p2-.022*((v+.12)/.7)**2+.010);gm2=ss(.62,.45,np.abs(v+.18));F_=F_*(1-.20*ss(.014,.0,gc2)*ss(-.001,.001,gc2)*gm2);F_=F_*(1+.10*ss(-.012,0,gc2)*ss(.001,-.001,gc2)*gm2)
    if S.get('gdot'):C=mix(C,lin('#14181c'),ss(1.15,.8,np.hypot((u-g-.022)/.012,(v-.28)/.09))*.85)
    # 側線
    lz=.16+.22*ss(.45,.1,u);ls=S.get('lsz',.006)*LL;q=np.abs(v-lz)*AR;C=C*(1-.42*ss(2.1*SS,.6*SS,q)*(np.sin(u*LL/ls*1.6)>-.2)*ss(g,g+.02,u)*ss(1,.96,u)*S.get('ls',1))[...,None]
    # 口
    ml=S.get('ml',.07);mz=(float(t1[0])+float(b1[0]))/2+S.get('mz',-.004)*.5;my=mz-.24*S.get('md',1)*(np.clip(u,0,1)**1.35)*.55;q=(yy-my)*LL/SS;mk=ss(ml+.004,ml-.004,u)*ss(-.002,.002,u);C=C*(1-.88*ss(1.9,.5,np.abs(q))*mk)[...,None];F_=F_*(1+.22*ss(1,4,q)*ss(9,5,q)*mk)*(1-.30*ss(-1,-4,q)*ss(-12,-5,q)*mk)
    q=np.hypot((u-ml)*LL,(yy-(mz-.24*S.get('md',1)*ml**1.35*.55))*LL)/SS;C=C*(1-.7*ss(3.4,1.2,q))[...,None]
    # 鼻の穴
    ex=S.get('eye',(.105,.28,.040));eu,ev,er=ex[0],ex[1],ex[2]*.5*S.get('ek',1.0)*1.0;ei=int(eu*2000);eyy=(t1[ei]+b1[ei])/2+(t1[ei]-b1[ei])/2*ev
    q=np.hypot((u-eu*.52)*1.0,(yy-(eyy+er*.25)))*LL/SS;C=C*(1-.75*ss(3.0,1.4,q))[...,None]
    # 目のまわりのくぼみ
    d=np.hypot(u-eu,yy-eyy)/er;F_=F_*(1-.26*ss(1.75,1.05,d))
    # つや: 上の帯と、うろこのきらめき
    sp1=np.exp(-((v-.50-.05*n1)/.10)**2)*(.55+.45*ss(-.5,.8,n2+(bm-.5)*2.2*(bump>.02)));sp2=np.exp(-((v-.06-.05*n1)/.26)**2)*metal*(.45+.55*ss(-.6,.9,n3+(bm-.5)*2.6));env=ss(.0,.10,u)*ss(1.02,.85,u)
    R=C*F_[...,None]+np.array([.96,1.,1.05])*(sp1*env*(.16+.26*metal)*S.get('gl',1)*(1-.5*flat)+sp2*env*.20)[...,None];R=R+np.array([.35,.55,.62])*(np.exp(-((v+.80)/.12)**2)*env*.075)[...,None]
    if metal>.45:  # 銀の体のかすかな虹色
        hu=u*7+v*3+n1*.4;R=R+(np.stack([np.sin(hu),np.sin(hu+2.1),np.sin(hu+4.2)],-1)*.035*metal*(np.exp(-((v-.05)/.4)**2)*env)[...,None])
    c.over(np.clip(R,0,3).astype(np.float32),A.astype(np.float32))
    if bill:
        P=[P2(.02,mid0+.012) for mid0 in[(t1[0]+b1[0])/2]];y_=(t1[0]+b1[0])/2;k=(X-px(.05))/(w*.985-px(.05));ty=cy-(y_+.012+.018*k)*LL;wd=(.020*(1-k)+.0025)*LL;q=(Y-ty)/wd;a=ss(1.05,.9,np.abs(q))*ss(0,.02,k)*ss(1,.99,k);c.over((mix(bk*1.1,bk*.4,ss(-.2,1,q))+np.array([.3,.34,.4])*np.exp(-((q+.45)/.25)**2)[...,None]).astype(np.float32),a)
    # 目
    ir=lin(S.get('iris','#d8b860'));a=ss(1.06,.98,d);ang=np.arctan2(yy-eyy,u-eu);E_=mix(ir*.95,ir*.34,ss(.55,.98,d));E_=E_*(1+.18*np.sin(ang*23)+.12*np.sin(ang*41))[...,None]*(1+.30*(yy-eyy)/er)[...,None];E_=mix(E_,np.array([.01,.012,.015]),ss(.68,.62,np.hypot((u-eu)*1.0+er*.05,yy-eyy)/er));E_=mix(E_,np.array([.02,.02,.022]),ss(.86,.99,d)*.85);E_=E_+np.array([1.,1.,1.])*(ss(.17,.10,np.hypot(u-eu+er*.28,yy-eyy-er*.32)/er)*.95+ss(.13,.05,np.hypot(u-eu-er*.30,yy-eyy+er*.30)/er)*.30)[...,None];c.over(E_.astype(np.float32),a.astype(np.float32)*np.where(S.get('flat',0)>0,1,1))
    if S.get('eye2'):
        q=np.hypot(u-S['eye2'][0],yy-eyy-S['eye2'][1])/er;a=ss(1.06,.98,q);E2=mix(ir*1.1,ir*.4,ss(.5,1,q));E2=mix(E2,np.array([.01,.012,.015]),ss(.60,.52,q))+ss(.22,.12,np.hypot(u-S['eye2'][0]+er*.28,yy-eyy-S['eye2'][1]-er*.32)/er)[...,None]*.9;c.over(E2.astype(np.float32),a.astype(np.float32))
    if pv[1]:pel(1.0,.0)
    # 胸びれ
    pe=S.get('pec',(.28,.24,-.25));a=pe[0];cc=(tz(a)+bz(a))/2;z=cc+(tz(a)-bz(a))/2*pe[2];ln=pe[1]*.5;q=P2(a,z)
    if S.get('wing'):Q=[q+np.array([-(ln*(.98-.50*(i/9)**.8))*LL,(ln*(-.10+.72*(i/9)))*LL]) for i in range(10)]
    elif S.get('sick'):Q=[q+np.array([-(ln*(1-.55*(i/9)**.6))*LL,(ln*(.18+.30*(i/9)))*LL]) for i in range(10)]
    else:Q=[q+np.array([-(ln*(.96-.36*(i/9)**1.3))*LL,(ln*(-.16+.86*(i/9)))*LL]) for i in range(10)]
    # ひれの影
    tm,um=warp(np.array([q+np.array([0,(-.016+.032*i/9)*LL]) for i in range(10)]),np.array(Q),w,h,1);k=cv2.GaussianBlur((tm>=0).astype(np.float32),(0,0),5*SS);k=np.roll(k,(5*SS,-3*SS),(0,1));c.c=c.c*(1-.34*k*(c.a>.5))[...,None]
    fin([q+np.array([0,(-.016+.032*i/9)*LL]) for i in range(10)],Q,12,.80,0,.05,1.0)
    for bx in S.get('beard',[]):
        p0=P2(.035,bz(.035)+.02);p1=p0+np.array([bx[0]*LL*.5,-bx[1]*LL*.5]);pm=(p0+p1)/2+np.array([0,.02*LL]);pts=np.array([[(1-s)**2*p0+2*s*(1-s)*pm+s*s*p1 for s in np.linspace(0,1,40)]]);im=np.zeros((h,w),np.uint8)
        for i in range(39):cv2.line(im,tuple(int(q) for q in pts[0][i]),tuple(int(q) for q in pts[0][i+1]),255,max(1,int((5.0*(1-i/40)+1.2)*SS)),cv2.LINE_AA)
        c.over(np.ones((h,w,3),np.float32)*mix(bk,sd,.4).astype(np.float32),im.astype(np.float32)/255)
    im=np.clip(c.c,0,1)**(1/2.2);a=c.a;P=np.dstack([im*a[...,None],a]);P=cv2.resize(P,(w//SS,h//SS),interpolation=cv2.INTER_AREA);a=P[...,3];im=P[...,:3]/np.maximum(a,1e-4)[...,None]
    m=Image.fromarray((np.dstack([np.clip(im,0,1),a])*255+.5).astype(np.uint8),'RGBA');m.save(O+f'f{n:02d}.png');return m
def spots(C,u,v,hh_,r,N,rs,col,v0,v1,u0,u1,LL,k=.85):
    z=np.full(u.shape,9.,np.float32);H,W=u.shape;x0=float(u[0,0]);du=float(u[0,1]-u[0,0]);arc=v*hh_
    ys=arc
    for i in range(N):
        a=r.uniform(u0,u1);b=r.uniform(v0,v1);R=rs*r.uniform(.55,1.35);ix=int((a-x0)/du);w=int(R*3/abs(du))+2;s=slice(max(0,ix-w),min(W,ix+w))
        z[:,s]=np.minimum(z[:,s],np.hypot((u[:,s]-a)*r.uniform(.8,1.1),(v[:,s]-b)*hh_[:,s])/R)
    return mix(C,col,ss(1.15,.75,z)*k)
if __name__=='__main__':
    from specs import FS
    for i in(map(int,sys.argv[1:]) if sys.argv[1:] else range(len(FS))):fish(FS[i],i);print(i,FS[i]['n'],flush=True)
