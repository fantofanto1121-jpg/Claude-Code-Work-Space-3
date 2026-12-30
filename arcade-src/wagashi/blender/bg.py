# 四季の庭と、菓子を入れる箱
import sys;sys.path.insert(0,'/home/claude/b');sys.path.insert(0,'/home/claude/peak/b')
from pro import *
from math import sin,cos,pi
from mathutils import noise as NZ
from land import leaftree,inst,rk
O='/home/claude/wagashi/b/o/'
S_=[dict(leaf=('#e88aa4','#f4b0c4','#fbd4de'),gr=('#5f8a3a','#86a84a'),sky=('#9cc8ee','#dfe6f2'),sun=('#fff0dc',3.6),hill='#8aa07a'),
dict(leaf=('#2f6a28','#4a8a34','#74a844'),gr=('#3f7a30','#5f9a3c'),sky=('#5fb0ea','#d4ecf4'),sun=('#fffbe8',4.6),hill='#5f8a6a'),
dict(leaf=('#a82a18','#d0481c','#e88a28'),gr=('#7a7a34','#a08a3c'),sky=('#e0b890','#f8dcb0'),sun=('#ffc888',4.0),hill='#a07a50'),
dict(leaf=('#d8e2ec','#eef3f8','#ffffff'),gr=('#e4ecf4','#f8fafc'),sky=('#b4c6da','#e6e6ee'),sun=('#f4ecf0',2.6),hill='#c0ccd8')]
def garden(k):
    c=S_[k];base(int(os.environ.get('S','56')),.25,'Medium High Contrast');R=random.Random(k+3);world(c['sky'][0],c['sky'][1],1.0);sun((.72,-.5,.3),c['sun'][1],.06,c['sun'][0])
    # 空と遠い丘
    box((0,46,8),(90,.2,40),mat(c['sky'][1],1,emit=.75),0)
    for i in range(7):ball((-24+i*8+R.uniform(-2,2),34+R.uniform(-3,3),-1.5),(9,5,4.2+R.uniform(0,2.4)),mat(c['hill'],1,bump=.8,scale=1.4))
    # 苔庭
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=160,y_subdivisions=160,size=44,location=(0,20,0));g=bpy.context.object
    for v in g.data.vertices:v.co.z=NZ.noise(Vector((v.co.x*.22,v.co.y*.22,k)))*.55+NZ.noise(Vector((v.co.x*1.3,v.co.y*1.3,k)))*.06
    g.data.materials.append(mat(c['gr'][0],1,bump=.8,scale=9,col2=c['gr'][1]))
    for p in g.data.polygons:p.use_smooth=True
    # 飛び石、池
    st=mat('#8a8c88' if k!=3 else '#d8dfe6',.8,bump=.5,scale=5,col2='#6e706c' if k!=3 else '#f4f7fa')
    for i in range(7):cyl((-.6+sin(i*1.1)*.9,5.2+i*1.7,.28),.62-.03*i,.14,st,.05,v=20)
    cyl((4.6,11,.10),3.0,.30,mat('#24483f' if k!=3 else '#5a7488',.04,coat=1),.02,v=64);[rk((4.6+cos(a)*3.1,11+sin(a)*3.1,.22),R.uniform(.28,.55),'#7a7c78' if k!=3 else '#e6ecf2',int(a*10),'#55584f') for a in[i*.42 for i in range(15)]]
    # 木
    T=[leaftree(c['leaf'],1,q,'b',5200,.055) for q in(3,8)];[setattr(t,'hide_render',True) for t in T]
    for x,y,s in((-5.2,10,2.0),(5.6,16,2.1),(-8.5,17,2.2),(1.2,22,1.9),(10,20,2.3),(-2.8,25,2.0),(-13,24,2.4),(15,26,2.4)):q=inst(T[R.randrange(2)],(x,y,0),s,R.random()*6);q.hide_render=False
    for i in range(16):
        x=R.uniform(-12,12);y=R.uniform(8,20)
        if abs(x+.4)<2 or(1<x<8.2 and 7.6<y<14.4):continue
        s=R.uniform(.5,1.1);ball((x,y,s*.35),(s,s*.9,s*.72),mat('#3f6a30' if k in(0,1) else '#5a6a30' if k==2 else '#eef3f8',1,bump=1,scale=7,col2='#5f8a3c' if k<2 else '#8a7a38' if k==2 else '#ffffff'))
    # 石灯籠
    L=(-2.9,8.4,.1);q=mat('#9a9c96',.85,bump=.6,scale=6,col2='#787a74');f=lambda z,r,h,r2=None,v=6:cyl((L[0],L[1],L[2]+z),r,h,q,.03,r2=r2,v=v);f(.12,.52,.24);f(.75,.17,1.1,v=20);f(1.36,.42,.18,.50);f(1.66,.30,.46);f(2.02,.72,.28,.18);f(2.24,.12,.22,.03,16);box((L[0],L[1]-.27,L[2]+1.66),(.22,.04,.26),mat('#ffd080',.5,emit=3),.01)
    if k==3:cyl((L[0],L[1],L[2]+2.18),.60,.10,mat('#ffffff',.8,sss=.2),.05,r2=.24)
    # 竹垣
    bm=mat('#a8925a',.6,bump=.2,scale=20,col2='#8a7440');[cyl((-16+i*.42,28.5,.9),.07,1.9,bm,.0,v=8) for i in range(78)];[cyl((0,28.4,z),.06,33,bm,0,(0,pi/2,0),v=8) for z in(.6,1.4)]
    # 縁側と柱
    wd=mat('#a86c3c',.32,wood=True,col2='#7a4826',coat=.35);[box((-9+i*1.0,-2.6,.42),(.985,12.6,.12),wd,.012) for i in range(19)];dk=mat('#4a2c1a',.5,wood=True,col2='#331c10');box((0,3.72,.30),(20,.16,.34),dk,.02)
    for x in(-5.4,5.4):box((x,3.2,3.4),(.30,.30,6.2),dk,.02)
    box((0,3.2,6.5),(20,.3,.36),dk,.02);sh=mat('#fbf6ea',.9,sss=.3,emit=.10);box((0,3.25,8.75),(22,.2,4.2),mat('#e6d8bc',.95,bump=.15,scale=30),0);box((0,3.1,7.5),(22,.16,.10),dk,.01);[box((-10+i*.5,3.1,7.1),(.05,.10,.75),dk,.005) for i in range(41)]
    for s in(-1,1):
        for X in(7.0,9.6):
            box((s*X,3.0,3.5),(2.5,.04,5.8),sh,0);[box((s*X-1.25+j*.625,2.96,3.5),(.05,.05,5.8),dk,.005) for j in range(5)];[box((s*X,2.96,.7+j*.7),(2.5,.05,.05),dk,.005) for j in range(9)]
    area((0,-6,8),(0,3,1),500,6,'#fff0dc');C=cam((0,-7.2,3.6),(0,10,3.0),lens=34);C.data.dof.use_dof=True;C.data.dof.focus_distance=7.5;C.data.dof.aperture_fstop=.55;C.data.sensor_fit='HORIZONTAL';shot(O+f'bg{k}.png',1500,1500,False)
