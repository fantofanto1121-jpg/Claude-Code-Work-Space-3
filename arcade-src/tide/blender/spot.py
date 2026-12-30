# 6つの釣り場。下の辺が水ぎわ、空は透明
import sys;sys.path.insert(0,'/home/claude/b');sys.path.insert(0,'/home/claude/peak/b')
from pro import *
from math import sin,cos,pi
from land import leaftree,inst,rk,field,vmat,lin,mixc,cl
from mathutils import noise as NZ
O='/home/claude/tide/b/o/';fr=lambda x,y,k,s,o=5:NZ.fractal(Vector((x*k+s*7.3,y*k+s*3.1,s)),1,2,o)
def rs():
    s=base(int(os.environ.get('S','40')),.12,'Medium High Contrast');c=s.cycles;c.max_bounces=3;c.diffuse_bounces=2;c.glossy_bounces=1;c.transmission_bounces=1;c.transparent_max_bounces=2;c.adaptive_threshold=.12
    world('#bcd8ee','#8a8a70',.95);sun((.85,-.5,0),4.0,.03,'#fff0d8')
def ground(hf,cf,x0=-60,x1=60,y0=0,y1=90,nx=260,ny=150):
    V=[];C=[];m=vmat(.95,8);me=D.meshes.new('g')
    for j in range(ny+1):
        y=y0+(y1-y0)*(j/ny)**1.6
        for i in range(nx+1):x=x0+(x1-x0)*i/nx;z=hf(x,y);V.append((x,y,z));C.append((x,y,z))
    n=nx+1;F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(ny) for i in range(nx)];me.from_pydata(V,[],F);c=me.color_attributes.new('c','FLOAT_COLOR','POINT');h=me.color_attributes.new('h','FLOAT_COLOR','POINT')
    for k,(x,y,z) in enumerate(C):a,f=cf(x,y,z);c.data[k].color=(*a,1);h.data[k].color=(*lin('#bcd4e2'),f)
    me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);o=D.objects.new('g',me);bpy.context.collection.objects.link(o)
def trees(T,n,xf,yf,hf,s,R,skip=None):
    k=0;g=0
    while k<n and g<n*30:
        g+=1;x=xf();y=yf()
        if skip and skip(x,y):continue
        k+=1;q=inst(R.choice(T),(x,y,hf(x,y)-.1),R.uniform(*s),R.random()*6);q.hide_render=False
def hid(T):
    for t in T:t.hide_render=True
    return T
def cut(n,h=.42,dist=26,lens=30,wl=0):
    """水面すれすれのカメラ。水ぎわが画面の下になるよう切る"""
    c=cam((0,-dist,1.5),(0,0,1.5),lens=lens);c.data.sensor_fit='HORIZONTAL';c.data.shift_y=h/2;W,H=1700,int(1700*h);p=1.5/dist*lens/36;c.data.shift_y=h/2-p-.002;shot(O+f'sp{n}.png',W,H,True)
