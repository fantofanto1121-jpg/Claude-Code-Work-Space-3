# 裁縫箱の札。少しだけ手前から見下ろす
import sys;sys.path.insert(0,'/home/claude/b')
from pro import *
from math import sin,cos,pi
O='/home/claude/thim/b/o/'
def rs(s=40):base(int(os.environ.get('S',s)),.05,'Medium High Contrast')
def light(e=.8):world('#eef0f6','#c8bca8',.85*e);area((-3,4,6),(0,0,0),430*e,2.2,'#fff2e0');area((4,-3,5),(0,0,0),110*e,4,'#e0e6ff')
def shoot(n,w,h,ppu=230,tilt=.30,clear=True,cy=0):c=cam((0,cy-sin(tilt)*20,cos(tilt)*20),(0,cy,0),ortho=h);shot(O+n+'.png',round(w*ppu),round(h*ppu),clear)
LIN=lambda:mat('#f3ead8',.9,bump=.5,scale=70,sheen=.3,col2='#e6d9c0',noise=40)
def pad():
    o=box((0,0,-.13),(1.0,1.0,.26),LIN(),.09,seg=6);box((0,0,-.22),(1.02,1.02,.10),mat('#b8543e',.85,bump=.4,scale=60,sheen=.3),.05)
    s=mat('#b8543e',.7)
    for q in range(4):
        for i in range(9):
            t=-.36+i*.09;p={0:(t,-.42),1:(t,.42),2:(-.42,t),3:(.42,t)}[q];r=0 if q<2 else pi/2;tube([(p[0]-cos(r)*.026,p[1]-sin(r)*.026,.0),(p[0],p[1],.014),(p[0]+cos(r)*.026,p[1]+sin(r)*.026,.0)],.0085,s)
ST_=lambda:mat('#d8dce2',.16,metal=1);GO=lambda:mat('#e0b050',.2,metal=1)
def button(c,holes=4,r=.31,rim=.05,c2=None):
    m=mat(c,.16,coat=1,sss=.15);lathe([(0.01,.03),(r*.55,.03),(r*.68,.045),(r*.80,.085),(r*.93,.095),(r,.065),(r*.98,.02),(r*.8,.0)],m)
    for i in range(holes):a=i/holes*2*pi+pi/4;cyl((cos(a)*r*.24,sin(a)*r*.24,.028),r*.105,.012,mat('#1c1210',.8),0)
    if c2:ring((0,0,.095),r*.86,.012,mat(c2,.2,metal=.8))
def spool(c,rot=.6):
    e=empty((0,0,.20),(pi/2,0,rot));W=mat('#c89458',.45,wood=True,col2='#9a6630',coat=.4)
    for s in(-1,1):cyl((0,0,s*.27),.20,.07,W,.02,parent=e)
    cyl((0,0,0),.07,.6,W,.0,parent=e);m=mat(c,.45,sheen=.5,coat=.15)
    for i in range(22):ring((0,0,-.225+i*.0214),.155+.006*(i%2),.0125,m,(.02*(i%3-1),0,0),parent=e)
    tube([(.15,-.02,.10),(.30,.10,-.02),(.34,.18,-.16),(.24,.19,-.32)],.010,m,parent=e)
def yarn(c,c2):
    m=mat(c,.75,sheen=.6,bump=.4,scale=50,col2=c2,noise=20);R=random.Random(4);ball((0,0,.26),.255,m)
    for k in range(9):
        q=Euler((R.random()*3,R.random()*3,R.random()*3))
        for j in range(-4,5):
            h=j*.036;r=math.sqrt(max(.001,.27**2-h*h));pts=[Vector((cos(a)*r,sin(a)*r,h)) for a in[i*2*pi/20 for i in range(20)]]
            for v in pts:v.rotate(q)
            if j%2==0:tube([(v.x,v.y,v.z+.265) for v in pts],.014,m,cyclic=True)
def scis():
    G=GO();S=ST_()
    for s in(-1,1):
        e=empty((0,.02,.06+.02*s),(0,0,s*.22));extrude([(-.045*s,0),(.04*s,0),(.022*s,.34),(-.012*s,.40),(-.035*s,.30)],.018,S,(0,0,0),.006,parent=e);tube([(-.0,.02,0),(-.02*s,-.10,0),(-.05*s,-.16,0)],.028,G,parent=e);ring((-.115*s,-.27,0),.095,.026,G,parent=e)
    cyl((0,.03,.10),.035,.05,G,.01)
