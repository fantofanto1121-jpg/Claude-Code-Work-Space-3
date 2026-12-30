# 1階ずつ積むビルの部品。正面と側面が見える向き
import sys;sys.path.insert(0,'/home/claude/b')
from pro import *
from math import sin,cos,pi
import math,os,random
O='/home/claude/tall/b/o/';YAW=math.radians(30);EL=math.radians(13);PPU=100*float(os.environ.get('Z',1));W,D,H=1.55,1.55,.62 # 半分の大きさ
def rs(s=24):base(int(os.environ.get('S',s)),.0,'Medium High Contrast');bpy.context.scene.cycles.max_bounces=4
def light():world('#cfe2f4','#c8b8a0',.85);d=Vector((sin(-YAW)*-1,-cos(YAW),0));sun((math.radians(50),math.radians(8),math.radians(-62)),3.4,.06,'#fff0d8')
def cm(o,w,h,p,cz=0):c=Vector((0,0,cz));cam(c+Vector((sin(YAW)*20*cos(EL),-cos(YAW)*20*cos(EL),20*sin(EL))),c,ortho=h/PPU if p!='hook' else o);shot(O+p+'.png',w,h,True)
_bx=box
box=lambda p,s,m=None,b=.012,rot=(0,0,0):_bx(p,(s[0]*2,s[1]*2,s[2]*2),m,b,rot)
R=random.Random
def faces(f):# 正面(-y)と右側面(+x)に同じ飾りを付ける
    f(lambda u,z,o=0:(u,-D-o,z),lambda w,t,h:(w,t,h),0);f(lambda u,z,o=0:(W+o,u,z),lambda w,t,h:(t,w,h),1)
B=lambda p,s,m,b=.012:box(p,(s[0]*2,s[1]*2,s[2]*2) if DBL else s,m,b)
DBL=False
GL=lambda r:mat('#2a4a62',.08,metal=.55,coat=.8) if r.random()<.72 else mat('#ffd890',.3,emit=1.3)
def brick(k,r):
    c=['#a8482e','#a8482e','#b0522f'][k%3];br=mat(c,.85,bump=.5,scale=30,col2='#8a3a26',noise=14);st_=mat('#e6d8bc',.7);dk=mat('#2a2420',.6);gr=mat('#2f5a46',.5)
    box((0,0,-.02),(W,D,H-.02),br,.01);box((0,0,H-.05),(W+.05,D+.05,.05),st_,.015)
    def f(P,S,s):
        for i in range(3):
            u=(i-1)*1.0;box(P(u,.0,.0),S(.33,.03,.40),st_,.01);box(P(u,.0,.02),S(.27,.03,.34),GL(r),.005);box(P(u,.0,.045),S(.27,.012,.014),st_,.002);box(P(u,.0,.045),S(.014,.012,.34),st_,.002);box(P(u,-.42,.05),S(.38,.06,.035),st_,.01)
            if k==1:box(P(u,-.30,.10),S(.32,.05,.07),mat('#7a4a2c',.8),.01);[ball(P(u+(j-2)*.13,-.20,.10),(.09,.08,.09),mat(['#4f8a3a','#d84a5a','#5a9a40','#f0c040'][r.randrange(4)],.8),seg=10) for j in range(5)]
            if k==2 and i!=1 and s==0:box(P(u,-.10,.16),S(.20,.14,.14),mat('#d8d8d4',.5),.02);ring(P(u,-.10,.31),.10,.012,dk,(pi/2,0,0))
        if k==2 and s==0:# 非常ばしご
            box(P(0,-.46,.22),S(.55,.20,.02),dk,.004);[box(P(-.52+j*.13,-.30,.41),S(.008,.008,.16),dk,0) for j in range(9)];box(P(0,-.14,.41),S(.55,.012,.012),dk,0)
    faces(f)
