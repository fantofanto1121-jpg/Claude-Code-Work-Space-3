# 街の区画。真上から見た1マス
import sys;sys.path.insert(0,'/home/claude/b');sys.path.insert(0,'/home/claude/peak/b')
from pro import *
from math import sin,cos,pi
from land import leaftree,inst
from mathutils import noise as NZ
O='/home/claude/metro/b/o/';R=random.Random
def rs():base(int(os.environ.get('S','30')),.05,'Medium High Contrast');bpy.context.scene.cycles.max_bounces=4;box((0,0,-.1),(4,4,.2),mat('#5a5e66',.9,bump=.2,scale=30),0);box((0,0,.02),(3.62,3.62,.10),mat('#b8b4aa',.9,bump=.15,scale=20),.05)
G=lambda:mat('#7fae4a',.95,bump=.5,scale=14,col2='#6a9a3c',noise=4)
def lot(m=None,s=3.4):box((0,0,.07),(s,s,.08),m or G(),.04)
T=[]
def trees(P,s=(.5,.8),seed=1):
    global T
    T=[leaftree(('#3f7a2c','#5a9a3a','#8abc50'),1,3,'b',2600,.09),leaftree(('#2f6a34','#4a8a40','#74a84c'),1,8,'b',2600,.09)]
    for t in T:t.hide_render=True
    r=R(seed)
    for x,y in P:q=inst(r.choice(T),(x,y,.0),r.uniform(*s)*.62,r.random()*6);q.hide_render=False;q.scale.z*=.45
def roof(x,y,w,d,h,c,rot=0,wall='#efe4d0',ch=True):
    """寄せ棟ではなく切り妻。棟は横向き"""
    e=empty((x,y,.1),(0,0,rot));box((0,0,h/2),(w*.94,d*.9,h),mat(wall,.8),.01,parent=e);m=mat(c,.75,bump=.35,scale=22);k=d*.34
    for s in(-1,1):
        me=D.meshes.new('r');V=[(-w/2,0,h+k),(w/2,0,h+k),(w/2,s*d/2,h-.03),(-w/2,s*d/2,h-.03)];me.from_pydata(V,[],[(0,1,2,3)]);me.materials.append(m);o=D.objects.new('r',me);bpy.context.collection.objects.link(o);o.parent=e;q=o.modifiers.new('s','SOLIDIFY');q.thickness=.06;q.offset=0
        [box((-w/2+w*(i+.5)/9,s*d*.27,h+k*.46+.05),(.025,d*.52,.02),mat(c,.6),0,(-s*math.atan2(k,d/2),0,0),e) for i in range(9)]
    box((0,0,h+k+.02),(w*1.0,.09,.05),m,.01,parent=e)
    if ch:box((w*.26,d*.16,h+k*.95),(.22,.22,.36),mat('#8a5a48',.9),.01,parent=e)
def car(x,y,r,c):e=empty((x,y,.12),(0,0,r));box((0,0,.10),(.62,.30,.16),mat(c,.25,coat=.9),.05,parent=e);box((-.03,0,.21),(.32,.25,.12),mat('#22303a',.15,coat=1),.04,parent=e);box((-.03,0,.275),(.26,.23,.02),mat(c,.25,coat=.9),.008,parent=e)
def flat(x,y,w,d,h,c,seed=0,rim='#e8e4da'):
    box((x,y,h/2+.1),(w,d,h),mat(c,.8),.02);[box(p,s,mat(rim,.8),.01) for p,s in(((x,y+d/2-.05,h+.14),(w,.10,.12)),((x,y-d/2+.05,h+.14),(w,.10,.12)),((x-w/2+.05,y,h+.14),(.10,d,.12)),((x+w/2-.05,y,h+.14),(.10,d,.12)))];r=R(seed)
    for i in range(3):box((x+r.uniform(-w*.3,w*.3),y+r.uniform(-d*.3,d*.3),h+.2),(r.uniform(.2,.42),r.uniform(.2,.36),.2),mat('#c0c4c8',.5,metal=.4),.02)
