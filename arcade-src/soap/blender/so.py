# 六角の石けん、陶器の皿、浴室の台
import sys;sys.path.insert(0,'/home/claude/b')
from pro import *
from math import sin,cos,pi
import os,random
O='/home/claude/soap/b/o/';EL=math.radians(54);PPU=130;TH=.20
def rs(s=40):base(int(os.environ.get('S',s)),.0,'Medium High Contrast');bpy.context.scene.cycles.max_bounces=8
hx=lambda r:[(r*cos(pi/6+i*pi/3),r*sin(pi/6+i*pi/3)) for i in range(6)]
def light(k=1):world('#e8f0f4','#b8b0a4',.75*k);area((-4,4,6),(0,0,0),430*k,2.2,'#fff4e2');area((5,-1,3),(0,0,0),110*k,3,'#d8ecff')
def cm(o,w,h,p,clear=True,cy=0):cam(Vector((0,cy-20*cos(EL),20*sin(EL))),(0,cy,0),ortho=o);shot(O+p+'.png',w,h,clear)
C=['#e0506c','#f2923a','#f4d440','#4cb06a','#3a92d4','#9068cc','#7a4a30','#3c3c46']
def soap(i):
    rs();c=C[i];m=mat(c,.22,sss=.45 if i<6 else .2,coat=.7,bump=.03,scale=5);R=.90
    extrude(hx(R),TH-.02,m,(0,0,0),.045);z=TH-.01;e=mat(c,.18,sss=.5,coat=.9)
    # 浮き彫り: 色ごとにちがう形
    if i==0:[ball((cos(a)*.24,sin(a)*.24,z),(.21,.17,.035),e,(0,0,a),seg=24) for a in[pi/2+k*2*pi/5 for k in range(5)]];ball((0,0,z+.01),(.11,.11,.045),e,seg=20)
    if i==1:ring((0,0,z),.44,.035,e);[box((cos(a)*.22,sin(a)*.22,z),(.15,.022,.03),e,.01,(0,0,a)) for a in[k*pi/4 for k in range(8)]]
    if i==2:[ring((0,0,z),r,.032,e) for r in(.44,.27)];ball((0,0,z),(.11,.11,.04),e,seg=20)
    if i==3:[ball((x,y,z),(.27,.12,.035),e,(0,0,a),seg=24) for x,y,a in((-.17,.02,2.3),(.17,.02,.85),(0,.22,pi/2))];box((0,-.24,z),(.022,.2,.03),e,.01)
    if i==4:[tube([(-.46+.0*k,y,z),(-.30,y+.10,z),(-.12,y,z),(.05,y-.0,z),(.20,y+.10,z),(.44,y,z)],.036,e) for k,y in enumerate((-.26,-.02,.22))]
    if i==5:[ball((x,y,z),(.095,.095,.04),e,seg=16) for x,y in((0,.38),(-.14,.22),(.14,.22),(0,.08),(-.14,-.06),(.14,-.06))];tube([(0,0,z),(0,-.44,z)],.028,e)
    if i==6:tube([(cos(a)*.40*(.3+.7*a/9.4),sin(a)*.40*(.3+.7*a/9.4),z) for a in[k*.32 for k in range(30)]],.036,e)
    if i==7:[box((0,y,z),(.42 if y==0 else .30,.035,.03),e,.012,(0,0,.5)) if 0 else box((-y*.5,y,z),(.36,.036,.03),e,.012,(0,0,.46)) for y in(-.24,0,.24)]
    light();cm(2.4,312,312,f's{i}')
def cell(k):
    rs();
    if k=='cell':
        m=mat('#f2efe8',.16,coat=.9);n=6;extrude(hx(1.0),.10,m,(0,0,-.12),.04);g=mat('#dcd9d0',.3,coat=.5)
        P=hx(.965);[tube([(P[i][0],P[i][1],-.01),(P[(i+1)%6][0],P[(i+1)%6][1],-.01)],.032,m) for i in range(6)];extrude(hx(.90),.02,g,(0,0,-.03),.01);[cyl((x,y,-.008),.045,.01,mat('#8a8a86',.5),.002) for x,y in[(0,0)]+[(cos(a)*.2,sin(a)*.2) for a in[j*pi/3 for j in range(6)]]]
    if k=='lock':
        m=mat('#f2efe8',.16,coat=.9);extrude(hx(1.0),.10,m,(0,0,-.12),.04);w=mat('#b98350',.42,wood=True,col2='#8a5a30',coat=.35,noise=1.4);extrude(hx(.88),.12,w,(0,0,.02),.03);br=mat('#c89a4a',.25,metal=1)
        for y in(-.5,.5):box((0,y,.10),(.62,.05,.025),mat('#7a4c28',.5),.01)
        ring((0,0,.13),.19,.035,br);cyl((0,.19,.12),.07,.05,br,.01)
    if k=='lid':
        w=mat('#b98350',.42,wood=True,col2='#8a5a30',coat=.35,noise=1.4);extrude(hx(.88),.12,w,(0,0,.02),.03);br=mat('#c89a4a',.25,metal=1);ring((0,0,.13),.19,.035,br);cyl((0,.19,.12),.07,.05,br,.01)
    light();cm(2.4,312,312,k)