def glass(k,r):
    st_=mat('#c8d0d8',.3,metal=.9);wh=mat('#eef2f4',.4)
    box((0,0,-.02),(W-.05,D-.05,H-.02),mat('#20405a',.2,metal=.6),.01);box((0,0,H-.04),(W+.04,D+.04,.045),wh,.01);box((0,0,-H+.03),(W+.02,D+.02,.03),wh,.01)
    def f(P,S,s):
        n=6
        for i in range(n):
            u=(i-(n-1)/2)*(2*W/n);t=r.random();m=mat(['#3a7a9c','#4a90b0','#2f6a8c','#5aa0bc'][r.randrange(4)],.06,metal=.75,coat=1) if t<.86 else mat('#ffe2a0',.3,emit=1.2)
            if k==1 and i in(2,3):box(P(u,0,-.10),S(W/n-.02,.02,H-.10),mat('#ffe2a0',.3,emit=.9),.004);continue
            box(P(u,0,-.03),S(W/n-.018,.02,H-.09),m,.004)
        for i in range(n+1):box(P((i-n/2)*(2*W/n),0,.02),S(.016,.035,H),st_,.004)
        if k==1:box(P(0,-H+.12,.24),S(.56,.24,.03),wh,.008);box(P(0,-H+.30,.47),S(.56,.012,.15),mat('#9cd0e0',.05,trans=.6,coat=1),.004);[ball(P(-.4+j*.2,-H+.22,.36),(.10,.09,.12),mat('#4f9a4a',.8),seg=10) for j in range(5)]
        if k==2:box(P(0,.0,.05),S(W,.02,.05),st_,.004)
    faces(f)
def deco(k,r):
    cr=mat('#f0e2c0',.55,coat=.2);gn=mat('#2f7a68',.3,coat=.8);go=mat('#d8a440',.25,metal=1)
    box((0,0,-.02),(W-.04,D-.04,H-.02),cr,.01);box((0,0,H-.05),(W+.03,D+.03,.05),gn,.01);box((0,0,H-.11),(W+.01,D+.01,.014),go,.003)
    def f(P,S,s):
        for i in range(4):
            u=(i-1.5)*.78;box(P(u,-.02,0),S(.22,.02,.46),gn,.01);box(P(u,.02,.015),S(.17,.02,.36),GL(r),.004);[box(P(u,-.12+j*.24,.035),S(.17,.008,.010),go,0) for j in range(2)]
            if k==1:cyl(P(u,-.44,.03),.12,.03,go,.004,((0,pi/2,0) if s else (pi/2,0,0)))
        for i in range(5):u=(i-2)*.78*.98;box(P(u,0,.05),S(.055,.07,H),cr,.012);box(P(u,0,.125),S(.018,.012,H-.08),go,.003)
        if k==2:[box(P(0,-.50+j*.05,.09-j*.012),S(1.0-j*.16,.05,.022),gn if j%2 else go,.004) for j in range(3)]
    faces(f)
def wood(k,r):
    wd=mat('#6a4028',.6,wood=True,col2='#4a2a18',noise=1.4);pl=mat('#f4ecdc',.85);ti=mat('#3a4450',.55,coat=.3,bump=.2,scale=20);pa=mat('#fff0cc',.6,emit=.75);rd=mat('#b8382a',.5)
    box((0,0,-.05),(W-.16,D-.16,H-.05),pl,.01)
    def f(P,S,s):
        for i in range(4):
            u=(i-1.5)*.70;lit=r.random()<.6;box(P(u,-.12,-.12),S(.29,.02,.33),pa if lit else mat('#d8ccb4',.7),.004);[box(P(u+(j-1)*.19,-.12,-.10),S(.009,.012,.33),wd,0) for j in range(3)];[box(P(u,-.34+j*.16,-.10),S(.29,.012,.009),wd,0) for j in range(4)]
        for i in range(5):box(P((i-2)*.70,-.05,-.10),S(.045,.05,H-.06),wd,.008)
        box(P(0,.28,-.10),S(W-.12,.05,.05),wd,.008);box(P(0,-H+.05,-.02),S(W-.02,.13,.035),wd,.008)
        if k>=1:[box(P(-1.3+j*.2,-H+.20,.10),S(.013,.013,.12),rd if k==1 else wd,0) for j in range(14)];box(P(0,-H+.33,.10),S(1.42,.020,.020),rd if k==1 else wd,.004)
        if k==2:[(ball(P((i-1)*.85,.06,.16),(.11,.11,.14),mat('#f05a38',.5,emit=1.0),seg=16),cyl(P((i-1)*.85,.21,.16),.05,.03,mat('#1c1814',.6),.004)) for i in range(3)]
    faces(f)
    # ひさし
    for z,e in((H-.17,.10),):
        V=[(-W-e,-D-e,z),(W+e,-D-e,z),(W+e,D+e,z),(-W-e,D+e,z),(-W+.14,-D+.14,z+.17),(W-.14,-D+.14,z+.17),(W-.14,D-.14,z+.17),(-W+.14,D-.14,z+.17)];me=D_.meshes.new('r');me.from_pydata(V,[],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0)]);me.materials.append(ti);o=D_.objects.new('r',me);bpy.context.collection.objects.link(o)
        for i in range(15):u=-W+.0+i*(2*W/14);tube([(u,-D-e+.0,z+.025),(u*.93,-D+.14,z+.19)],.025,ti);tube([(W+e,u,z+.025),(W-.14,u*.93,z+.19)],.025,ti)
