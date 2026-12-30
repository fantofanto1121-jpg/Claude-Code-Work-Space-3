import sys;sys.path.insert(0,'/home/claude/b');from math import sin,cos,pi;import math
from pro import *
import json,os,random
O='/home/claude/bolt/b/o/';SH={k:dict(p=[(x,-y) for x,y in s['p']][::-1],h=[(x,-y) for x,y in s['h']]) for k,s in json.load(open('/home/claude/bolt/src/shapes.json')).items()};PPU=72*float(os.environ.get('Z',1))
def rs(s=26):base(int(os.environ.get('S',s)),.0,'Medium High Contrast');bpy.context.scene.cycles.max_bounces=4
def light():world('#f4f2ec','#a8a49c',.75);area((-5,6,7),(0,0,0),620,1.8,'#fff4e2');area((6,-3,5),(0,0,0),120,3,'#dce8ff')
MT=dict(br=lambda:mat('#d0983c',.32,metal=1,bump=.10,scale=30),st=lambda:mat('#b4bcc4',.34,metal=1,bump=.10,scale=30),co=lambda:mat('#c8744a',.32,metal=1,bump=.10,scale=30),re=lambda:mat('#c23a2c',.24,coat=.9),bl=lambda:mat('#2a5f9a',.24,coat=.9),gr=lambda:mat('#2f7a58',.24,coat=.9),cr=lambda:mat('#f0e4c8',.26,coat=.8),wa=lambda:mat('#7a4c2c',.4,wood=True,col2='#4e2c16',coat=.4,noise=1.3))
# 形ごとに使う素材
USE=dict(zip(SH,(('br','bl'),('st','wa'),('cr','re'),('gr','wa'),('co','bl'),('br','re'),('re','st'),('bl','br'),('cr','gr'),('st','re'),('br','co'),('gr','cr'),('wa','st'),('bl','co'))))
json.dump(USE,open('/home/claude/bolt/src/use.json','w'),separators=(',',':'))
def plate(k,mt):
    rs();s=SH[k];P=s['p'];m=MT[mt]();extrude([tuple(p) for p in P],.16,m,(0,0,0),.055)
    # ふちの飾り線: 塗りの板は金の細い線、金物は溝
    cx=sum(p[0] for p in P)/len(P);cy=sum(p[1] for p in P)/len(P);n=len(P);I=[]
    for i in range(n):
        a,b,c=P[i-1],P[i],P[(i+1)%n];t=(c[0]-a[0],c[1]-a[1]);l=math.hypot(*t) or 1;I.append((b[0]-t[1]/l*.20,b[1]+t[0]/l*.20,.137))
    ar=sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(n))
    if ar<0:I=[(2*P[i][0]-I[i][0],2*P[i][1]-I[i][1],.137) for i in range(n)]
    if k not in('gear','arch'):tube(I,.018,mat('#d8ac58',.25,metal=1) if mt in('re','bl','gr','wa','cr') else mat('#6a5a40' if mt=='br' else '#5a5e66',.5,metal=.8),cyclic=True)
    if k=='gear':ring((0,0,.137),1.62,.03,mat('#7a5a28',.4,metal=1));ring((0,0,.137),.30,.05,mat('#7a5a28',.4,metal=1))
    for x,y in s['h']:cyl((x,y,.139),.40,.012,mat('#1c1814',.8),.004);ring((x,y,.14),.41,.03,mat('#e0c080',.25,metal=1))
    light();W=max(abs(v) for p in P for v in p)*2+.5;cam((0,0,20),(0,0,0),ortho=W);shot(O+f'{k}_{mt}.png',round(W*PPU),round(W*PPU),True)
SC=['#d8382c','#2f78c8','#f2c12c','#2f9a5a','#e87a24','#7a4cb8','#f0ece0','#2a2c34']
def screw(i):
    rs();m=mat(SC[i],.26,coat=.9);lathe([(0,.30),(.18,.295),(.34,.26),(.46,.17),(.50,.06),(.50,0)],m);d=mat('#14120f' if i!=7 else '#c8a050',.6)
    # 色ごとに溝の形がちがう
    b_=lambda w,h,a=0:box((0,0,.285),(w*1.75,h*1.6,.06),d,.01,(0,0,a))
    t=i%4
    if t==0:b_(.26,.055);b_(.055,.26)
    if t==1:b_(.30,.065)
    if t==2:extrude([(cos(j*pi/3)*.24,sin(j*pi/3)*.24) for j in range(6)],.04,d,(0,0,.28),.005)
    if t==3:[b_(.29,.05,j*pi/3) for j in range(3)]
    ring((0,0,.035),.485,.03,mat('#c8a050',.25,metal=1));light();cam((0,0,20),(0,0,0),ortho=1.3);shot(O+f'n{i}.png',round(1.3*110),round(1.3*110),True)