W1=lambda c='#8a6240':mat(c,.7,wood=True,col2='#5a3c26')
def s0():
    rs();R=random.Random(1);dp=lambda x,y:cl((abs(x)-2.2)/7)
    hf=lambda x,y:cl(y/2.5)*.55+cl((y-3)/22)**1.3*(1.2+dp(x,y)*(3.6+2.2*fr(x,y,.06,3,3)))+cl((y-24)/40)**1.1*(9+8*fr(x,y,.045,8,5))+fr(x,y,.25,2)*.5+fr(x,y,1.2,3)*.10-.15
    A,B,K=lin('#456828'),lin('#7a9440'),lin('#7a7468');ground(hf,lambda x,y,z:(mixc(K,mixc(A,B,cl(.5+fr(x,y,.6,4))),cl((z-.25)*1.6)),cl((y-10)/95,0,.62)),-60,60,0,80)
    T=hid([leaftree(('#3f6a24','#5f8a30','#8aa848'),1,3,'b',5200,.062),leaftree(('#4a7430','#6a9438','#94b450'),1,8,'b',5200,.062),leaftree(('#2f5a34','#3f6e3a','#5a8444'),1,5,'p',6000,.055)])
    trees(T,34,lambda:R.choice([-1,1])*R.uniform(4,24),lambda:R.uniform(2.5,15),hf,(1.6,2.7),R)
    trees(T,120,lambda:R.uniform(-46,46),lambda:R.uniform(24,60),hf,(2.0,3.4),R)
    # 岩壁と滝
    for i in range(64):
        x=R.uniform(-6.2,6.2);z=R.uniform(.2,5.6)
        if abs(x)<1.15 and z>.8:continue
        rk((x,17.2+abs(x)*.18+R.uniform(-.4,.4)+z*.22,z-abs(x)*.16),R.uniform(.9,1.6),R.choice(['#6a665c','#7a756a','#5c5a54']),i+60,'#6f8450')
    w=mat('#f6fbfd',.4,bump=.9,scale=2.2,col2='#cfe2ea',noise=3)
    for i in range(46):x=R.uniform(-1.15,1.15);o=R.uniform(-.1,.1);tube([(x*.8,18.6,5.9),(x*.86,17.6+o,5.6),(x+o*.3,17.0+o,3.2),(x*1.08+o*.4,16.7+o,.5)],R.uniform(.05,.13),w)
    for i in range(40):ball((R.uniform(-1.7,1.7),16.2+R.uniform(-.5,.4),.45+R.random()*.3),R.uniform(.12,.34),w,seg=16)
    for i in range(80):x=R.uniform(-22,22);y=R.uniform(-1.4,4)+abs(x)*.02;rk((x,y,hf(x,max(0,y))-.05+R.uniform(-.1,.1)),R.uniform(.25,1.05),R.choice(['#8a867a','#767268','#9a9588']),i,'#6a7a50')
    cut(0,.50,20,28)
def s1():
    rs();R=random.Random(2);hf=lambda x,y:cl(y/6)*.8+max(0,(y-18)/60)**1.2*(16+13*fr(x,y,.035,5,6))+fr(x,y,.12,6)*.8-.1
    A,B,S_=lin('#3f6430'),lin('#6f8a44'),lin('#f4f8fc');G=lin('#7a8088')
    def cf(x,y,z):n=fr(x,y,.3,4);a=mixc(A,B,cl(.5+n));a=mixc(a,G,cl((z-7+n*4)/3));return mixc(a,S_,cl((z-12+n*5)/1.6)),cl((y-10)/110,0,.62)
    ground(hf,cf,-90,90,0,120,320,170);T=hid([leaftree(('#24483a','#335c42','#4a7450'),1,5,'p',5600,.055),leaftree(('#2f5238','#3f6a40','#5a8048'),1,9,'p',5600,.055)]);trees(T,190,lambda:R.uniform(-60,60),lambda:R.uniform(1.5,34),hf,(1.5,2.9),R)
    w=W1();[box((9+i*.55,-1.0,.32),(.5,2.2,.10),w,.01) for i in range(1)];[box((8,-6+i*.42,.42),(2.0,.38,.09),w,.01) for i in range(16)];[cyl((8+s*.95,-6+i*2.1,.1),.10,1.3,W1('#5a3c26'),.01) for s in(-1,1) for i in range(4)]
    wl=W1('#9a6a40');box((-13,5,1.9),(4.2,3.2,2.2),wl,.02);[box((-13,5+s*1.0,3.6),(5.0,2.5,.14),mat('#5a3026',.8),.02,(-s*.72,0,0)) for s in(-1,1)];[box((-13+x,3.38,1.9),(.8,.05,.9),mat('#ffdc98',.4,emit=1.2),0) for x in(-1.2,1.2)];box((-13,3.38,1.5),(.8,.05,1.5),W1('#5a3420'),.01)
    for i in range(26):x=R.uniform(-40,40);rk((x,R.uniform(-.6,.8),.05),R.uniform(.25,.7),'#8a8a84',i,'#6e6e66')
    cut(1,.45,26,28)