import bpy as _b;D_=_b.data
ST=[brick,glass,deco,wood]
def roof(i):
    r=R(5);[brick,glass,deco,wood][i](0,r);z=H
    if i==0:box((0,0,z+.08),(W+.10,D+.10,.09),mat('#e6d8bc',.7),.02);w=mat('#8a5a34',.8,wood=True,col2='#6a4024');cyl((.3,.2,z+.95),.55,.95,w,.01);[cyl((.3+cos(a)*.4,.2+sin(a)*.4,z+.35),.04,.7,mat('#2a2420',.6),.004) for a in(.8,2.4,4,5.5)];lathe([(0,.42),(.62,0),(.55,0)],mat('#5a6068',.5),(.3,.2,z+1.42));[ring((.3,.2,z+.6+j*.35),.555,.018,mat('#2a2420',.5)) for j in range(3)]
    if i==1:box((0,0,z+.10),(.9,.9,.12),mat('#e4e8ec',.5),.02);cyl((0,0,z+.25),.85,.05,mat('#4a5058',.6),.01);ring((0,0,z+.28),.66,.03,mat('#ffffff',.5));[box((x,0,z+.285),(.05,.34,.006),mat('#ffffff',.5),0) for x in(-.2,.2)];box((0,0,z+.285),(.2,.05,.006),mat('#ffffff',.5),0);cyl((-1.1,1.1,z+.7),.025,1.4,mat('#c8d0d8',.3,metal=1),.004);ball((-1.1,1.1,z+1.42),(.06,.06,.06),mat('#ff4030',.3,emit=4))
    if i==2:g=mat('#2f7a68',.3,coat=.8);go=mat('#d8a440',.25,metal=1);c=mat('#f0e2c0',.55);[box((0,0,z+.14+j*.30),(1.25-j*.27,1.25-j*.27,.15),c if j%2==0 else g,.012) for j in range(4)];[box((0,0,z+.28+j*.30),(1.29-j*.27,1.29-j*.27,.018),go,.003) for j in range(4)];lathe([(.36,0),(.26,.5),(.10,1.0),(.02,1.7),(0,1.8)],go,(0,0,z+1.18))
    if i==3:
        ti=mat('#3a4450',.55,coat=.3);e=.28;V=[(-W-e,-D-e,z-.06),(W+e,-D-e,z-.06),(W+e,D+e,z-.06),(-W-e,D+e,z-.06),(-.9,0,z+1.05),(.9,0,z+1.05)];me=D_.meshes.new('r');me.from_pydata(V,[],[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4)]);me.materials.append(ti);o=D_.objects.new('r',me);bpy.context.collection.objects.link(o);go=mat('#e0b040',.25,metal=1);box((0,0,z+1.08),(1.0,.08,.08),ti,.02)
        for sx in(-1,1):tube([(sx*.95,0,z+1.1),(sx*1.08,0,z+1.3),(sx*.98,0,z+1.5)],.06,go,taper=None)
        for i_ in range(17):u=-W-e+.1+i_*((2*W+2*e-.2)/16);tube([(u,-D-e,z-.03),(max(-.9,min(.9,u*.62)),0,z+1.06)],.03,ti)
