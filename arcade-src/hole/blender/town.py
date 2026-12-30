# 港町の部品を式で組み立てて、そのまま読める形の1ファイルに書き出す
import numpy as np,math,json,random
from math import pi,sin,cos,tau
CLS=['plain','paint','gloss','metal','glass','roof','leaf','wall','stone','glow']
hx=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in(1,3,5))
class M:
    def __init__(s):s.t={}
    def tri(s,c,P,N,U,col):
        g=s.t.setdefault(c,[[],[],[],[]]);n=len(P);g[0].extend(P);g[1].extend(N);g[2].extend(U);C=hx(col) if isinstance(col,str) else col;g[3].extend([C]*n if not isinstance(C,list) else C)
    def quad(s,c,a,b,d,e,col,uv=None,n=None):
        A,B,Dd,E=map(np.array,(a,b,d,e));N=np.cross(B-A,Dd-A);N=N/(np.linalg.norm(N)+1e-9) if n is None else np.array(n)
        if uv is None:
            ax=int(np.argmax(abs(N)));i,j=((2,1) if ax==0 else (0,2) if ax==1 else (0,1));uv=[(p[i]*.5,p[j]*.5) for p in(A,B,Dd,E)]
        s.tri(c,[A,B,Dd,A,Dd,E],[N]*6,[uv[0],uv[1],uv[2],uv[0],uv[2],uv[3]],col)
    def poly(s,c,V,F,col,smooth=0,uvs=.5):
        V=np.array(V,float)
        if smooth:
            vn=np.zeros_like(V)
            for f in F:
                n=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]);
                for i in f:vn[i]+=n
            vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-9
        for f in F:
            for k in range(1,len(f)-1):
                q=(f[0],f[k],f[k+1]);P=[V[i] for i in q];n=np.cross(P[1]-P[0],P[2]-P[0]);l=np.linalg.norm(n)
                if l<1e-9:continue
                n=n/l;ax=int(np.argmax(abs(n)));i,j=((2,1) if ax==0 else (0,2) if ax==1 else (0,1));s.tri(c,P,[vn[i_] for i_ in q] if smooth else [n]*3,[(p[i]*uvs,p[j]*uvs) for p in P],col)
    # 箱。b=面取り
    def box(s,c,p,d,col,b=0,ry=0,rx=0,rz=0,top=None):
        x,y,z=[v/2 for v in d];t=top or 1;V=[];F=[]
        if b<=0:
            V=[(-x,-y,-z),(x,-y,-z),(x,-y,z),(-x,-y,z),(-x*t,y,-z*t),(x*t,y,-z*t),(x*t,y,z*t),(-x*t,y,z*t)];F=[(0,1,2,3),(4,7,6,5),(3,2,6,7),(1,0,4,5),(2,1,5,6),(0,3,7,4)]
        else:
            i={}
            for sx in(-1,1):
                for sy in(-1,1):
                    for sz in(-1,1):
                        k=t if sy>0 else 1
                        for a in range(3):q=[sx*x*k,sy*y,sz*z*k];o=[sx,sy,sz];q=[q[e]-(0 if e==a else o[e]*b) for e in range(3)];i[sx,sy,sz,a]=len(V);V.append(tuple(q))
            def fc(L,out):
                P=[np.array(V[j]) for j in L];n=np.cross(P[1]-P[0],P[2]-P[0]);F.append(tuple(L) if n@np.array(out)>0 else tuple(L[::-1]))
            for a in range(3):
                u,v=[e for e in range(3) if e!=a]
                for sg in(-1,1):
                    L=[]
                    for su,sv in((-1,-1),(1,-1),(1,1),(-1,1)):o=[0,0,0];o[a]=sg;o[u]=su;o[v]=sv;L.append(i[(*o,a)])
                    n=[0,0,0];n[a]=sg;fc(L,n)
                for su in(-1,1):
                    for sv in(-1,1):
                        o=[0,0,0];o[u]=su;o[v]=sv;o1=o[:];o2=o[:];o1[a]=-1;o2[a]=1;fc([i[(*o1,u)],i[(*o2,u)],i[(*o2,v)],i[(*o1,v)]],o)
            for sx in(-1,1):
                for sy in(-1,1):
                    for sz in(-1,1):fc([i[sx,sy,sz,a] for a in range(3)],(sx,sy,sz))
        s.poly(c,rot(V,rx,ry,rz)+np.array(p),F,col)
    # 断面を回した形。R=[(半径,高さ)]
    def lathe(s,c,p,R,col,n=12,smooth=1,rx=0,rz=0,ry=0,cap=1,arc=tau):
        V=[];F=[];full=arc>=tau-.01;m=n if full else n+1
        for r,y in R:
            for k in range(m):a=k/n*arc;V.append((cos(a)*r,y,-sin(a)*r))
        for i in range(len(R)-1):
            for k in range(n):
                k2=(k+1)%m;F.append((i*m+k,i*m+k2,(i+1)*m+k2,(i+1)*m+k))
        if cap and full:
            if R[-1][0]>1e-4:F2=[tuple(range((len(R)-1)*m,len(R)*m))];s.poly(c,rot(V,rx,ry,rz)+np.array(p),F2,col)
        s.poly(c,rot(V,rx,ry,rz)+np.array(p),F,col,smooth)
    def cyl(s,c,p,r,h,col,n=10,r2=None,rx=0,rz=0,ry=0):
        s.lathe(c,p,[(r,0),(r if r2 is None else r2,h)],col,n,1,rx,rz,ry)
    def ball(s,c,p,r,col,n=8,sy=1,seed=0,am=0,jit=0,lo=-1):
        V=[];F=[];m=max(4,n//2+1);rd=random.Random(seed)
        for i in range(m+1):
            t=pi*i/m
            for k in range(n):
                a=k/n*tau+(.5*i/n*tau if jit else 0);d=np.array((sin(t)*cos(a),-cos(t),sin(t)*sin(a)));q=1+(am*(sin(d[0]*4+seed)*cos(d[1]*5+seed*2)*sin(d[2]*4.4+seed*3)) if am else 0);V.append(tuple(d*r*q*np.array((1,sy,1))))
        for i in range(m):
            for k in range(n):F.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k)[::-1] if 0 else (i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k,i*n+k))
        s.poly(c,np.array(V)+np.array(p),F,col,1)
    # 上半分だけの小さな丸(果物、花)
    def bead(s,c,p,r,col,n=5):
        V=[(0,r,0)]+[(cos(k/n*tau)*r*.86,r*.38,sin(k/n*tau)*r*.86) for k in range(n)]+[(cos(k/n*tau)*r*.9,-r*.5,sin(k/n*tau)*r*.9) for k in range(n)];F=[]
        for k in range(n):j=(k+1)%n;F+=[(0,1+j,1+k),(1+k,1+j,1+n+j,1+n+k)]
        s.poly(c,np.array(V)+np.array(p),F,col,1)
    def tor(s,c,p,R,r,col,n=16,m=6,rx=0,ry=0,rz=0):
        V=[];F=[]
        for i in range(n):
            a=i/n*tau
            for k in range(m):b=k/m*tau;V.append(((R+r*cos(b))*cos(a),r*sin(b),(R+r*cos(b))*sin(a)))
        for i in range(n):
            for k in range(m):F.append((i*m+k,i*m+(k+1)%m,((i+1)%n)*m+(k+1)%m,((i+1)%n)*m+k))
        s.poly(c,rot(V,rx,ry,rz)+np.array(p),F,col,1)
    def tube(s,c,a,b,r,col,n=6):
        a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;u=np.cross(d,(0,1,0) if abs(d[1])<.9 else (1,0,0));u/=np.linalg.norm(u);v=np.cross(d,u);V=[];F=[]
        for e in(a,b):
            for k in range(n):t=k/n*tau;V.append(e+(u*cos(t)+v*sin(t))*r)
        for k in range(n):F.append((k,n+k,n+(k+1)%n,(k+1)%n))
        F.append(tuple(range(2*n-1,n-1,-1)));s.poly(c,V,F,col,1)