def s2():
    rs();R=random.Random(3);hf=lambda x,y:cl(y/3)*.35+cl((y-14)/4)*2.4+max(0,(y-40)/50)**1.3*(9+7*fr(x,y,.04,5,6))+fr(x,y,.3,6)*.15-.06
    A,B,G=lin('#5f8a38'),lin('#94a84c'),lin('#a8a294')
    def cf(x,y,z):n=fr(x,y,.5,4);return mixc(G if y<11+n*5 else mixc(A,B,cl(.5+n)),mixc(A,B,cl(.5+n)),cl((y-9)/5+n)),cl((y-10)/110,0,.6)
    ground(hf,cf,-90,90,0,110,300,160);T=hid([leaftree(('#4a7430','#6a9438','#94b450'),1,3,'b',4600,.066),leaftree(('#e88aa4','#f4b0c4','#fbd4de'),1,8,'b',4600,.066)]);
    for i in range(24):x=-44+i*3.8+R.uniform(-.6,.6);q=inst(T[1],(x,19+R.uniform(-.5,.5),hf(x,19)-.1),R.uniform(1.7,2.3),R.random()*6);q.hide_render=False
    trees([T[0]],60,lambda:R.uniform(-60,60),lambda:R.uniform(30,62),hf,(1.6,2.6),R)
    # 赤い鉄橋
    r=mat('#b8442e',.5,coat=.3);st=mat('#a8a49a',.9,bump=.3,scale=4)
    for x in(-18,-6,6,18):box((x,9,1.6),(1.1,2.6,3.6),st,.05)
    box((0,9,3.6),(60,2.6,.35),r,.03)
    for k in range(-4,5):
        X=k*6;[tube([(X-3,7.8,3.8),(X-1.5,7.8,6.2),(X+1.5,7.8,6.2),(X+3,7.8,3.8)],.13,r),tube([(X-1.5,7.8,6.2),(X,7.8,3.8),(X+1.5,7.8,6.2)],.09,r),box((X-1.5,7.8,5.0),(.12,.12,2.4),r,0),box((X+1.5,7.8,5.0),(.12,.12,2.4),r,0)]
    for i in range(8):
        x=-34+i*9.5+R.uniform(-1,1);w=mat(R.choice(['#e8dcc4','#d8c8a8','#c8b898']),.9);h=R.uniform(2.2,3);y=25;z=hf(x,y);box((x,y,z+h/2),(4.4,3.6,h),w,.02);[box((x,y+s*1.05,z+h+.7),(5.2,2.6,.14),mat(R.choice(['#3c4450','#5a3a30','#4a5a5a']),.6),.02,(-s*.62,0,0)) for s in(-1,1)];[box((x+q,23.17,z+1.3),(.8,.05,.9),mat('#ffdc98',.4,emit=.8),0) for q in(-1.2,1.2)]
    g=mat('#7a9440',.8)
    for i in range(520):
        x=R.uniform(-34,34);y=R.uniform(-.6,1.6)
        if fr(x,0,.22,9)<.05:continue
        l=R.uniform(.7,1.7);b=R.gauss(0,.18);tube([(x,y,0),(x+b*l*.4,y,l*.6),(x+b*l,y,l)],.018,g)
    for i in range(60):x=R.uniform(-34,34);rk((x,R.uniform(-.7,2.4),.05),R.uniform(.12,.42),'#a09c90',i,'#8a867c')
    cut(2,.42,26,28)