def pin():
    S=ST_();e=empty((0,0,.05),(0,0,.75));tube([(-.36,-.05,0),(.18,-.05,0),(.30,-.05,.0),(.36,0,0),(.30,.055,0),(.0,.10,.02),(-.30,.075,.0)],.018,S,parent=e);extrude([(-.40,-.09),(-.24,-.075),(-.22,.03),(-.26,.11),(-.38,.11),(-.42,.0)],.07,mat('#3a78b8',.25,coat=.8),(0,0,.01),.02,parent=e);ring((.315,0,0),.045,.016,S,parent=e)
def cushion():
    m=mat('#d02a22',.75,sheen=.6,bump=.3,scale=50);bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=1,location=(0,0,.17));o=bpy.context.object
    for v in o.data.vertices:a=math.atan2(v.co.y,v.co.x);r=math.hypot(v.co.x,v.co.y);k=1-.10*abs(cos(a*3))**6*r;v.co.x*=k;v.co.y*=k;v.co.z*=(1-.25*max(0,1-r*2))
    o.scale=(.31,.31,.20);fin(m);g=mat('#3f7a34',.7,sheen=.4);[ball((cos(a)*.09,sin(a)*.09,.345),(.085,.03,.018),g,(0,.1,a)) for a in[i*2*pi/6 for i in range(6)]];ball((0,0,.36),.03,g)
    R=random.Random(2)
    for i,c in enumerate(('#f4c430','#ffffff','#3a78c8','#7ac04a','#f08ab0')):a=i*1.26+.5;q=.21;x,y=cos(a)*q,sin(a)*q;tube([(x*.8,y*.8,.28),(x*1.25,y*1.25,.42)],.007,ST_());ball((x*1.25,y*1.25,.43),.035,mat(c,.15,coat=1))
def tapem():
    y=mat('#f2c22c',.4,coat=.3);k=mat('#2a2018',.6)
    for i in range(7):ring((0,.05,.10),.10+i*.028,.012,y);bpy.context.object.scale=(1,1,5)
    pts=[(.26,.02,.10),(.29,-.12,.09),(.18,-.27,.08),(-.05,-.31,.08),(-.33,-.30,.08)]
    box((-.05,-.31,.05),(.62,.13,.02),y,.004);[box((-.33+i*.055,-.345 if i%5 else -.33,.062),(.008,.045 if i%5 else .08,.004),k,0) for i in range(11)];box((-.365,-.31,.05),(.04,.14,.03),GO(),.006);cyl((0,.05,.10),.075,.14,mat('#c8352a',.3,coat=.6),.02)
def bow(c='#c8283a'):
    m=mat(c,.35,coat=.2,sheen=.6)
    for s in(-1,1):
        V=[];F=[]
        for i in range(25):
            a=i/24*2*pi;x=s*(.19-.19*cos(a)*1.0)+s*.0;zz=.10+.085*sin(a)
            for j in range(7):u=(j/6-.5)*2;w=.05+.14*(abs(x)/.38);V.append((x,.05+u*w,zz+.01*sin(u*7)))
        for i in range(24):
            for j in range(6):q=i*7+j;F.append((q,q+7,q+8,q+1))
        me=D.meshes.new('b');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);o=D.objects.new('b',me);bpy.context.collection.objects.link(o);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.012
        extrude([(s*.01,.02),(s*.07,.05),(s*.27,-.28),(s*.20,-.27),(s*.15,-.33)],.012,m,(0,0,.05),.006)
    ball((0,.05,.13),(.065,.075,.07),m)
def lace():
    w=mat('#fdfaf4',.8,sheen=.4)
    for i in range(8):
        a=i*pi/4;ring((cos(a)*.21,sin(a)*.21,.035),.075,.016,w);ring((cos(a)*.21,sin(a)*.21,.035),.035,.012,w);tube([(cos(a)*.05,sin(a)*.05,.03),(cos(a)*.14,sin(a)*.14,.04)],.014,w);b=a+pi/8;[ball((cos(b+k*.10)*.315,sin(b+k*.10)*.315,.03),.022,w) for k in(-1,0,1)]
    ring((0,0,.035),.075,.02,w);ring((0,0,.03),.135,.012,w);cyl((0,0,.03),.05,.03,mat('#e8a0b4',.3,coat=.5),.01)