def light():world('#dfeaf8','#d8ccb0',.85);sun((.42,.50,0),4.4,.03,'#fff0d4')
def hs(c1,c2,c3,seed):
    rs();lot();roof(-.78,.82,1.45,1.25,.5,c1);roof(.85,.78,1.35,1.3,.5,c2,pi/2);roof(-.70,-.85,1.3,1.4,.5,c3,pi/2);r=R(seed);trees([(.55,-.55),(1.25,-1.25),(.35,-1.35),(1.3,-.35)],(.55,.85),seed);box((.0,-.02,.115),(.22,3.4,.012),mat('#d8ccb0',.9),0);car(.92,-.85,pi/2+.05,r.choice(['#c83a2c','#3a6ab0','#f0f0ea','#e8b02c']))
def t0():hs('#c8553a','#a84432','#c8553a',1)
def t1():hs('#4a7a9a','#3f6a88','#c8a04a',2)
def t2():hs('#6a7a5a','#c8553a','#4a7a9a',3)
def apt():rs();lot(mat('#a8a498',.9));flat(-.72,0,1.5,3.0,1.1,'#d8c8a8',1);flat(.95,.72,1.35,1.5,1.5,'#c89878',2);[car(.6+i*.42,-1.2,pi/2,c) for i,c in enumerate(('#c83a2c','#f0f0ea','#3a6ab0'))];trees([(1.4,-.35),(.4,-.35)],(.5,.6),3)
def office():rs();lot(mat('#c8c4ba',.8));flat(-.35,.35,2.2,2.2,1.9,'#7a9ab0',5,'#dfe8ec');box((-.35,.35,2.12),(1.2,1.2,.1),mat('#5a7a90',.4),.02);[box((-.35+i*.24-.48,.35,2.2),(.05,1.0,.04),mat('#e8eef0',.5),0) for i in range(5)];trees([(1.3,-1.3),(.5,-1.35),(-.4,-1.35),(1.35,-.4),(1.35,.6)],(.45,.6),4)
def park():rs();lot();P=mat('#e0d0a8',.95);ring((0,0,.10),.85,.10,P);bpy.context.object.scale=(1,1,.15);[box((cos(a)*1.3,sin(a)*1.3,.112),(1.0,.2,.012),P,0,(0,0,a)) for a in(pi/4,3*pi/4,5*pi/4,7*pi/4)];r=R(6);trees([(cos(a)*q,sin(a)*q) for a,q in[(i*pi/4+pi/8,1.4) for i in range(8)]]+[(0,0)],(.6,.9),5);[ball((r.uniform(-.6,.6),r.uniform(-.6,.6),.13),.05,mat(c,.7),seg=8) for c in('#e85a6a','#f0c830','#ffffff')*9]
def pond():rs();lot();ns=[(cos(a)*(1.12+.16*sin(a*3+1)),sin(a)*(1.0+.14*cos(a*2))) for a in[i*2*pi/48 for i in range(48)]];extrude(ns,.02,mat('#d8c898',.95),(0,0,.115),.03);extrude([(x*.90,y*.90) for x,y in ns],.02,mat('#3a94b8',.08,coat=1,bump=.12,scale=5,col2='#2f80a8',noise=1),(0,0,.135),.0);trees([(-1.35,1.3),(1.35,1.25),(1.4,-1.3),(-1.4,-1.25)],(.6,.85),7);[ball((x,y,.17),(.13,.11,.02),mat('#5aa04a',.6),seg=12) for x,y in((.45,-.35),(.62,-.18),(.35,-.12))];ball((-.35,.25,.18),(.12,.08,.06),mat('#ffffff',.6));ball((-.45,.27,.23),.04,mat('#ffffff',.6),seg=10)
def plaza():
    rs();lot(mat('#e4d4b4',.8));A,B=mat('#d8a878',.8),mat('#f0e6d0',.8)
    for i in range(3):ring((0,0,.11),.62+i*.38,.09,[A,B][i%2]);bpy.context.object.scale=(1,1,.1)
    cyl((0,0,.18),.52,.18,mat('#c8c4bc',.7),.03);cyl((0,0,.26),.44,.03,mat('#4aa8c8',.1,coat=1),0);cyl((0,0,.34),.14,.3,mat('#c8c4bc',.7),.02);ball((0,0,.52),.09,mat('#ffffff',.3));trees([(a*1.38,b*1.38) for a in(-1,1) for b in(-1,1)],(.5,.6),8);[box((cos(a)*1.0,sin(a)*1.0,.17),(.36,.13,.07),mat('#8a5a34',.7),.02,(0,0,a+pi/2)) for a in(0,pi/2,pi,3*pi/2)]