def leaf(p,a,s,m):
    V=[(0,-.0),(.22,.3),(.26,.62),(.12,.95),(0,1.05),(-.12,.95),(-.26,.62),(-.22,.3)];o=extrude([(x*s,y*s) for x,y in V],.02,m,p,.006,(.12*sin(a*3),.1,a));return o
def bg(k):
    rs(32);r=random.Random(7)
    if k==0:# 水色のタイル
        for x in range(-9,10):
            for y in range(-13,14):c=['#a8d4d4','#b4dcda','#9ccccc','#bce0dc'][r.randrange(4)];box((x*1.02,y*1.02,-1+r.uniform(-.012,.012)),(.97,.97,.10),mat(c,.10+r.random()*.06,coat=.9),.04,(r.uniform(-.012,.012),r.uniform(-.012,.012),0))
        box((0,0,-1.08),(30,30,.1),mat('#f0f0ea',.8),0);world('#e4f2f6','#c8d0cc',.8);area((-6,7,8),(0,0,0),1500,1.4,'#fff0d8')
    if k==1:# すのこ
        for i in range(-12,13):box((i*.92,0,-1),(.86,24,.12),mat('#c89a66',.5,wood=True,col2='#9a6a3c',coat=.25,noise=1.4+r.random()),.04)
        box((0,0,-1.4),(30,30,.1),mat('#3a2c20',.8),0);world('#f4ece0','#a89880',.7);area((-6,7,8),(0,0,0),1500,1.4,'#fff0d8')
    if k==2:box((0,0,-1),(30,30,.1),mat('#e8e2d8',.22,coat=.8,col2='#c8bcae',noise=1.1),0);[ball((r.uniform(-9,9),r.uniform(-12,12),-.90),(.04+r.random()*.10,.04+r.random()*.1,.03),mat('#ffffff',.02,trans=1,ior=1.33),seg=16) for _ in range(120)];world('#f4f0ea','#c8c0b4',.75);area((-6,7,8),(0,0,0),1400,1.4,'#fff0dc')
    if k==3:
        for x in range(-9,10):
            for y in range(-14,15):
                h=[(1.0*cos(j*pi/3)*.56,1.0*sin(j*pi/3)*.56) for j in range(6)];extrude(h,.1,mat(['#24504a','#2c5e56','#1f4640','#336a60'][r.randrange(4)],.12,coat=.9),(x*.87,y*1.0+(.5 if x%2 else 0),-1),.02)
        box((0,0,-1.08),(30,30,.1),mat('#c8b070',.6),0);world('#b8d0c8','#506860',.6);area((-6,7,8),(0,0,0),1300,1.4,'#fff0d8')
    # 窓から落ちる葉の影
    if k in(0,2):
        gm=mat('#5a8a5a',.6)
        for t in range(3):
            bx,by=-6.5+t*1.4,7.5-t*.7
            for j in range(7):leaf((bx+1.5+j*.55,by-j*.62-1,1.6),(-2.2 if j%2 else .5)+t*.3,1.3,gm).visible_camera=False
    cam((0,0,24),(0,0,0),ortho=20 if k!=0 else 18);shot(O+f'bg{k}.png',900,1170,False)

def title():
    rs();f=D.fonts.load('/home/claude/b/f/soap.ttf');cs=[0,1,4,3, 5,2,0,4,1]
    for i,ch in enumerate('SOAPSTACK'):
        r=0 if i<4 else 1;j=i if i<4 else i-4;x=((j-1.5) if r==0 else (j-2))*1.732*.985;y=.72-r*1.5*.985;c=C[cs[i]];m=mat(c,.22,sss=.45,coat=.7,bump=.03,scale=5);extrude(hx(.93),.26,m,(x,y,0),.06,(0,0,0))
        t=D.curves.new('t','FONT');t.body=ch;t.font=f;t.size=1.72;t.align_x='CENTER';t.align_y='CENTER';t.extrude=.05;t.bevel_depth=.045;t.bevel_resolution=4;t.offset=0;o=D.objects.new('t',t);o.location=(x,y-.02,.20);bpy.context.collection.objects.link(o);t.materials.append(mat('#ffffff',.25,coat=.8))
    world('#f0f6f8','#b8c4c4',.75);area((-4,5,7),(0,0,0),620,2.6,'#fff6e8');area((5,-2,3),(0,0,0),120,3,'#d8ecff');e=math.radians(74);cam(Vector((0,-20*cos(e),20*sin(e))),(0,0,0),ortho=9.0);shot('/home/claude/soap/b/big/title.png',1300,600,True)
for a in(sys.argv[1:] or[f's{i}' for i in range(8)]+['cell','lock','bg0','bg1','bg2','bg3']):
    if a[:2]=='bg':bg(int(a[2:]))
    elif a[0]=='s':soap(int(a[1:]))
    elif a=='title':title()
    else:cell(a)