def patch(poly,c,cs):
    extrude(poly,.05,mat(c,.9,sheen=.5,bump=.4,scale=60),(0,0,.035),.02);s=mat(cs,.6);n=len(poly);P=[Vector((*p,0))*.80 for p in poly];L=[(P[i]-P[i-1]).length for i in range(n)]
    acc=[P[0]]
    tot=0
    for i in range(n):
        a,b=P[i],P[(i+1)%n];d=(b-a).length;k=0
        while k<d:
            if int((tot+k)/.03)%2==0:q=a+(b-a)*(k/d);acc.append(q);ball((q.x,q.y,.082),(.014,.014,.008),s,seg=8)
            k+=.012
        tot+=d
HT=[(.30*(16*sin(t)**3)/17,.30*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/17+.03) for t in[i*2*pi/60 for i in range(60)]]
def needle():
    e=empty((0,0,.05),(0,0,-.75));tube([(0,-.40,0),(0,.0,0),(0,.36,0)],.020,ST_(),parent=e,taper=[.15,1,1.1]);ring((0,.35,0),.026,.012,ST_(),parent=e);t=mat('#7a3aa0',.5,sheen=.6);tube([(0,.35,.02),(.16,.34,.0),(.24,.10,0),(.05,-.02,.03),(-.18,.06,0),(-.24,-.14,0),(-.06,-.26,0),(.18,-.24,0),(.26,-.32,0)],.017,t,parent=e)
def chalk():extrude([(-.28,-.19),(.28,-.19),(.0,.29)],.10,mat('#6ab4dc',.95,bump=.15,scale=30),(0,0,.06),.04,(0,0,.18))
def thimble():
    e=empty((0,-.02,.16),(-1.0,0,.35));G=mat('#ccd2da',.22,metal=1);lathe([(.235,-.24),(.25,-.23),(.24,-.20),(.215,-.18),(.185,.12),(.16,.22),(.10,.275),(.01,.285)],G,parent=e);ring((0,0,-.13),.213,.014,mat('#d8a840',.2,metal=1),parent=e)
    dk=mat('#6a7078',.5,metal=1)
    for j in range(6):
        z=-.05+j*.045;r=.205-.02*((z+.05)/.2)
        for i in range(20):a=(i+j%2*.5)/20*2*pi;ball((cos(a)*r,sin(a)*r,z),.011,dk,parent=e,seg=8)
def zipp():
    b=mat('#28507a',.85,sheen=.3,bump=.3,scale=60);e=empty((0,0,.03),(0,0,.5));[box((s*.10,0,0),(.17,.76,.02),b,.005,parent=e) for s in(-1,1)];G=GO();[box((s*.018,-.36+i*.036+(.018 if s>0 else 0),.02),(.05,.020,.03),G,.004,parent=e) for i in range(20) for s in(-1,1)];box((0,.10,.045),(.12,.15,.05),G,.02,parent=e);ring((0,-.01,.06),.04,.012,G,parent=e);box((0,-.13,.055),(.07,.20,.022),G,.02,parent=e)
def hook():
    e=empty((0,0,.05),(0,0,.8));m=mat('#e87a9a',.2,coat=1);tube([(0,-.40,0),(0,-.1,0),(0,.24,0)],.038,m,parent=e);tube([(0,.20,0),(0,.34,0),(.02,.40,0),(.07,.385,0),(.075,.34,0)],.026,m,parent=e);box((0,-.05,.02),(.085,.16,.05),mat('#f4d0dc',.3,coat=.8),.03,parent=e);y=mat('#4aa890',.8,sheen=.6);tube([(-.02,.30,.02),(-.2,.24,0),(-.24,.02,0),(-.12,-.12,0),(-.26,-.26,0)],.024,y,parent=e)
IT=dict(b0=lambda:button('#c82a2a'),b1=lambda:button('#2a5cae',2,.33,c2='#e8c060'),b2=lambda:(lambda W:[tube([(-.30,-.08,.09),(-.12,.0,.10),(.12,.02,.10),(.30,.10,.09)],.105,W,taper=[.75,1.05,1.05,.75]),[cyl((x,x*.2,.195),.028,.02,mat('#2a160c',.9),0) for x in(-.08,.08)]])(mat('#a8683a',.4,wood=True,col2='#7a4420',coat=.4)),b3=lambda:button('#f4eee6',2,.27,c2='#d8c8b8'),
 s0=lambda:spool('#2f8a4a'),s1=lambda:spool('#e07a1c',-.6),y0=lambda:yarn('#e88aa8','#d06a90'),y1=lambda:yarn('#2a8a9a','#1c6a7a'),sc=scis,pi=pin,cu=cushion,ta=tapem,bo=bow,la=lace,st=lambda:patch(star(5,.34,.17),'#e8b02c','#a83a1c'),he=lambda:patch(HT[::-1],'#d84a6a','#fdf0e4'),ne=needle,ch=chalk,th=thimble,zi=zipp,ho=hook)