def base_(i):
    r=R(9);[brick,glass,deco,wood][i](0,r);box((0,0,-H-.05),(W+.35,D+.35,.06),mat('#b8b4ac',.8),.02)
    d=mat(['#2f5a46','#c8d0d8','#d8a440','#b8382a'][i],.35,metal=[0,.9,1,0][i]);box((0,-D-.05,-.12),(.42,.06,.50),mat('#1c2024',.3),.01);[box((x,-D-.10,-.14),(.18,.03,.44),d,.01) for x in(-.2,.2)];box((0,-D-.22,.42),(.62,.26,.05),d,.02)
def go(a):
    p,k=a.split('_');k=int(k);rs()
    if p=='rf':roof(k);light();cm(5.6,round(5.2*PPU),round(5.6*PPU),a,H*.0+1.05);return
    if p=='bs':base_(k);light();cm(5.4,round(5.4*PPU),round(3.0*PPU),a);return
    ST[int(p[1])](k,R(k*7+int(p[1])*3+1));light();cm(4.6,round(4.6*PPU),round(3.0*PPU),a)
def hook():
    rs();y=mat('#f0b020',.4,coat=.6);st_=mat('#8a9098',.3,metal=1);box((0,0,.75),(.20,.12,.22),y,.04);cyl((0,-.13,.75),.11,.04,st_,.01,(pi/2,0,0));tube([(0,0,.55),(0,0,.36),(.14,0,.20),(.12,0,.02),(-.04,0,-.04),(-.15,0,.05)],.055,st_);light();cm(2.4,240,240,'hook',.4)
def sky(k):# 遠くの街並み
    rs(20);r=R(k+3);QD=[[],[]];col=[['#c8b49c','#b89a84','#d8c8b0','#a8907c','#c4a48c'],['#8ea4b4','#9cb0bc','#8898a8','#a8b8c0']][k]
    for row in range(3 if k==0 else 2):
        x=-13
        while x<13:
            w=r.uniform(.35,.95);h=r.uniform(.5,2.2)*(1.25 if k else 1)*(1+.3*row);m=mat(col[r.randrange(len(col))],.8);y=row*2.4;box((x+w,y,h),(w,.7,h),m,.02)
            for i in range(int(h*2/.36)):
                for j in range(int(w*2/.30)):
                    if r.random()<.8:QD[0 if r.random()<.12 else 1].append((x+.17+j*.30,y-.712,.25+i*.36))
            if r.random()<.3:box((x+w,y,h*2+.12),(w*.4,.3,.14),m,.01)
            elif r.random()<.25:cyl((x+w,y,h*2+.3),.02,.6,mat('#5a6068',.5),0)
            x+=w*2+r.uniform(-.05,.18)
    for q,m in zip(QD,(mat('#ffe0a0',.5,emit=.8),mat('#5a6a7a',.3,metal=.4))):
        V=[];Fc=[]
        for X,Y,Z in q:n=len(V);V+=[(X-.07,Y,Z-.10),(X+.07,Y,Z-.10),(X+.07,Y,Z+.10),(X-.07,Y,Z+.10)];Fc.append((n,n+1,n+2,n+3))
        me=D_.meshes.new('w');me.from_pydata(V,[],Fc);me.materials.append(m);o=D_.objects.new('w',me);bpy.context.collection.objects.link(o)
    if k==0:[ball((r.uniform(-13,13),-1.2+r.uniform(-.3,.3),.15),(r.uniform(.25,.5),.3,r.uniform(.25,.42)),mat(['#5a8a44','#4f7f3e','#6a9a4c'][r.randrange(3)],.9,bump=.6,scale=9),seg=20) for _ in range(46)]
    world('#dcecf8','#d8c8b0',.9);sun((math.radians(50),math.radians(8),math.radians(-50)),3,.06,'#fff0d8');cam((0,-30,4.2),(0,0,2.9),ortho=6.6);shot(O+f'sk{k}.png',1600,520,True)
for a in(sys.argv[1:] or[f's{i}_{k}' for i in range(4) for k in range(3)]+[f'rf_{i}' for i in range(4)]+[f'bs_{i}' for i in range(4)]+['hook','sk0','sk1']):
    if a=='hook':hook()
    elif a[:2]=='sk':sky(int(a[2]))
    else:go(a)