def bg(k):
    rs(28);r=random.Random(5)
    if k==0:box((0,0,-1),(40,40,.2),mat('#e2c79a',.55,wood=True,col2='#c9a672',coat=.15,noise=.5),0);world('#fff8ec','#c8b8a0',.8)
    if k==1:box((0,0,-1),(40,40,.2),mat('#27506a',.8,bump=.25,scale=40,col2='#234860',noise=3),0);w=mat('#8ab4c8',.8);[box((0,y*1.25,-.898),(40,.018 if y%4 else .045,.004),w,0) for y in range(-16,17)];[box((x*1.25,0,-.898),(.018 if x%4 else .045,40,.004),w,0) for x in range(-16,17)];world('#d8e8f0','#8098a8',.7)
    if k==2:box((0,0,-1),(40,40,.2),mat('#3a3e44',.42,metal=.8,bump=.2,scale=14,col2='#2e3238',noise=2),0);[ball((x*1.6+(y%2)*.8,y*1.1,-.9),(.32,.09,.05),mat('#4a4e56',.35,metal=.9),(0,0,.8 if y%2 else -.8),seg=14) for x in range(-9,10) for y in range(-14,15)];world('#e8ecf0','#707880',.6)
    if k==3:box((0,0,-1),(40,40,.2),mat('#5a2f22',.6,bump=.45,scale=22,col2='#4a2419',noise=6,coat=.2),0);world('#f0dcc8','#806050',.6)
    area((-7,9,9),(0,0,0),1500,1.6,'#fff0dc');cam((0,0,24),(0,0,0),ortho=20);shot(O+f'bg{k}.png',900,1170,False)
def al():
    for k in SH:
        for m in USE[k]:plate(k,m)

def title():
    rs(30);f=D.fonts.load('/home/claude/b/f/bolt.ttf')
    def tx(t_,x,y,z,sz,m,a=0):
        t=D.curves.new('t','FONT');t.body=t_;t.font=f;t.size=sz;t.align_x='CENTER';t.align_y='CENTER';t.extrude=.05;t.bevel_depth=.03;o=D.objects.new('t',t);o.location=(x,y,z);o.rotation_euler=(0,0,a);bpy.context.collection.objects.link(o);t.materials.append(m)
    def scr(x,y,z,c,k,s):
        m=mat(c,.26,coat=.9);lathe([(0,.30*s),(.18*s,.295*s),(.34*s,.26*s),(.46*s,.17*s),(.50*s,.06*s),(.50*s,0)],m,(x,y,z));d=mat('#14120f',.6)
        for w,h in(((.5,.10),(.10,.5)) if k else ((.58,.11),)):box((x,y,z+.285*s),(w*s,h*s,.06*s),d,.01,(0,0,.5))
        ring((x,y,z+.035),.485*s,.03,mat('#c8a050',.25,metal=1))
    rp=lambda w,h,r:[(cx+cos(a0+i/6*pi/2)*r,cy+sin(a0+i/6*pi/2)*r) for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,pi/2),(-w/2+r,-h/2+r,pi),(w/2-r,-h/2+r,3*pi/2)) for i in range(7)]
    wt=mat('#fbf2dc',.3,coat=.6);go=mat('#d8ac58',.25,metal=1)
    # 上の板: Oの2文字はねじ
    red=mat('#c23a2c',.24,coat=.9);extrude(rp(8.6,2.5,.4),.2,red,(0,1.45,0),.06);tube([(x*.955,1.45+y*.87,.165) for x,y in rp(8.6,2.5,.4)],.025,go,cyclic=True)
    tx('L',-2.95,1.45,.17,2.5,wt);scr(-1.55,1.43,.1,'#f2c12c',1,1.42);scr(.05,1.43,.1,'#2f78c8',0,1.42);tx('S',1.6,1.45,.17,2.5,wt);tx('E',2.95,1.45,.17,2.5,wt)
    # 下の板: 左の1本だけでぶら下がる
    a=-.13;bl=mat('#23303c',.26,coat=.8);R=lambda x,y:(.25+x*cos(a)-y*sin(a),-1.45+x*sin(a)+y*cos(a));extrude(rp(8.9,2.4,.4),.2,bl,(.25,-1.45,-.35),.06,(0,0,a));tube([(*R(x*.957,y*.86),-.185) for x,y in rp(8.9,2.4,.4)],.025,go,cyclic=True)
    tx('SCREWS',*R(.38,0),-.18,2.35,mat('#f2c12c',.3,coat=.6),a);x,y=R(-3.95,.68);scr(x,y,-.25,'#2f9a5a',1,.62);x,y=R(3.95,.68);cyl((x,y,-.21),.24,.02,mat('#0c0c0e',.9),.004);ring((x,y,-.2),.25,.03,go)
    world('#f4f2ec','#a8a49c',.75);area((-5,6,7),(0,0,0),760,2.2,'#fff4e2');area((6,-3,5),(0,0,0),160,3,'#dce8ff');cam((0,0,20),(0,0,0),ortho=10.6);shot(O+'title.png',1300,900,True)
for a in(sys.argv[1:] or['all']):
    if a=='all':[screw(i) for i in range(8)];al();[bg(i) for i in range(4)]
    elif a[0]=='n':screw(int(a[1:]))
    elif a[:2]=='bg':bg(int(a[2:]))
    elif a=='pl':al()
    elif a=='title':title()
    else:plate(*a.split('_'))