def bg(k):
    s=rs(30);R=random.Random(k*5+2);top=[lambda:box((0,0,-.3),(14,18,.2),mat('#2f6a58',.75,bump=.15,scale=40,col2='#2a5f50',noise=8),0),lambda:[box(((i-3.5)*1.6,0,-.3),(1.57,18,.2),mat('#6a3e22',.45,wood=True,col2='#4a2814',coat=.35,noise=1.4+i*.2),.03,rot=(0,0,0)) for i in range(8)],lambda:box((0,0,-.3),(14,18,.2),mat('#33507e',.95,bump=.6,scale=90,sheen=.3,col2='#2a4470',noise=50),0)][k]();
    if k==0:
        w=mat('#bfe0d0',.8);[box((x*.8-5.6,0,-.197),(.012 if x%5 else .03,18,.004),w,0) for x in range(15)];[box((0,y*.8-8,-.197),(14,.012 if y%5 else .03,.004),w,0) for y in range(21)]
    def lay(o,x,y,r,z=-.1,s=1.6):o.location=(x,y,z);o.rotation_euler=(0,0,r);o.scale=(s,)*3
    before=set(D.objects);e=empty()
    def grp(f,x,y,r,s=1.7):
        a=set(D.objects);f();g=empty((x,y,-.18),(0,0,r),s)
        for o in set(D.objects)-a-{g}:
            if o.parent is None:o.parent=g
    E=[(-4.0,6.4),(3.9,6.6),(-4.1,-6.3),(4.0,-6.5),(-4.3,2.2),(4.3,1.8),(-4.3,-2.4),(4.3,-2.0),(0,7.3),(0,-7.4)];K=[k_ for k_ in('cu','sc','ta','s0','y0','bo','s1','y1','la','b1','ho')];R.shuffle(K)
    cl=['#e8d8b8','#c85a4a','#7a9ac0','#e8b0a0'];[box((x*1.05+R.uniform(-.3,.3),y*1.04,-.19+i*.004),(R.uniform(2.2,3.6),R.uniform(2,3.4),.03),mat(cl[(i+k)%4],.95,bump=.5,scale=80,sheen=.4),.004,(0,0,R.uniform(-.6,.6))) for i,(x,y) in enumerate(E[:4])]
    for i,(x,y) in enumerate(E):grp(IT[K[i%len(K)]],x,y,R.uniform(-1,1),2.0)
    for i in range(16):
        x,y=R.choice([-1,1])*R.uniform(3.3,5),R.uniform(-7.5,7.5);c=R.choice(['#c82a2a','#e8b02c','#f4eee6','#2a8a5a','#7a3aa0']);grp(lambda:button(c,4,.2),x,y,R.random()*6,1.2)
    light(.95);area((-4,6,8),(0,0,0),900,3,'#fff0d8');c=cam((0,-sin(.0)*20,20),(0,0,0),ortho=16);c.rotation_euler=(0,0,0);shot(O+f'bg{k}.png',900,1440,False)
def box_():
    rs(30);W=mat('#a8683a',.42,wood=True,col2='#7a4420',coat=.45);box((0,0,-.2),(7.5,1.45,.1),mat('#7a2a30',.95,sheen=.8,bump=.3,scale=60),0)
    for y in(-.78,.78):box((0,y,-.05),(7.9,.16,.42),W,.04)
    for x in(-3.87,3.87):box((x,0,-.05),(.16,1.7,.42),W,.04)
    [box((-3.79+(i+1)*7.58/7,0,-.10),(.05,1.45,.18),W,.01) for i in range(6)];light();c=cam((0,0,20),(0,0,0),ortho=1.86);c.rotation_euler=(0,0,0);shot(O+'box.png',1580,372,True)
def go(a):
    if a=='it':
        for k,f in IT.items():rs();pad();f();light();shoot(k,1.12,1.16,230)
        rs();pad();light();shoot('blank',1.12,1.16,230)
    elif a=='bg':[bg(k) for k in range(3)];box_()
    else:rs();pad();IT[a]();light();shoot(a,1.12,1.16,230)
for a in(sys.argv[1:] or['it','bg']):go(a)