def rot(V,rx,ry,rz):
    V=np.array(V,float);cx,sx,cy,sy,cz,sz=cos(rx),sin(rx),cos(ry),sin(ry),cos(rz),sin(rz);return V@(np.array(((1,0,0),(0,cx,-sx),(0,sx,cx))).T@np.array(((cy,0,sy),(0,1,0),(-sy,0,cy))).T@np.array(((cz,-sz,0),(sz,cz,0),(0,0,1))).T)
W='#ffffff';T={};INFO={}
# 登録: 名前, 半径(穴がこれより大きいと落ちる), 高さ, 点
def reg(n,m,r,h,pt):T[n]=m;INFO[n]=dict(r=r,h=h,p=pt)
IR,DK,WD,WDL,GRN='#3a3f44','#22252a','#7a4e2c','#a9743f','#2f5a3c'
R=random.Random(3)
def fruits(m,x,y,z,w,d,col,n=9,r=.075):
    for i in range(n):m.ball('gloss2' if 0 else 'plain',(x+R.uniform(-w,w),y+R.uniform(0,.05),z+R.uniform(-d,d)),r,col,6)
def flowers(m,x,y,z,r,cols,n=10):
    for i in range(n):a=R.uniform(0,tau);q=r*math.sqrt(R.random());m.bead('leaf',(x+cos(a)*q,y+R.uniform(0,.12),z+sin(a)*q),R.uniform(.07,.11),R.choice(cols))
def leafball(m,x,y,z,r,col,n=5,seed=0,s=.62,det=7):
    rd=random.Random(seed)
    for i in range(n):a=i/n*tau+rd.random();q=r*.45;c=np.array(hx(col))*rd.uniform(.78,1.22);m.ball('leaf',(x+cos(a)*q,y+rd.uniform(-.25,.3)*r,z+sin(a)*q),r*s*rd.uniform(.85,1.15),tuple(c),det,.86,i+seed,.28,1)
    c=np.array(hx(col))*1.28;m.ball('leaf',(x,y+r*.42,z),r*s*1.02,tuple(c),det,.8,seed+9,.28,1)