def s3():
    rs();R=random.Random(4);c=mat('#a8aaa8',.9,bump=.25,scale=3,col2='#8e908c');box((0,3,.55),(120,6,1.9),c,.05);box((0,.2,1.55),(120,.5,.25),c,.03);[box((x,-.12,.7),(.5,.12,1.1),mat('#23262c',.6),.05) for x in range(-44,45,4)]
    # 灯台
    w=mat('#f4f2ec',.5,coat=.3);r=mat('#c0301c',.4,coat=.5);X=12
    cyl((X,3,1.9),1.6,.8,c,.05);cyl((X,3,5.4),1.05,6.6,w,.03,r2=.72);cyl((X,3,4.6),.98,1.1,r,.0,r2=.93);cyl((X,3,7.0),.85,1.0,r,0,r2=.80);cyl((X,3,8.75),1.05,.16,r,.03);cyl((X,3,9.35),.55,1.0,mat('#ffe8b0',.2,emit=2.2),.02);cyl((X,3,10.15),.75,.6,r,.03,r2=.08);[cyl((X+cos(a)*.98,3+sin(a)*.98,9.1),.02,.6,w,0) for a in[i*pi/6 for i in range(12)]];ring((X,3,9.4),.98,.025,w)
    # 倉庫と家
    for i in range(9):
        x=-46+i*6.4;
        if x>7:continue
        h=R.uniform(3.2,4.6);m=mat(R.choice(['#8a4a38','#c8b898','#5a7a88','#d8d0bc','#7a5a44']),.85,bump=.3,scale=6);box((x,12,h/2+1.2),(5.6,6,h),m,.02);[box((x+s*1.5,12,h+1.9),(3.4,6.6,.14),mat('#4a5058',.6),.02,(0,s*.42,0)) for s in(-1,1)];[box((x+q,8.96,h*.62+1.2),(.9,.05,.9),mat('#ffdc98',.4,emit=.9),0) for q in(-1.6,0,1.6)];box((x,8.96,2.1),(1.6,.05,1.8),W1('#5a4030'),0)
    # 漁船
    def bt(x,y,s,c1):
        P=[(-3,1.1),(-3,0),(2.4,0),(3.6,1.5),(2.6,1.25),(-1,1.0)];me=D.meshes.new('b');V=[]
        for k,wd in((0,0),(1,1)):pass
        n=24;F=[]
        for i in range(n+1):
            t=i/n;X=-3+6.6*t;wd=1.15*(1-max(0,(t-.55)/.45)**2.2*.97);zt=1.0+.65*max(0,t-.5)**1.5*2;V+=[(X,-wd,zt),(X,-wd*.72,-.25),(X,wd*.72,-.25),(X,wd,zt)]
        for i in range(n):
            for k in range(3):a=i*4+k;F.append((a,a+1,a+5,a+4))
            F.append((i*4+3,i*4,i*4+4,i*4+7))
        F.append((0,3,2,1));me.from_pydata([(p[0]*s+x,p[1]*s+y,p[2]*s) for p in V],[],F);me.materials.append(mat(c1,.4,coat=.6));bpy.context.collection.objects.link(D.objects.new('b',me));wh=mat('#f4f2ec',.4,coat=.6)
        box((x-.6*s,y,1.75*s),(2.0*s,1.5*s,1.5*s),wh,.05);box((x-.6*s,y,2.6*s),(2.4*s,1.8*s,.12*s),mat(c1,.4,coat=.6),.03);[box((x+(-1.1+q*.62)*s,y-.76*s,2.0*s),(.45*s,.03,.5*s),mat('#1c2c38',.1,coat=1),.0) for q in range(3)];cyl((x-.9*s,y,3.7*s),.05*s,2.2*s,wh,0);tube([(x-.9*s,y,4.7*s),(x+3.3*s,y,1.6*s)],.015,mat('#23262c',.6));[ring((x+(q*1.4-2)*s,y-1.18*s,.65*s),.22*s,.09*s,mat('#1c1c20',.8),(pi/2,0,0)) for q in range(4)]
    bt(-12,-2.2,1.15,'#2a5a88');bt(-2.8,-2.4,1.0,'#b8402c');bt(-24,-2.2,1.2,'#2f7a5a');bt(24,-2.4,1.1,'#2a5a88')
    hf=lambda x,y:max(-1,(y-60)/60*(14+9*fr(x,y,.02,5,6)));A,B=lin('#4a7040'),lin('#7a9450');ground(hf,lambda x,y,z:(mixc(A,B,cl(.5+fr(x,y,.2,4))),cl(.35+(y-60)/160,0,.7)),-120,120,58,130,200,70);cut(3,.46,25,28)
