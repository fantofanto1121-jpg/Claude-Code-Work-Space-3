# 和菓子11種。正面から見た丸い絵
import sys;sys.path.insert(0,'/home/claude/b')
from pro import *
from math import sin,cos,pi
from mathutils import noise as NZ
O='/home/claude/wagashi/b/o/'
def rs(s=64):base(int(os.environ.get('S',s)),.05,'Medium High Contrast')
def light():world('#e8eef4','#c8b8a0',.95);area((-2.5,-7,5),(0,0,0),520,4,'#fff6e8');area((4,-6,-2),(0,0,0),140,5,'#dfe8ff');area((0,-8,0),(0,0,0),160,6,'#ffffff')
def out(n,R=1.0):light();spr(O+f's{n}.png',2.12*R,2.12*R,0,240/R,0)
def sph(r,fl,m,f=None,sub=6,y=0):
    """つぶれた玉。f(方向)->半径の倍率"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1);o=bpy.context.object
    for v in o.data.vertices:
        d=v.co.normalized();k=f(d) if f else 1;v.co=Vector((d.x*r*k,d.y*r*fl*k,d.z*r*k))
    o.location.y=y;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def konpeito():
    rs();R=random.Random(4);P=[]
    for i in range(22):a=i*2.39996;z=1-2*(i+.5)/22;q=math.sqrt(1-z*z);P.append(Vector((cos(a)*q,sin(a)*q,z)))
    f=lambda d:.80+.20*max(0,max(d.dot(p) for p in P)*6-5.0)**1.0;sph(.98,.95,mat('#f4a0b4',.32,sss=.5,coat=.3,bump=.08,scale=30),f);out(0)
def candy():
    rs();m=mat('#fdf6ea',.12,coat=1,sss=.2);sph(.98,.95,m);cs=('#d8344a','#2f8f7a','#e8a82a')
    for k in range(6):
        c=mat(cs[k%3],.12,coat=1);a=k/6*2*pi;pts=[]
        for i in range(25):t=i/24*pi;b=a+t*.75;pts.append((sin(t)*cos(b)*.985,cos(t)*-.94,sin(t)*sin(b)*.985))
        tube(pts,.052,c,taper=None)
    out(1)
def kohaku():
    rs(90);m=mat('#38a8c8',.14,trans=.75,ior=1.35,coat=.6,sss=.2);R=random.Random(8)
    P=[Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized() for _ in range(26)]
    f=lambda d:min(1.0,min(.905/max(.05,d.dot(p)) if d.dot(p)>.6 else 9 for p in P));sph(.99,.9,m,f,5)
    for i in range(5):a=i*1.26+.4;box((cos(a)*.35,-.1+i*.05,sin(a)*.38),(.10,.10,.10),mat(('#f0a0c0','#f8e08a','#ffffff')[i%3],.4,emit=.3),.02,(a,a*2,0))
    out(2)
def ichigo():
    rs();M=mat('#fbf4ee',.72,sss=.4,bump=.10,scale=12);sph(.98,.72,M,lambda d:1+.012*NZ.noise(d*3))
    # 切り口: いちごとあん
    cyl((0,-.60,0),.72,.12,mat('#5a2430',.7,bump=.3,scale=14),.05,(pi/2,0,0));RD_=mat('#dc2430',.2,coat=1,sss=.25);sph(.56,.62,RD_,lambda d:(1-.30*max(0,-d.z)**1.4)*(1-.10*max(0,d.z)**3),6,-.62);R=random.Random(1)
    for i in range(34):
        t=i*2.4;r=.50*math.sqrt((i+.5)/34);x,z=cos(t)*r,sin(t)*r-.02;q=1-.30*max(0,-z/.56)**1.4
        if abs(x)>.50*q or z<-.32:continue
        y=-.62-.62*.56*math.sqrt(max(.03,1-(x/.56/q)**2-(z/.56/q)**2))*q;ball((x,y,z),(.016,.012,.026),mat('#f8d878',.4))
    for i in range(7):a=i/7*2*pi+.2;ball((cos(a)*.15,-.86,.40+sin(a)*.10),(.15,.03,.055),mat('#5f9a34',.5),(0,-a,0))
    ball((0,-.90,.40),(.035,.05,.035),mat('#7ab04a',.5))
    out(3)
def sakura():
    rs();sph(.95,.74,mat('#f2a8b8',.55,sss=.5,bump=.5,scale=26,col2='#f8c4cc'),lambda d:1+.03*NZ.noise(d*9)+.02*NZ.noise(d*20))
    m=mat('#5f7a34',.5,bump=.4,scale=10,col2='#46602a')
    for s,rot in((1,.35),(-1,-.35)):
        V=[];F=[];n=14
        for i in range(n+1):
            t=i/n;w=.50*sin(pi*min(1,t*.96+.02))**.7
            for j in range(9):u=(j/8-.5)*2;x=u*w;z=-.80+t*1.08;rr=min(.999,math.hypot(x*.9,z*.82));y=-.74*math.sqrt(1-rr*rr)-.045-.02*abs(sin(j*1.57));V.append((x+s*.36*(1-t*.35),y,z))
        for i in range(n):
            for j in range(8):a=i*9+j;F.append((a,a+1,a+10,a+9))
        me=D.meshes.new('l');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);o=D.objects.new('l',me);bpy.context.collection.objects.link(o);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.03
    sph(.10,.5,mat('#e87a98',.5,sss=.4),lambda d:1,3,-.76);[ball((cos(a)*.13,-.76,sin(a)*.13+.0),(.10,.035,.075),mat('#f6b8c8',.5,sss=.5),(0,-a,0)) for a in[pi/2+i*2*pi/5 for i in range(5)]];out(4)
def dora():
    rs();M=mat('#b8682a',.45,bump=.10,scale=30,col2='#8a4418');sph(.98,.42,mat('#e8b868',.55,bump=.2,scale=40),lambda d:1);sph(.90,.52,M,lambda d:1+.004*NZ.noise(d*20))
    # 焼き印(兎)
    b=mat('#5a2a10',.7)
    y=-.475;ball((.06,y,-.04),(.24,.03,.17),b);ball((-.20,y,.06),(.13,.03,.115),b);ball((-.12,y+.01,.26),(.045,.025,.16),b,(0,.35,0));ball((-.02,y+.01,.24),(.045,.025,.15),b,(0,.65,0));ball((.31,y+.01,.03),(.055,.025,.05),b);out(5)
def kiku():
    rs()
    for L,(n,r,rad,w,y,c) in enumerate(((24,.72,.27,.105,-.12,'#e8b430'),(20,.53,.25,.10,-.34,'#efc248'),(15,.35,.21,.09,-.50,'#f4d068'),(9,.18,.15,.075,-.62,'#f8dc88'))):
        m=mat(c,.55,sss=.4)
        for i in range(n):a=i/n*2*pi+L*.13;ball((cos(a)*r,y,sin(a)*r),(rad,.10,w),m,(0,-a,-.0));
    sph(.80,.5,mat('#d89a20',.6,sss=.3),None,4,.1);ball((0,-.70,0),(.10,.08,.10),mat('#7a8a30',.6));out(6)
def monaka():
    rs();M=mat('#e0b478',.75,bump=.5,scale=34,col2='#cc9654');sph(.98,.40,M,lambda d:1+(.035*cos(math.atan2(d.z,d.x)*16)*(1 if abs(d.y)<.62 else 0)));cyl((0,-.36,0),.62,.10,M,.03,(pi/2,0,0));ring((0,-.41,0),.60,.035,M,(pi/2,0,0))
    # 梅の紋
    for i in range(5):a=pi/2+i*2*pi/5;ball((cos(a)*.29,-.40,sin(a)*.29),(.165,.055,.165),M)
    ball((0,-.42,0),(.085,.05,.085),M);[tube([(0,-.45,0),(cos(pi/2+(i+.5)*2*pi/5)*.2,-.45,sin(pi/2+(i+.5)*2*pi/5)*.2)],.014,M) for i in range(5)];out(7)
def mizu():
    rs(110);sph(.98,.70,mat('#dff2ee',.16,trans=.95,ior=1.25),lambda d:1);sph(.56,.6,mat('#8a2a4e',.7,bump=.3,scale=12),lambda d:1+.03*NZ.noise(d*4),5);V=mat('#6fa04a',.5)
    for i,(x,z,a) in enumerate(((-.30,.52,.5),(.36,-.46,3.4),(.50,.36,2.0))):ball((x,-.50,z),(.17,.012,.07),V,(0,a,0));ball((x+.1*cos(a+.9),-.505,z+.1*sin(a+.9)),(.13,.012,.055),mat('#8ab85a',.5),(0,a+1.1,0))
    out(8)
def ohagi():
    rs();R=random.Random(2);M=mat('#6a3040',.6,bump=.35,scale=18,col2='#4a1e2c');sph(.95,.72,M,lambda d:1+.03*NZ.noise(d*8)+.02*NZ.noise(d*18));q=mat('#7a3a4a',.45,coat=.3)
    for i in range(150):
        a=R.random()*6.28;r=.93*math.sqrt(R.random());x,z=cos(a)*r,sin(a)*r;y=-.70*math.sqrt(max(.02,1-(r/.96)**2));ball((x,y,z),(.062,.045,.045),q if i%3 else M,(R.random()*3,R.random()*3,0),seg=12)
    out(9)
def tsuki():
    rs(80);M=mat('#f8d264',.55,sss=.3,bump=.05,scale=8);sph(.985,.66,M);r=mat('#d8a048',.6);b=mat('#b8742c',.7)
    # 月にうさぎとすすきの焼き印
    def Y(x,z):return -.655*math.sqrt(max(0,1-(x*x+z*z)/.97))-.004
    def e(x,z,a,c,t=0,m=b):ball((x,Y(x,z),z),(a,.022,c),m,(0,t,0))
    e(.10,-.22,.27,.20);e(-.20,-.08,.15,.135);e(-.14,.18,.05,.20,.22);e(-.02,.17,.05,.19,.5);e(.38,-.17,.07,.065);e(-.27,-.05,.022,.026,0,mat('#f8d264',.6));e(-.02,-.42,.30,.05)
    for k,(x0,s) in enumerate(((.52,1),(.64,.8),(-.62,-.9))):
        P=[(x0+s*.10*(t/8)**2*(1 if s>0 else 1),-.50+t*.11) for t in range(9)];tube([(x,Y(x,z)-.004,z) for x,z in P],.013,b);x,z=P[-1];[e(x+.035*(i%2*2-1),z-.05*i,.018,.05,(i%2*2-1)*.5,r) for i in range(5)]
    ring((0,-.10,0),.955,.020,mat('#e8c880',.5),(pi/2,0,0));out(10)
FN=[konpeito,candy,kohaku,ichigo,sakura,dora,kiku,monaka,mizu,ohagi,tsuki]
if __name__=='__main__':
    for a in (sys.argv[1:] or range(11)):FN[int(a)]()