# ---- 小物
m=M();m.lathe('plain',(0,0,0),[(.13,.05),(.035,.52),(.0,.54)],'#e8601c',10);m.lathe('plain',(0,0,0),[(.098,.21),(.078,.32)],'#f4f1ea',10,cap=0);m.box('plain',(0,.025,0),(.36,.05,.36),'#d9531a',.015);reg('cone',m,.24,.55,1)
FL=['#e23b4e','#f2a0b4','#f7d64a','#ffffff','#c23a8a']
m=M();m.lathe('plain',(0,0,0),[(.17,0),(.25,.34),(.28,.35),(.28,.41),(.23,.41)],'#b9603a',8);leafball(m,0,.52,0,.24,'#3f7a35',3,2,.7,5);flowers(m,0,.62,0,.24,['#e23b4e','#f2a0b4']);reg('pot',m,.32,.8,1)
m=M();m.lathe('plain',(0,0,0),[(.16,0),(.24,.30),(.27,.31),(.27,.37),(.22,.37)],'#e9e2d4',8);leafball(m,0,.48,0,.22,'#4d8a3c',3,5,.7,5);flowers(m,0,.58,0,.22,['#f7d64a','#ffffff']);reg('pot2',m,.32,.8,1)
def crate(col,n):
    m=M()
    for x in(-.32,.32):m.box('plain',(x,.14,0),(.03,.28,.44),WDL)
    for z in(-.22,.22):
        for y in(.05,.14,.23):m.box('plain',(0,y,z),(.66,.075,.02),WDL)
    m.box('plain',(0,.10,0),(.6,.16,.42),WD)
    for i in range(18):m.bead('plain',(-.25+(i%6)*.10,.21+.05*((i*7)%3)/2,-.14+(i//6)*.14),.07,col)
    reg(n,m,.38,.33,1)
crate('#ee8420','orange');crate('#f2cf2c','lemon');crate('#cf2f22','tomato')
m=M();m.lathe('plain',(0,0,0),[(.26,0),(.32,.22),(.34,.42),(.32,.62),(.26,.84)],'#8a5a32',14);[m.lathe('metal',(0,0,0),[(r+.008,y-.03),(r+.008,y+.03)],'#5a5d60',14,cap=0) for y,r in((.12,.295),(.30,.33),(.54,.33),(.72,.295))];m.cyl('plain',(0,.80,0),.25,.02,'#6b4426',14);reg('barrel',m,.38,.85,2)
def chair(m,x,z,ry,col='#2f6f9a'):
    q=lambda p:tuple(rot([p],0,ry,0)[0]+np.array((x,0,z)))
    b=lambda p,d,c=col:m.box('plain',q(p),d,c,0,ry)
    b((0,.45,0),(.40,.04,.40));[b((sx*.17,.225,sz*.17),(.035,.45,.035)) for sx in(-1,1) for sz in(-1,1)];[b((sx*.17,.68,.18),(.035,.46,.035)) for sx in(-1,1)];b((0,.86,.18),(.38,.10,.03));b((0,.70,.18),(.38,.06,.03))
m=M();chair(m,0,0,0);reg('chair',m,.30,.9,1)
m=M();m.cyl('metal',(0,0,0),.20,.03,IR,12);m.cyl('metal',(0,.03,0),.03,.70,IR,6);m.cyl('plain',(0,.72,0),.40,.04,'#f1ece0',16);m.cyl('plain',(.12,.76,.08),.05,.10,'#f7f7f2',8);m.lathe('glass',(-.1,.76,-.08),[(.035,0),(.045,.16),(.015,.22),(.015,.30)],'#2e5a34',8);reg('table',m,.45,1,2)
def parasol(m,x,z,r,h,c1,c2=W,n=12):
    m.cyl('plain',(x,0,z),.035,h+.12,'#e8dfcc',6)
    for k in range(n):
        a,b=k/n*tau,(k+1)/n*tau;c=c1 if k%2 else c2;p=(x,h+.42,z);A,B=(x+cos(a)*r,h,z+sin(a)*r),(x+cos(b)*r,h,z+sin(b)*r);cl='paint' if c==W else 'plain'
        m.poly(cl,[p,B,A],[(0,1,2)],c);m.poly(cl,[p,B,A],[(2,1,0)],c);m.quad(cl,A,(A[0],h-.14,A[2]),(B[0],h-.14,B[2]),B,c)
m=M();m.cyl('metal',(0,0,0),.24,.04,IR,12);m.cyl('plain',(0,.70,0),.48,.04,'#f1ece0',16);m.cyl('metal',(0,0,0),.03,.7,IR,6)
[chair(m,cos(a)*.78,sin(a)*.78,pi/2-a) for a in(.3,.3+tau/3,.3+tau*2/3)];parasol(m,0,0,1.25,2.05,'#f4efe4');reg('cafe',m,1.0,2.6,5)
m=M();[m.box('plain',(0,.44,z),(1.5,.04,.10),WDL,.01) for z in(-.17,-.04,.09)];[m.box('plain',(0,y,.22+.02*i),(1.5,.09,.03),WDL,.01) for i,y in enumerate((.62,.76,.90))];[(m.box('metal',(x,.22,-.03),(.05,.44,.42),IR),m.box('metal',(x,.68,.25),(.05,.52,.04),IR,0,0,.08)) for x in(-.6,.6)];reg('bench',m,.62,1,3)
m=M();m.lathe('metal',(0,0,0),[(.20,0),(.20,.12),(.10,.22),(.075,.5),(.06,2.6),(.09,2.7),(.05,2.8)],'#26352f',10)
for sx in(-1,1):m.tube('metal',(0,2.62,0),(sx*.42,2.78,0),.028,'#26352f');m.lathe('glow',(sx*.42,2.72,0),[(.07,0),(.13,.28)],'#fff0c8',6,0);m.lathe('metal',(sx*.42,3.0,0),[(.17,0),(.03,.14),(.0,.20)],'#26352f',6,0)
m.lathe('glow',(0,2.85,0),[(.08,0),(.15,.32)],'#fff0c8',6,0);m.lathe('metal',(0,3.17,0),[(.19,0),(.04,.16),(0,.25)],'#26352f',6,0);reg('lamp',m,.42,3.4,4)
m=M();m.lathe('metal',(0,0,0),[(.24,0),(.27,.72),(.29,.74),(.29,.80),(.18,.92),(.0,.95)],'#2d5c46',12);m.box('plain',(0,.62,.255),(.24,.10,.05),DK);reg('bin',m,.32,.95,2)
m=M();m.box('plain',(0,.55,0),(.44,.75,.34),'#c7261e',.03);m.lathe('plain',(0,.92,-.17),[(.22,0),(.22,.34)],'#c7261e',10,1,pi/2,0,0,1);m.box('plain',(0,.78,.18),(.26,.05,.02),DK);m.box('plain',(0,.55,.178),(.22,.16,.01),'#f3ead2');m.box('metal',(0,.09,0),(.34,.18,.26),DK);reg('post',m,.34,1.15,2)
m=M();[m.box('plain',(0,.48,s*.17),(.56,.92,.03),WD,.01,0,-s*.17) for s in(-1,1)];[m.box('plain',(0,.50,s*.187),(.46,.74,.012),'#20302a',0,0,-s*.17) for s in(-1,1)];[m.box('plain',(R.uniform(-.05,.05),y,.21-(y-.5)*.17),(w,.035,.012),'#eadfc4',0,0,-.17) for y,w in((.74,.3),(.62,.36),(.52,.28),(.42,.34),(.30,.2))];reg('sign',m,.34,1,1)
# 自転車とスクーター
m=M()
for x in(-.5,.5):m.tor('plain',(x,.33,0),.30,.025,DK,12,4,pi/2);m.tor('metal',(x,.33,0),.26,.012,'#b8bcc0',10,3,pi/2);[m.tube('metal',(x-cos(a)*.26,.33-sin(a)*.26,0),(x+cos(a)*.26,.33+sin(a)*.26,0),.005,'#c0c4c8',3) for a in(0,1.05,2.1)]
for a,b in(((-.5,.33),(-.15,.30)),((-.15,.30),(-.25,.78)),((-.5,.33),(-.22,.70)),((-.22,.70),(.34,.74)),((-.15,.30),(.35,.66)),((.5,.33),(.32,.90))):m.tube('paint',(a[0],a[1],0),(b[0],b[1],0),.02,W,6)
m.box('plain',(-.26,.82,0),(.24,.05,.12),'#5a3320',.02);m.tube('metal',(.31,.92,-.24),(.31,.92,.24),.013,'#c8ccd0',5);m.box('plain',(.60,.72,0),(.24,.18,.28),'#b98a52',.02);m.cyl('metal',(-.15,.30,-.03),.09,.06,'#9aa0a6',10,None,pi/2);reg('bike',m,.52,1,3)
m=M()
for x in(-.52,.55):m.tor('plain',(x,.21,0),.15,.065,DK,14,7,pi/2);m.cyl('metal',(x,.21,-.05),.10,.10,'#c8ccd0',10,None,pi/2)
m.box('gloss',(-.40,.46,0),(.72,.38,.40),W,.12);m.box('gloss',(.02,.24,0),(.62,.07,.34),W,.03);m.box('gloss',(.40,.56,0),(.10,.72,.44),W,.045,0,0,.22);m.ball('gloss',(.56,.36,0),.20,W,10,.8);m.box('plain',(-.38,.70,0),(.62,.10,.28),'#4a2a1a',.045);m.tube('metal',(.30,.95,-.28),(.30,.95,.28),.018,'#d0d4d8',6);m.ball('glow',(.40,.93,0),.075,'#fff4d8',8);m.box('metal',(-.62,.24,.20),(.30,.09,.09),'#aeb4ba',.03);reg('scooter',m,.55,1.05,5)
# ---- 木
def trunk(m,h,r=.10,c='#6b5140'):m.lathe('plain',(0,0,0),[(r*1.5,0),(r,h*.3),(r*.8,h)],c,7)
m=M();trunk(m,.5,.12);m.lathe('leaf',(0,.35,0),[(.12,0),(.52,.7),(.62,1.6),(.55,3.0),(.36,4.4),(.12,5.5),(0,5.8)],'#2f5c34',9);[m.ball('leaf',(cos(i*2.4)*(.44 if i<9 else .22),.8+i*.36,sin(i*2.4)*(.44 if i<9 else .22)),.27,tuple(np.array(hx('#38693c'))*(.8+.05*(i%6))),6,1.5,i,.3) for i in range(13)];reg('cypress',m,.75,6.2,7)
m=M();trunk(m,1.5,.17,'#7a6a58');[m.tube('plain',(0,1.2,0),(cos(a)*.7,2.0,sin(a)*.7),.07,'#7a6a58',5) for a in(.4,2.4,4.5)];leafball(m,0,2.45,0,1.35,'#6f8a55',6,4);reg('olive',m,1.05,3.4,8)
m=M();trunk(m,1.2,.13);leafball(m,0,2.0,0,1.05,'#3b7a34',6,7);
for i in range(20):a=i*2.4;y=1.5+(i%7)*.18;q=1.02*math.sqrt(max(0,1-((y-2.05)/1.0)**2));m.bead('plain',(cos(a)*q,y,sin(a)*q),.09,'#f2c71e' if i%4 else '#f7e27a')
reg('lemontree',m,.9,3,7)
m=M();[m.lathe('plain',(sin(i*.12)*.35,i*.62,0),[(.17-.008*i,0),(.13-.008*i,.64)],'#8a6f50' if i%2 else '#7a6146',8,cap=0) for i in range(8)]
for k in range(13):
    a=k/13*tau;dr=.35 if k%2 else -.1;P=[(sin(.96)*.35,5.0,0)]
    for i in range(1,6):u=i/5;P.append((P[0][0]+cos(a)*2.0*u,5.0+dr+.65*u-1.75*u*u,sin(a)*2.0*u))
    for i in range(5):
        w0,w1=[.30*sin(pi*min(1,.12+u*.9))+.02 for u in(i/5,(i+1)/5)];sx,sz=-sin(a),cos(a);A,B=P[i],P[i+1];col=tuple(np.array(hx('#4f8a3a'))*(.75+.11*(k%4)))
        for sg in(-1,1):
            q=[A,B,(B[0]+sx*w1*sg,B[1]-w1*.35,B[2]+sz*w1*sg),(A[0]+sx*w0*sg,A[1]-w0*.35,A[2]+sz*w0*sg)];m.poly('leaf',q,[(0,1,2,3)],col);m.poly('leaf',q,[(3,2,1,0)],col)
reg('palm',m,.9,5.6,9)
m=M();leafball(m,0,.35,0,.62,'#477f38',5,12,.6);flowers(m,0,.75,0,.5,['#e0418a','#f07ab0'],14);reg('bush',m,.62,1,3)
# ---- 市場と広場
def awning(m,x0,x1,y0,y1,z0,z1,c,n):
    w=(x1-x0)/n
    for k in range(n):
        a,b=x0+k*w,x0+(k+1)*w;cl,cc=('paint',W) if k%2 else ('plain','#f6f1e6');m.quad(cl,(a,y0,z0),(b,y0,z0),(b,y1,z1),(a,y1,z1),cc);m.quad(cl,(a,y1,z1),(b,y1,z1),(b,y0,z0),(a,y0,z0),cc);m.quad(cl,(a,y0-.18,z0),(b,y0-.18,z0),(b,y0,z0),(a,y0,z0),cc)
def stall(n,cols):
    m=M();[m.box('plain',(x,1.1,z),(.07,2.2,.07),WD) for x in(-1.15,1.15) for z in(-.65,.65)];m.box('plain',(0,.42,.25),(2.3,.76,.9),WDL,.02);[m.box('plain',(0,y,.71),(2.32,.05,.02),WD) for y in(.25,.45,.65)]
    awning(m,-1.35,1.35,2.02,2.02,1.05,1.05,0,1);awning(m,-1.35,1.35,1.98,2.55,1.0,0,W,9);awning(m,-1.35,1.35,1.98,2.55,-1.0,0,W,9)
    for i,c in enumerate(cols):
        x=-.86+i*.58;m.box('plain',(x,.88,.28),(.52,.12,.78),WD,.01)
        for k in range(20):m.bead('plain',(x-.18+(k%4)*.12,.96+.03*(k%3),-.02+(k//4)*.145),.072,c)
    reg(n,m,1.2,2.6,12)
stall('stall',['#ee8420','#cf2f22','#f2cf2c','#5f9a36']);stall('stall2',['#7a2f6a','#c9d24a','#d8432a','#e8a23a'])
ST='#d9cdb6'
m=M();m.lathe('stone',(0,0,0),[(2.5,0),(2.5,.5),(2.62,.52),(2.62,.66),(2.3,.66),(2.3,.40)],ST,28,0,cap=0);m.cyl('water' if 0 else 'glass',(0,.1,0),2.3,.38,'#4fb0c4',28);m.lathe('stone',(0,0,0),[(.42,0),(.34,.9),(.24,1.2),(.3,1.5),(1.15,1.78),(1.2,1.88),(1.05,1.88),(.95,1.78)],ST,20,1,cap=0);m.cyl('glass',(0,1.68,0),1.02,.12,'#5fc0d2',20);m.lathe('stone',(0,1.7,0),[(.22,0),(.16,.8),(.55,1.0),(.58,1.06),(.45,1.06),(.1,1.0),(.12,1.35),(.18,1.5),(0,1.66)],ST,14)
for k in range(8):
    a=k/8*tau
    for i in range(5):u=i/5;v=(i+1)/5;f=lambda t:(cos(a)*(.5+t*1.4),2.75+.35*t-2.6*t*t+.2,sin(a)*(.5+t*1.4));m.tube('glow',f(u),f(v),.022,'#d8f2f8',4)
reg('fountain',m,2.6,3.5,40)
m=M();m.box('stone',(0,.25,0),(1.7,.5,1.7),ST,.06);m.box('stone',(0,1.2,0),(1.1,1.5,1.1),ST,.05);m.box('stone',(0,2.0,0),(1.3,.16,1.3),ST,.04);reg('plinth',m,1.0,4.2,14)
m=M();m.lathe('stone',(0,0,0),[(.95,0),(.95,.85),(1.05,.87),(1.05,1.0),(.75,1.0),(.75,.7)],ST,16,0,cap=0);m.cyl('glass',(0,.4,0),.76,.3,'#2a6a7a',16);[m.box('plain',(x,1.6,0),(.12,1.5,.12),WD) for x in(-.95,.95)];m.tube('plain',(-1.05,2.05,0),(1.05,2.05,0),.07,WDL);[m.quad('roof',(-1.3,2.15,s*.85),(1.3,2.15,s*.85),(1.3,2.75,0),(-1.3,2.75,0),W) if s>0 else m.quad('roof',(1.3,2.15,-.85),(-1.3,2.15,-.85),(-1.3,2.75,0),(1.3,2.75,0),W) for s in(-1,1)];m.lathe('plain',(0,1.3,0),[(.13,0),(.17,.26)],WDL,8);m.tube('plain',(0,1.5,0),(0,2.05,0),.015,'#c8b48a',4);reg('well',m,1.15,2.8,12)
m=M();m.cyl('plain',(0,0,0),1.25,.12,'#8a5a3a',8);m.lathe('paint',(0,.12,0),[(1.15,0),(1.15,.95)],W,8,0);m.lathe('glass',(0,1.05,0),[(1.08,0),(1.08,1.05)],'#24343c',8,0);[m.box('plain',(cos(a)*1.1,1.55,sin(a)*1.1),(.09,1.2,.09),'#f3eee2',0,-a) for a in[k/8*tau for k in range(8)]];m.lathe('plain',(0,2.1,0),[(1.5,0),(1.5,.12),(.75,.62),(.25,.85),(.2,1.0),(0,1.2)],'#2f6a5a',8,0);[m.box('plain',(cos(a)*1.17,.9,sin(a)*1.17),(.05,.35,.7),R.choice(['#d8c24a','#e8e4d8','#cf5a3a']),0,-a) for a in[(k+.5)/8*tau for k in range(8)]];reg('kiosk',m,1.4,3.3,16)
m=M();[m.tor('plain',(x,.42,s*.52),.36,.035,WD,14,5,pi/2) for x in(-.5,) for s in(-1,1)];m.box('plain',(0,.72,0),(1.7,.10,.9),WDL,.02);[m.box('plain',(0,.86,s*.42),(1.7,.22,.04),WDL) for s in(-1,1)];m.tube('plain',(.8,.72,.3),(1.4,.86,.3),.03,WD);m.tube('plain',(.8,.72,-.3),(1.4,.86,-.3),.03,WD);m.box('plain',(.65,.33,0),(.08,.66,.7),WD);leafball(m,-.1,.92,0,.55,'#4a8a3c',5,3,.55);flowers(m,0,1.12,0,.6,FL,34);reg('flowercart',m,.95,1.5,8)
# 浜
m=M();[m.box('plain',(-.05+i*.16,.30 if i<8 else .30+.10*(i-7),0),(.12,.035,.62),WDL,0,0,0,0 if i<8 else .62) for i in range(11)];[m.box('plain',(0.3,.26,s*.28),(1.5,.05,.05),WD) for s in(-1,1)];m.box('paint',(.35,.345,0),(1.2,.05,.52),W,.02);[m.box('plain',(x,.13,s*.28),(.05,.26,.05),WD) for x in(-.1,1.0) for s in(-1,1)];reg('lounger',m,.62,.7,3)
m=M();parasol(m,0,0,1.35,2.0,'#f8f4ea',W,10);reg('beachpar',m,.75,2.5,3)
m=M();m.lathe('plain',(0,.16,0),[(.42,-.16),(.42,.16)],'#f4efe4',14,cap=0);m.tor('plain',(0,.12,0),.34,.12,'#f0502e',16,8);reg('ring',m,.42,.3,1)
def boat(n,cl,cb):
    m=M();V=[];F=[];S=9
    for i in range(S):
        u=i/(S-1)*2-1;w=.72*(1-max(0,u)**2.2*.97-max(0,-u)**3*.35);y=.10*u*u+.12*max(0,u)
        for t,k in((0,.12),(.6,.8),(1,1),(1,.88),(.45,.68),(.12,.1)):V.append((u*1.75,y+.62*t+(.04 if t==1 else 0),w*k))
    for sg in(1,-1):
        VV=[(a,b,c*sg) for a,b,c in V];
        for i in range(S-1):
            for k in range(5):
                q=(i*6+k,(i+1)*6+k,(i+1)*6+k+1,i*6+k+1);m.poly('paint' if k<1 else 'plain',VV,[q if sg>0 else q[::-1]],W if k<1 else (cb if k==1 else '#e8dcc4' if k==2 else WDL))
        i0=0
    m.quad('plain',(-1.75,.14,-.45),(-1.75,.14,.45),(-1.75,.78,.45),(-1.75,.78,-.45),cb);[m.box('plain',(x,.50,0),(.22,.05,1.15),WD,.01) for x in(-.9,0,.75)];[m.tube('plain',(-1.1,.66,s*.5),(.9,.74,s*.62),.03,WDL) for s in(-1,1)];reg(n,m,1.15,.9,10)
boat('boat',0,'#f4efe4');boat('boat2',0,'#2f6a94')
# ---- 車
def wheel(m,x,z,r=.31,w=.2):m.cyl('plain',(x,r,z-w/2),r,w,'#1b1c1e',14,None,pi/2);m.cyl('metal',(x,r,z-w/2-.012),r*.62,w+.024,'#c4c9ce',10,None,pi/2)
def loft(m,c,S,col,flat=1):
    # S=[(x,半幅,下,上)] を側面からつなぐ
    V=[];F=[]
    for x,w,y0,y1 in S:V+=[(x,y0,-w),(x,y1,-w),(x,y1,w),(x,y0,w)]
    for i in range(len(S)-1):
        a,b=i*4,i*4+4
        for k in range(4):F.append((a+k,b+k,b+(k+1)%4,a+(k+1)%4))
    F+=[(0,1,2,3),tuple(len(V)-4+k for k in(3,2,1,0))];m.poly(c,V,F,col)
def carbody(m,L,w,h0,bel,cab,top):
    pass
m=M() # 小さな大衆車
B=[(-1.55,.58,.38,.62),(-1.48,.66,.26,.74),(-1.1,.72,.24,.84),(-.2,.74,.24,.84),(.75,.73,.24,.82),(1.25,.69,.24,.74),(1.50,.60,.28,.62),(1.56,.50,.36,.54)];loft(m,'gloss',B,W);C=[(-1.22,.60,.82,.86),(-.92,.56,.82,1.30),(-.55,.55,.82,1.40),(.05,.55,.82,1.39),(.38,.57,.82,1.28),(.82,.62,.80,.84)];loft(m,'glass',[(x,w_*.985+.01,a,b-.02) for x,w_,a,b in C],'#1c262c');loft(m,'gloss',[(-.86,.565,1.30,1.33),(-.55,.56,1.36,1.42),(.05,.56,1.36,1.41),(.32,.575,1.27,1.33)],W)
for s in(-1,1):
    for x,x2,y,y2 in((-.98,-.90,.83,1.28),(-.30,-.26,.83,1.38),(.80,.36,.83,1.29)):m.tube('gloss',(x,y,s*.62),(x2,y2,s*.56),.030,W,5)
    [wheel(m,x,s*.63,.29,.19) for x in(-.98,.98)];m.cyl('glow',(1.44,.58,s*.44),.115,.09,'#fff6dc',10,None,0,-pi/2);m.box('plain',(-1.53,.60,s*.46),(.05,.12,.12),'#b01c14',.01);m.tube('metal',(-.95,.80,s*.735),(.7,.80,s*.735),.012,'#d8dce0',4)
[m.box('metal',(x,.34,0),(.08,.09,1.22),'#d0d4d8',.03) for x in(-1.57,1.55)];m.box('plain',(1.585,.43,0),(.02,.09,.36),'#f0ede4');reg('car',m,1.05,1.45,18)
m=M() # 三輪の荷車
loft(m,'gloss',[(.35,.60,.30,1.45),(.62,.62,.28,1.50),(.95,.58,.28,1.42),(1.22,.50,.30,.86),(1.34,.40,.36,.72)],W);loft(m,'glass',[(.50,.63,.88,1.34),(.86,.61,.88,1.32),(1.10,.54,.88,.92)],'#1c262c');m.box('gloss',(-.55,.56,0),(1.75,.08,1.26),W,.02);[m.box('gloss',(-.55,.74,s*.61),(1.75,.32,.04),W) for s in(-1,1)];m.box('gloss',(-1.40,.74,0),(.04,.32,1.24),W);[wheel(m,-.75,s*.56,.25,.16) for s in(-1,1)];wheel(m,.95,0,.25,.16);m.box('plain',(-.55,.40,0),(1.6,.2,.8),DK)
for i in range(3):
    for k in range(2):
        x,z=-1.08+i*.54,-.29+k*.58;m.box('plain',(x,.70,z),(.48,.2,.5),WDL,.01);[m.bead('plain',(x-.15+(j%3)*.15,.83,z-.15+(j//3)*.15),.09,['#ee8420','#f2cf2c','#cf2f22'][i]) for j in range(9)]
[m.ball('glow',(1.27,.66,s*.33),.07,'#fff6dc',7) for s in(-1,1)];reg('ape',m,1.05,1.5,18)
m=M();loft(m,'gloss',[(-2.1,.86,.34,1.95),(-1.95,.90,.30,2.08),(1.05,.90,.30,2.06),(1.55,.86,.30,1.98),(2.02,.80,.32,1.12),(2.16,.72,.38,.92)],W);loft(m,'glass',[(1.12,.915,1.18,1.80),(1.52,.89,1.18,1.80),(1.90,.835,1.16,1.22)],'#1c262c');loft(m,'glass',[(1.50,.74,1.24,1.90),(1.62,.74,1.24,1.86),(2.02,.74,1.13,1.15)],'#1c262c');[m.box('plain',(-.45,.98,s*.905),(2.7,.16,.012),'#f4efe4') for s in(-1,1)]
for s in(-1,1):[wheel(m,x,s*.78,.34,.22) for x in(-1.35,1.35)];m.ball('glow',(2.08,.74,s*.58),.12,'#fff6dc',8)
[m.box('metal',(x,.40,0),(.09,.12,1.6),'#5a5f64',.03) for x in(-2.12,2.16)];reg('van',m,1.35,2.1,24)
m=M();loft(m,'gloss',[(-4.1,1.10,.42,2.5),(-3.95,1.20,.36,2.72),(3.75,1.20,.36,2.72),(4.08,1.12,.40,2.45),(4.16,1.06,.46,1.2)],W);[m.box('glass',(0,1.86,s*1.195),(7.3,.86,.03),'#1c262c') for s in(-1,1)];[m.box('gloss',(-3.0+i*1.2,1.86,s*1.21),(.10,.9,.02),W) for i in range(6) for s in(-1,1)];m.box('glass',(4.09,1.85,0),(.12,1.05,1.95),'#1c262c',.03,0,0,.08);[m.box('plain',(0,1.12,s*1.21),(8.0,.22,.012),'#f4efe4') for s in(-1,1)];m.box('plain',(-.6,2.80,0),(3.4,.16,1.5),'#e8e4da',.05)
for s in(-1,1):[wheel(m,x,s*1.05,.46,.28) for x in(-2.6,2.6)];[m.cyl('glow',(4.12,.86,s*.78),.13,.06,'#fff6dc',10,None,0,-pi/2)]
reg('bus',m,2.1,2.9,55)
# ---- 建物
def roofhip(m,w,d,y,h,ov=.35,gable=0):
    x,z=w/2+ov,d/2+ov;r=max(0,(x-z)) if not gable else x
    A,B,Cc,Dd=(-x,y,z),(x,y,z),(x,y,-z),(-x,y,-z);P,Q=(-r,y+h,0),(r,y+h,0);sl=math.hypot(z,h)
    m.quad('roof',A,B,Q,P,W,[(-x*.55,0),(x*.55,0),(r*.55,sl*.55),(-r*.55,sl*.55)]);m.quad('roof',Cc,Dd,P,Q,W,[(-x*.55,0),(x*.55,0),(r*.55,sl*.55),(-r*.55,sl*.55)])
    if gable:
        for s in(-1,1):V=[(s*w/2,y,-d/2),(s*w/2,y,d/2),(s*w/2,y+h*(d/2)/z,0)];m.poly('wall',V,[(0,2,1) if s>0 else (0,1,2)],W)
    else:
        m.poly('roof',[B,Cc,Q],[(0,1,2)],W);m.poly('roof',[Dd,A,P],[(0,1,2)],W)
    m.box('plain',(0,y-.05,0),(2*x,.10,2*z),'#efe4cf')
    m.tube('roof',P,Q,.11,W,6)
    if not gable:[m.tube('roof',a,b,.09,W,5) for a,b in((A,P),(Dd,P),(B,Q),(Cc,Q))]
def win(m,x,y,z,ry,w=.9,h=1.3,sh='paintS',box=0,arch=0):
    f=lambda p:tuple(rot([p],0,ry,0)[0]+np.array((x,y,z)));B=lambda c,p,d,col,b=0:m.box(c,f(p),d,col,b,ry)
    B('plain',(0,0,.02),(w+.22,h+.22,.08),'#f3ead6');B('glass',(0,0,.055),(w,h,.03),'#27363e');B('plain',(0,0,.075),(.05,h,.02),'#f7f2e6');B('plain',(0,h*.12,.075),(w,.05,.02),'#f7f2e6');B('plain',(0,-h/2-.12,.10),(w+.4,.08,.22),'#e4d8bf')
    if sh:
        for s in(-1,1):
            B('plain',(s*(w*.5+.33),0,.07),(.44,h+.08,.06),sh,.012);[B('plain',(s*(w*.5+.33),-h*.36+k*h*.18,.105),(.34,.05,.012),tuple(np.array(hx(sh))*.65)) for k in(0,2,4)]
    if box:
        B('plain',(0,-h/2-.02,.24),(w+.1,.18,.22),'#a5532f');p=f((0,-h/2+.12,.26))
        for i in range(9):q=f((R.uniform(-w/2,w/2),-h/2+.10+R.uniform(0,.14),.26+R.uniform(-.07,.09)));m.bead('leaf',q,R.uniform(.09,.13),R.choice(['#4c8a3a','#3f7a35','#e23b4e','#f06a86']))
def door(m,x,z,ry,col='#6a3f22',w=1.0,h=2.1,aw=0):
    f=lambda p:tuple(rot([p],0,ry,0)[0]+np.array((x,0,z)));B=lambda c,p,d,col,b=0:m.box(c,f(p),d,col,b,ry)
    B('plain',(0,h/2+.08,.03),(w+.34,h+.26,.10),'#e9ddc4');B('plain',(0,h/2,.08),(w,h,.05),col,.01);[B('plain',(s*w*.24,h*q,.11),(w*.34,h*.34,.02),tuple(np.array(hx(col))*.7)) for s in(-1,1) for q in(.27,.70)];B('plain',(0,.05,.35),(w+.5,.10,.6),'#cfc2a8')
def house(n,w,d,fl,rh,sh,gable=0,shop=0,balc=0,terr=0,r=None,pt=60,ch=1):
    m=M();fh=2.9;H=fl*fh+.2;m.box('wall',(0,H/2,0),(w,H,d),W);m.box('stone',(0,.3,0),(w+.12,.6,d+.12),'#cdbfa4')
    for s in(-1,1):[m.box('plain',(s*w/2,H/2,t*d/2),(.32,H,.32),'#eadfc8') for t in(-1,1)] if fl>2 else 0
    if fl>2:m.box('plain',(0,fh+.1,0),(w+.14,.14,d+.14),'#eadfc8')
    for f in range(fl):
        y=f*fh+1.65
        for sd,L,o,ry in((0,w,d/2,0),(1,w,d/2,pi),(2,d,w/2,pi/2),(3,d,w/2,-pi/2)):
            k=max(1,int((L-.8)/2.25))
            for i in range(k):
                u=(i-(k-1)/2)*(L-1.0)/max(1,k) if k>1 else 0;q=rot([(u,0,o)],0,ry,0)[0]
                if f==0 and sd==0 and (i==k//2 or shop):continue
                if f==0 and (i+sd)%2:continue
                if balc and f==1 and sd==0 and i==k//2:door_y=0
                win(m,q[0],y,q[2],ry,.85,1.35 if f else 1.15,sh,(f>0 and (i+f+sd)%3==0))
    if shop:
        m.box('plain',(0,1.35,d/2+.03),(w-.6,2.4,.10),'#3a2c22');[m.box('glass',(x,1.35,d/2+.09),((w-1.2)/3-.12,2.0,.04),'#3a4a4c') for x in(-(w-1.2)/3,(w-1.2)/3)];door(m,0,d/2+.04,0,'#4a6a5a');awning(m,-w/2+.2,w/2-.2,2.55,3.0,d/2+1.35,d/2+.08,W,int(w*1.3)|1);m.box('plain',(0,3.25,d/2+.10),(w*.6,.42,.08),'#2f4a44',.02)
    else:kk=max(1,int((w-.8)/2.25));door(m,(kk//2-(kk-1)/2)*(w-1)/kk if kk>1 else 0,d/2,0,R.choice(['#2f5a6a','#6a3f22','#3c6a4a']))
    if balc:
        by=fh+.35;m.box('plain',(0,by,d/2+.5),(w*.55,.12,1.0),'#e4d8bf',.02);[m.box('metal',(-w*.275+i*(w*.55/12),by+.5,d/2+.96),(.03,.9,.03),DK) for i in range(13)];m.box('metal',(0,by+.95,d/2+.96),(w*.55,.05,.05),DK);[m.box('metal',(s*w*.275,by+.95,d/2+.5),(.05,.05,.95),DK) for s in(-1,1)];[leafball(m,x,by+.25,d/2+.75,.22,'#4c8a3a',4,int(x*9)+50,.6,5) for x in(-w*.18,w*.18)];flowers(m,0,by+.4,d/2+.75,.4,['#e0418a','#f07ab0'],8)
    if terr:
        [m.box('wall',(0,H+.35,s*(d/2-.1)),(w,.7,.2),W) for s in(-1,1)];[m.box('wall',(s*(w/2-.1),H+.35,0),(.2,.7,d),W) for s in(-1,1)];m.box('plain',(0,H+.02,0),(w-.3,.05,d-.3),'#c98a62');[m.box('plain',(x*w*.26,H+1.2,z*d*.24),(.10,2.3,.10),WD) for x in(-1,1) for z in(-1,1)];[m.box('plain',(0,H+2.35,-d*.26+i*d*.075),(w*.6,.07,.07),WDL) for i in range(8)];leafball(m,-w*.1,H+2.5,0,1.0,'#5a8a3a',6,8,.5,6);flowers(m,-w*.1,H+2.75,0,1.0,['#c23a8a','#e0418a'],22);m.cyl('plain',(w*.34,H,-d*.32),.14,.45,'#b9603a',8);leafball(m,w*.34,H+.7,-d*.32,.4,'#3f7a35',5,3,.6,6)
    else:
        roofhip(m,w,d,H,rh,.4,gable)
        if ch:m.box('wall',(w*.24,H+rh*.75,-d*.2),(.55,rh*1.0,.55),W);m.box('plain',(w*.24,H+rh*1.25+.03,-d*.2),(.72,.10,.72),'#c98a62');m.lathe('roof',(w*.24,H+rh*1.25,-d*.2),[(.16,0),(.13,.38)],W,8)
    reg(n,m,r or min(w,d)*.5+.35,H+rh,pt);INFO[n]['w']=w;INFO[n]['d']=d
house('h1',5.2,5.0,1,1.5,'#3a7a94',pt=45);house('h2',6.4,5.6,2,1.7,'#3f7a5a',balc=1,pt=70);house('h3',7.2,6.4,3,1.8,'#8a3f2c',pt=95);house('shop',7.4,6.0,2,1.7,'#2f5a7a',shop=1,pt=80);house('terr',6.6,6.2,2,0,'#2f7a9a',terr=1,pt=78);house('long',10.5,6.2,2,2.0,'#4a6a3a',gable=1,pt=105,r=3.9)
# 役場(時計塔)
m=M();house('hall',12,8,2,2.0,'#7a3a2a',pt=170,r=5.2);m=T['hall'];H=13.2;m.box('wall',(0,H/2,2.6),(3.4,H,3.4),W);[m.box('plain',(s*1.7,H/2,2.6+t*1.7),(.36,H,.36),'#eadfc8') for s in(-1,1) for t in(-1,1)];[m.box('plain',(0,y,2.6),(3.9,.22,3.9),'#eadfc8',.05) for y in(9.6,H)]
for ry in(0,pi/2,pi,-pi/2):
    q=rot([(0,0,1.72)],0,ry,0)[0];m.lathe('plain',(q[0],11.4,q[2]+2.6),[(1.15,0),(1.15,.10)],'#f7f2e6',24,0,pi/2,0,0) if 0 else None;f=lambda p:tuple(rot([p],0,ry,0)[0]+np.array((0,11.4,2.6)));V=[f((cos(a)*1.15,sin(a)*1.15,1.80)) for a in[k/24*tau for k in range(24)]];m.poly('plain',V,[tuple(range(24))],'#f7f2e6');V=[f((cos(a)*1.28,sin(a)*1.28,1.76)) for a in[k/24*tau for k in range(24)]];m.poly('metal',V,[tuple(range(24))],'#c79a3a');[m.box('plain',f((cos(a)*.95,sin(a)*.95,1.82)),(.07,.07,.02),DK,0,ry) for a in[k/12*tau for k in range(12)]];m.tube('plain',f((0,0,1.84)),f((.0,.8,1.84)),.035,DK,4);m.tube('plain',f((0,0,1.84)),f((.5,.28,1.84)),.045,DK,4)
m.lathe('roof',(0,H+.1,2.6),[(2.75,0),(0,3.2)],W,4,0,0,0,pi/4);m.lathe('metal',(0,H+3.2,2.6),[(.12,0),(.12,.2),(.03,.3),(.02,1.2)],'#c79a3a',8);INFO['hall']['h']=16
# 教会
m=M();m.box('wall',(0,3.6,0),(7,7.2,12),W);m.box('stone',(0,.35,0),(7.2,.7,12.2),'#cdbfa4');V=[(-3.5,7.2,6),(3.5,7.2,6),(0,9.6,6)];m.poly('wall',V,[(0,1,2)],W);m.poly('wall',[(a,b,-c) for a,b,c in V],[(2,1,0)],W)
for s in(-1,1):
    q=[(s*3.95,6.9,6.3),(s*3.95,6.9,-6.3),(0,9.75,-6.3),(0,9.75,6.3)];uv=[(-3.4,0),(3.4,0),(3.4,2.6),(-3.4,2.6)];m.quad('roof',*(q if s>0 else (q[1],q[0],q[3],q[2])),W,uv)
    for z in(-4,-1.4,1.2,3.8):m.box('plain',(s*3.52,3.9,z),(.10,3.2,1.2),'#e9ddc4');m.box('glass',(s*3.57,3.9,z),(.06,2.9,.9),'#5a3a6a' if (z>0)^(s>0) else '#2f5a7a');m.box('stone',(s*3.7,2.4,z+1.3),(.5,4.8,.5),'#d9cdb6',.04,top=.8)
door(m,0,6.0,0,'#5a3218',2.0,3.4);f=[(cos(a)*1.15,7.0+sin(a)*1.15,6.06) for a in[k/20*tau for k in range(20)]];m.poly('plain',[(x*1.18,7+(y-7)*1.18,6.03) for x,y,_ in f],[tuple(range(20))],'#e9ddc4');m.poly('glass',f,[tuple(range(20))],'#7a4a8a');[m.tube('plain',(0,7,6.08),(cos(a)*1.1,7+sin(a)*1.1,6.08),.04,'#e9ddc4',4) for a in[k/8*tau for k in range(8)]]
m.lathe('wall',(0,7.6,-2.6),[(2.5,0),(2.5,2.6)],W,16,0);m.lathe('plain',(0,10.2,-2.6),[(2.7,0),(2.7,.2)],'#eadfc8',20,0);m.lathe('paint',(0,10.4,-2.6),[(2.5*cos(t),2.5*sin(t)) for t in[k/8*pi/2 for k in range(9)]],'#ffffff',24);m.lathe('plain',(0,12.8,-2.6),[(.5,0),(.5,.8),(.6,.85),(.0,1.4)],'#eadfc8',10);[m.box('glass',(cos(a)*2.42,9.0,-2.6-sin(a)*2.42),(.2,1.3,.6),'#27363e',0,a) for a in[(k+.5)/8*tau for k in range(8)]]
bx,bz=-4.9,4.4;m.box('wall',(bx,6.5,bz),(2.9,13,2.9),W);[m.box('plain',(bx,y,bz),(3.3,.22,3.3),'#eadfc8',.05) for y in(9.4,13)];[m.box('glass',(bx+dx*1.46,11.2,bz+dz*1.46),(1.2 if dz else .06,2.2,1.2 if dx else .06),'#1a2024') for dx,dz in((1,0),(-1,0),(0,1),(0,-1))];m.lathe('metal',(bx,10.7,bz),[(.5,0),(.4,.3),(.22,.8),(0,.9)],'#b8862e',12);m.lathe('roof',(bx,13.1,bz),[(2.35,0),(0,3.4)],W,4,0,0,0,pi/4);[m.box('metal',(x,y,z),d,'#c79a3a') for x,y,z,d in((bx,17.1,bz,(.08,1.3,.08)),(bx,17.25,bz,(.6,.08,.08)),(0,14.9,-2.6,(.08,1.4,.08)),(0,15.1,-2.6,(.6,.08,.08)))];reg('church',m,5.4,17,230)
# 風車、灯台、水そう塔
m=M();m.lathe('wall',(0,0,0),[(2.7,0),(2.1,7.2)],W,18);m.lathe('stone',(0,0,0),[(2.85,0),(2.75,.7)],'#cdbfa4',18,0,cap=0);m.lathe('roof',(0,7.2,0),[(2.45,0),(.9,2.0),(0,2.5)],W,18);door(m,0,2.55,0,'#2f5a7a');[win(m,cos(a)*2.35,4.6,-sin(a)*2.35,a+pi/2,.6,.9,None) for a in(-pi/2,.4,2.6)];m.cyl('plain',(0,7.7,1.6),.16,1.5,WD,8,None,pi/2)
for k in range(4):
    a=k*pi/2+.35;f=lambda u,v:(cos(a)*u-sin(a)*v,7.7+sin(a)*u+cos(a)*v,3.0);m.tube('plain',f(0,0),f(4.6,0),.07,WD,5);m.poly('plain',[f(.9,0),f(4.5,0),f(4.5,.95),f(.9,.95)],[(0,1,2,3),(3,2,1,0)],'#f4ecd8');[m.tube('plain',f(u,0),f(u,.95),.03,WD,4) for u in(.9,1.8,2.7,3.6,4.5)];m.tube('plain',f(.9,.95),f(4.5,.95),.03,WD,4)
m.ball('metal',(0,7.7,3.1),.28,'#8a6a3a',8);reg('mill',m,3.1,12,120)
m=M();m.lathe('stone',(0,0,0),[(3.1,0),(3.0,1.0)],'#cdbfa4',20,0);
for i in range(5):r0,r1=2.1-i*.17,2.1-(i+1)*.17;m.lathe('plain',(0,1+i*2.1,0),[(r0,0),(r1,2.1)],'#c8382a' if i%2 else '#f6f1e6',20,cap=0)
m.lathe('plain',(0,11.5,0),[(1.25,0),(1.75,.3),(1.75,.5)],'#f6f1e6',20,0);[m.tube('metal',(cos(a)*1.65,12,sin(a)*1.65),(cos(a)*1.65,12.7,sin(a)*1.65),.03,DK,4) for a in[k/12*tau for k in range(12)]];m.tor('metal',(0,12.7,0),1.65,.035,DK,20,5);m.lathe('glow',(0,12,0),[(.85,0),(.85,1.5)],'#ffeeb8',12,0);[m.tube('plain',(cos(a)*.92,12,sin(a)*.92),(cos(a)*.92,13.5,sin(a)*.92),.05,DK,4) for a in[k/6*tau for k in range(6)]];m.lathe('plain',(0,13.5,0),[(1.2,0),(.9,.5),(.3,1.05),(.12,1.1),(0,1.6)],'#c8382a',16);door(m,0,2.0,0,'#2f5a7a',.9,2.0);reg('light',m,3.3,15,150)
m=M();[m.tube('plain',(x*1.5,0,z*1.5),(x*1.1,5.2,z*1.1),.13,WD,6) for x in(-1,1) for z in(-1,1)];[m.tube('plain',(x*1.4,1,z*1.4),(z*1.2,4.2,-x*1.2),.06,WD,4) for x,z in((1,1),(-1,1),(1,-1),(-1,-1))];m.box('plain',(0,5.25,0),(3,.14,3),WD);m.lathe('plain',(0,5.3,0),[(1.45,0),(1.52,1.2),(1.45,2.5)],WDL,16);[m.lathe('metal',(0,5.3,0),[(1.55,y),(1.55,y+.08)],DK,16,cap=0) for y in(.4,1.2,2.0)];m.lathe('roof',(0,7.8,0),[(1.75,0),(0,1.2)],W,14);reg('tank',m,1.9,9,45)
# 石垣
m=M();m.box('stone',(0,.42,0),(2.4,.84,.42),'#d2c5aa',.05);m.box('stone',(0,.88,0),(2.5,.12,.54),'#e2d6bc',.03);reg('wall',m,.95,1,6)
# ---- 書き出し
def main():
    out=b'';J={}
    for n,m in T.items():
        L=[]
        for c,(P,N,U,C) in m.t.items():
            P,N,U,C=[np.array(x,'<f4') for x in(P,N,U,C)];K=np.concatenate([P.round(4),N.round(2),U.round(3),C.round(3)],1);u,ix=np.unique(K,axis=0,return_inverse=True);ix=ix.reshape(-1);v=len(u);assert v<65535
            b=u[:,:3].astype('<f4').tobytes()+np.concatenate([np.clip(u[:,3:6]*127,-127,127),np.zeros((v,1))],1).astype('i1').tobytes()+u[:,6:8].astype('<f4').tobytes()+np.concatenate([np.clip(u[:,8:11]**(1/2.2)*255,0,255),np.full((v,1),255)],1).astype('u1').tobytes()+ix.astype('<u2').tobytes();b+=b'\0'*(-len(b)%4)
            L.append(dict(c=c,v=v,i=len(ix),at=len(out)));out+=b
        J[n]=dict(**INFO[n],g=L,tri=sum(q['i'] for q in L)//3)
    open('pub/m/town.bin','wb').write(out);json.dump(J,open('pub/m/town.json','w'),separators=(',',':'));print(len(out)//1024,'KB',' '.join(f"{k}:{v['tri']}" for k,v in J.items()))
main()