def s4():
    rs();R=random.Random(5)
    for i in range(80):
        x=R.uniform(-34,34)
        if abs(x)<4.5:continue
        y=R.uniform(-1,9);s=R.uniform(.9,2.4)*(1+max(0,abs(x)-8)*.07);rk((x,y,R.uniform(-.2,.7)*s*.6+max(0,abs(x)-9)*.30),s,R.choice(['#5a564e','#6e685c','#4a4844']),i,'#7a7464')
    for i in range(8):x=[-4.2,3.8,-6,6.5,2.6,-2.9,9,-9][i];rk((x,-1.5+i*.3,.1),R.uniform(.5,1.1),'#4a4844',i+200,'#6a6458')
    # 海にのこる岩の門
    M=mat('#6e685c',.95,bump=.9,scale=1.6,col2='#54504a');o=[box((1.4,34,4),(3.0,3.4,9),M,.4,(0,.05,0)),box((8.4,34,4),(3.2,3.4,9),M,.4,(0,-.06,0)),box((4.9,34,8.6),(9.6,3.4,2.6),M,.5)]
    q=fuse(o,M,.34,6);disp(q,[2.2,.6],[1.6,.4]);[ball((4.9+R.uniform(-4,4),34+R.uniform(-1,1),10.2),(R.uniform(.8,1.6),1.2,.6),mat('#5a7a3a',.95,bump=1,scale=6)) for i in range(9)]
    hf=lambda x,y:max(-1,(abs(x+3)-16)*.55-(y-10)*.05+3*fr(x,y,.09,5,6)) if abs(x+3)>12 else -1;A,B,G=lin('#4a7038'),lin('#8a9a4c'),lin('#6e685c');ground(hf,lambda x,y,z:(mixc(G,mixc(A,B,cl(.5+fr(x,y,.4,4))),cl((z-4+fr(x,y,.5,2)*2)/1.5)),cl(y/160,0,.5)),-60,60,6,70,220,90);T=hid([leaftree(('#2f5238','#3f6a40','#5a8048'),1,4,'b',4600,.066)]);trees(T,34,lambda:R.choice([-1,1])*R.uniform(22,44)-3,lambda:R.uniform(14,50),hf,(1.3,2.1),R);cut(4,.48,22,27)
def s5():
    rs();R=random.Random(6);hf=lambda x,y:max(-2,13*max(0,1-math.hypot((x-16)/19,(y-85)/13))**1.1*(1+.5*fr(x,y,.08,5,6))+5*max(0,1-math.hypot((x+34)/22,(y-100)/10))-.3+fr(x,y,.2,3)*.5);A,B,G=lin('#3f6a40'),lin('#7a9450'),lin('#8a8070');ground(hf,lambda x,y,z:(mixc(G,mixc(A,B,cl(.5+fr(x,y,.3,4))),cl((z-1.2)/1.2)),cl(.30+(y-70)/160,0,.6)),-90,90,66,120,260,90)
    # 舟のへり(手前)は別の絵。遠くの帆船
    w=mat('#f8f4ea',.8,sss=.2);wd=W1('#6a4428');X,Y=-9,40;box((X,Y,.5),(5.2,1.4,1.1),wd,.2);cyl((X,Y,4.2),.09,7.2,wd,0)
    for z,h,wx in((3.0,3.0,3.4),(6.0,2.2,2.6)):
        V=[(X-wx/2+wx*i/8,Y-.5*sin(pi*i/8),z-h/2+h*j/4) for j in range(5) for i in range(9)];me=D.meshes.new('s');me.from_pydata(V,[],[(j*9+i,j*9+i+1,j*9+i+10,j*9+i+9) for j in range(4) for i in range(8)]);me.materials.append(w);bpy.context.collection.objects.link(D.objects.new('s',me))
    cut(5,.40,24,28)
if __name__=='__main__':
    for a in(sys.argv[1:] or range(6)):globals()['s'+str(a)]()