def school():rs();lot();box((-.95,.2,.12),(1.2,2.7,.02),mat('#c86a44',.95),0);[box((-.95+(i-1.5)*.24,.2,.135),(.02,2.6,.006),mat('#ffffff',.9),0) for i in range(4)];flat(.75,.55,1.4,2.0,.9,'#e8d8b0',7);trees([(.2,-1.3),(.8,-1.3),(1.4,-1.3),(-.2,1.35)],(.5,.65),9)
def church():rs();lot();roof(-.1,0,2.4,1.25,.7,'#5a6a78',0,'#f4efe4',False);box((1.25,0,.85),(.7,.7,1.5),mat('#f4efe4',.8),.02);cyl((1.25,0,1.85),.62,.6,mat('#5a6a78',.7),0,(0,0,pi/4),r2=.02,v=4);box((.0,0,1.18),(.6,1.2,.02),mat('#5a6a78',.7),0) if 0 else None;trees([(-1.4,1.3),(-.6,1.35),(.4,1.35),(-1.4,-1.3),(-.5,-1.35),(.5,-1.35)],(.5,.7),10)
def market():
    rs();lot(mat('#d0c4ac',.9));cs=['#d8443a','#3a7ab0','#e8a82c','#4a9a5a']
    for i in range(6):
        x,y=(i%2-.5)*1.7,(i//2-1)*1.12
        for j in range(6):box((x-.6+j*.24,y,.62),(.24,.86,.04),mat(cs[(i)%4] if j%2==0 else '#fbf6ea',.85),0,(.12,0,0))
    [car(0,-1.35+i*.0,pi/2,'#f0f0ea') for i in range(1)]
def parking():rs();lot(mat('#6a6e76',.9,bump=.2,scale=30));[box((-1.35+i*.54,y,.115),(.03,1.0,.006),mat('#ffffff',.9),0) for i in range(6) for y in(1.05,-1.05)];r=R(3);[car(-1.08+i*.54,y,pi/2,r.choice(['#c83a2c','#3a6ab0','#f0f0ea','#e8b02c','#2a2a30','#4a9a6a'])) for i in range(5) for y in(1.08,-1.08) if r.random()<.8]
def court():rs();lot();box((0,0,.125),(2.7,1.7,.02),mat('#3a7a9a',.9),0);w=mat('#ffffff',.9);[box(p,s,w,0) for p,s in(((0,.8,.14),(2.6,.03,.006)),((0,-.8,.14),(2.6,.03,.006)),((-1.28,0,.14),(.03,1.6,.006)),((1.28,0,.14),(.03,1.6,.006)),((-.65,0,.14),(.03,1.2,.006)),((.65,0,.14),(.03,1.2,.006)),((0,.6,.14),(2.6,.03,.006)),((0,-.6,.14),(2.6,.03,.006)),((0,0,.14),(1.3,.03,.006)))];box((0,0,.24),(.04,1.9,.22),mat('#f0f0ea',.8),0);trees([(-1.3,1.35),(0,1.38),(1.3,1.35),(-.7,-1.38),(.7,-1.38)],(.45,.6),11)
def farm():rs();lot(mat('#9a7448',.95,bump=.6,scale=12));[[ball((-1.35+i*.34,-1.35+j*.45,.16),(.13,.13,.11),mat(('#5a9a3a','#7ab04a','#4a8a3a')[(i//3)%3],.85,bump=.6,scale=20),seg=12) for j in range(5)] for i in range(9)];box((0,1.15,.35),(2.8,.8,.5),mat('#dff0f0',.1,trans=.5,coat=1),.05);[box((-1.4+i*.35,1.15,.62),(.03,.8,.03),mat('#ffffff',.6),0) for i in range(9)]
L=dict(t0=t0,t1=t1,t2=t2,apt=apt,office=office,park=park,pond=pond,plaza=plaza,school=school,church=church,market=market,parking=parking,court=court,farm=farm)
for k in(sys.argv[1:] or list(L)):L[k]();light();c=cam((0,0,30),(0,0,0),ortho=4);c.rotation_euler=(0,0,0);shot(O+k+'.png',300,300,False)