def boxes():
    K=[('#d8b078','#c49658','#f4e8cc',dict(wood=1)),('#15110f','#2a1410','#2e1a16',dict(coat=1)),('#a81c18','#7a120f','#3a0e0c',dict(coat=1)),('#6a7a3a','#8a9a4c','#e8e4c8',dict(wood=1)),('#e8ecec','#c8d4d8','#dfe8ea',dict(coat=1)),('#6fa898','#4f8a7c','#e4efe8',dict(coat=1)),('#1c2f55','#2c4678','#e6e0d0',dict(coat=.6)),('#d8a838','#a87818','#4a2a14',dict(metal=1))]
    for i,(a,b,bk,o) in enumerate(K):
        base(40,.1,'Medium High Contrast');r=.22 if o.get('metal') else .16 if o.get('coat') else .5;M=mat(a,r,coat=o.get('coat',0),metal=o.get('metal',0),wood=bool(o.get('wood')),col2=b if o.get('wood') else None,bump=.06 if o.get('metal') else 0,scale=30);B=mat(bk,.9,bump=.12,scale=30)
        box((0,.9,3.15),(5.3,.1,6.5),B,0);t=.26
        for s in(-1,1):box((s*(2.5+t/2),0,3.1),(t,1.8,6.45),M,.05)
        box((0,0,-t/2),(5+2*t,1.8,t),M,.05);q=mat('#e0b040',.2,metal=1)
        if i in(1,2,6):
            for s in(-1,1):box((s*(2.5+t/2),-.905,3.1),(.045,.012,6.2),q,0)
            box((0,-.905,-t/2),(5.2,.012,.045),q,0)
        if i in(1,2,5,7):[box((s*(2.5+t/2),-.90,z),(t+.03,.05,.34),q if i!=5 else mat('#e8d8a8',.3,coat=1),.02) for s in(-1,1) for z in(0.02,6.15)]
        if i==3:
            for s in(-1,1):[cyl((s*(2.5+t/2),-.9,.5+z*1.1),.15,.05,mat('#4f5f28',.5),.02,v=20) for z in range(6)]
        if i==6:[box(((-2.3+j*.42),-.905,-t/2),(.21,.014,.12),mat('#f0ead8',.5),0) for j in range(12)]
        if i==4:[tube([(s*(2.5+t/2),-.91,.4+j*.5),(s*(2.5+t/2)+.07*(-1)**j,-.91,.65+j*.5),(s*(2.5+t/2),-.91,.9+j*.5)],.014,mat('#3a6a9a',.3)) for s in(-1,1) for j in range(11)]
        world('#f0ece4','#b8a890',.8);area((-3,-7,9),(0,0,3),700,4,'#fff4e0');area((4,-7,1),(0,0,3),220,5,'#e8f0ff');area((0,-3,9.5),(0,0,2),260,3,'#fff6e6');spr(O+f'bx{i}.png',5.7,6.9,3.13,130,0)
for a in sys.argv[1:]:boxes() if a=='b' else garden(int(a))
