# ピザ窯の店。ぜんぶ真上から
import sys;sys.path.insert(0,'/home/claude/b')
from pro import *
from math import sin,cos,pi
from mathutils import noise as NZ
O='/home/claude/forno/b/o/'
def rs(s=40):base(int(os.environ.get('S',s)),.05,'Medium High Contrast')
def light(e=.78):world('#eef2f6','#c8b8a0',.8*e);area((-3,4,6),(0,0,0),420*e,2.4,'#fff2dc');area((4,-3,5),(0,0,0),90*e,4,'#dfe8ff')
def top(n,w,h,ppu=240,clear=True):
    c=cam((0,0,20),(0,0,0),ortho=h);c.rotation_euler=(0,0,0);shot(O+n+'.png',round(w*ppu),round(h*ppu),clear)
def catch(r=.93,z=0):cyl((0,0,z-.05),r,.1,mat('#ffffff'),0);bpy.context.object.is_shadow_catcher=True
def mesh(V,F,m):me=D.meshes.new('m');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);o=D.objects.new('m',me);bpy.context.collection.objects.link(o);return o
def disc(f,R=1,m=None,nr=70,na=160,edge=lambda a:1):
    """高さ f(r,a) の円盤"""
    V=[(0,0,f(0,0))];F=[]
    for i in range(1,nr+1):
        for j in range(na):a=j/na*2*pi;r=i/nr;q=r*R*edge(a);V.append((cos(a)*q,sin(a)*q,f(r,a)))
    for j in range(na):F.append((0,1+j,1+(j+1)%na))
    for i in range(nr-1):
        for j in range(na):a=1+i*na+j;b=1+i*na+(j+1)%na;F.append((a,a+na,b+na,b))
    return mesh(V,F,m)
def spots(m,hi,thr,col,sc=7):
    # こげ目をかさねる
    nt=m.node_tree;n=nt.nodes;l=nt.links;b=n['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None;tc=n.new('ShaderNodeTexCoord');z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=sc;z.inputs['Detail'].default_value=3;l.new(tc.outputs['Object'],z.inputs['Vector']);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=thr;r.color_ramp.elements[1].position=thr+.10;l.new(z.outputs[0],r.inputs[0]);x=n.new('ShaderNodeMixRGB');x.inputs[2].default_value=hexc(col);x.inputs[1].default_value=hexc(hi)
    if src:l.new(src,x.inputs[1])
    l.new(r.outputs[0],x.inputs[0]);l.new(x.outputs[0],b.inputs['Base Color']);return m
def crust(k):
    rs();e=lambda a:1+.018*NZ.noise(Vector((cos(a)*1.6,sin(a)*1.6,k)))+.008*sin(a*5+1)
    def f(r,a):
        x,y=cos(a)*r,sin(a)*r;t=max(0,1-((r-.905)/.105)**2);b=math.sqrt(t)*(.11+.10*k)+(.035*k*NZ.noise(Vector((x*5,y*5,3))) if r>.8 else 0);return .03+b*(1+.5*k*max(0,NZ.noise(Vector((x*3.4,y*3.4,9)))))+.006*NZ.noise(Vector((x*12,y*12,1)))
    m=mat('#f3e4c6',.75,bump=.12,scale=16,sss=.2) if not k else spots(mat('#dfa254',.6,bump=.35,scale=22,col2='#c9802e',noise=5),'#dfa254',.60,'#4a2410',8)
    disc(f,1.0,m,90,200,e);light();top('c%d'%k,2.24,2.24)
def sauce(k):
    rs();catch(.86,-.0);c=(('#c42a14','#a81c0c'),('#f7edd8','#efe0c2'),('#5f8a2c','#46701c'))[k];m=mat(c[0],.28,coat=.5,bump=.16,scale=18,col2=c[1],noise=7,sss=.15)
    def f(r,a):th=(r*7-a/(2*pi))%1;return .015+.018*abs(sin(th*pi))*(1-r**8)+.01*NZ.noise(Vector((cos(a)*r*9,sin(a)*r*9,k)))-.03*max(0,r-.95)/.05
    disc(f,.80,m,90,200,lambda a:1+.035*NZ.noise(Vector((cos(a)*2.4,sin(a)*2.4,k*5+1)))+.012*sin(a*9));light();top('s%d'%k,2.24,2.24)
def pts(n,R,mn,seed):
    r=random.Random(seed);P=[];t=0
    while len(P)<n and t<9000:
        t+=1;a=r.random()*2*pi;q=R*math.sqrt(r.random());p=(cos(a)*q,sin(a)*q)
        if all(math.hypot(p[0]-u[0],p[1]-u[1])>mn for u in P):P.append(p)
    return P
def leaf(p,s,a,m,cu=.25):
    V=[];F=[];n=12
    for i in range(n+1):
        t=i/n;w=.42*sin(pi*(t*.94+.03))**.75
        for j in range(7):u=(j/6-.5)*2;x=u*w;V.append(((t-.5)*1.5*s,x*s,(.05+cu*(1-u*u)*.35*sin(t*pi)-.05*(1-abs(u))**6+.05*sin(t*9))*s))
    for i in range(n):
        for j in range(6):q=i*7+j;F.append((q,q+7,q+8,q+1))
    o=mesh(V,F,m);o.location=(p[0],p[1],.03);o.rotation_euler=(0,0,a);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.012;x=o.modifiers.new('u','SUBSURF');x.levels=x.render_levels=2;return o
def mush(p,s,a,z=.05,tl=(0,0)):
    poly=[(-.5,.02),(-.48,.22),(-.3,.42),(0,.5),(.3,.42),(.48,.22),(.5,.02),(.36,-.05),(.14,-.02),(.12,-.42),(0,-.47),(-.12,-.42),(-.14,-.02),(-.36,-.05)];o=extrude([(x*s,y*s) for x,y in poly],.035,mat('#f1e4cc',.6,sss=.3,bump=.08,scale=30),(p[0],p[1],z),.02,(tl[0],tl[1],a));q=extrude([(x*s,y*s) for x,y in[(-.5,.0),(-.48,.22),(-.3,.42),(0,.5),(.3,.42),(.48,.22),(.5,.0),(.42,.02),(.38,.2),(.24,.33),(0,.4),(-.24,.33),(-.38,.2),(-.42,.02)]],.045,mat('#a07448',.6),(p[0],p[1],z),.016,(tl[0],tl[1],a));[extrude([(x*s,y*s) for x,y in[(sx*.34,.02),(sx*.32,.10),(sx*.15,.10),(sx*.15,.02)]],.05,mat('#8a6848',.7),(p[0],p[1],z),.004,(tl[0],tl[1],a)) for sx in(-1,1)]
def shrimp(p,s,a,z=.09,tl=(0,0)):
    e=empty((p[0],p[1],z),(tl[0],tl[1],a));m=[mat('#f08a5a',.35,sss=.4,coat=.4),mat('#fbd9c4',.35,sss=.5,coat=.4)]
    for i in range(9):t=i/8;b=-.4+t*3.9;r=.26*s;ball((cos(b)*r,sin(b)*r,0),(s*(.23-.11*t),s*(.15-.04*t),s*(.20-.09*t)),m[i%2],(0,0,b+pi/2*0),e,24)
    b=3.75;[ball((cos(b)*.26*s+cos(b+q)*.15*s,sin(b)*.26*s+sin(b+q)*.15*s,0),(s*.17,s*.075,s*.03),mat('#d8502c',.4,coat=.4),(0,0,b+q),e,20) for q in(1.1,1.9)]
def item(k,p,a,R,z=.0,pile=0):
    """具をひとつ置く"""
    tl=(R.gauss(0,.35)*pile,R.gauss(0,.35)*pile);x,y=p
    if k=='moz':o=ball((x,y,.04+z),(.17,.155,.055),mat('#fdfaf2',.25,sss=.5,coat=.4,bump=.05,scale=12),(tl[0],tl[1],a))
    if k=='bas':leaf(p,.27*(1-.2*pile)*R.uniform(.85,1.1),a,mat('#3f7a24',.35,coat=.35,bump=.1,scale=14,col2='#2f6218')).location.z=.03+z;bpy.context.view_layer.update()
    if k=='sal':
        cyl((x,y,.04+z),.185,.035,spots(mat('#b8281c',.4,bump=.15,scale=30,coat=.3),'#b8281c',.60,'#f0b8a0',26),.012,(tl[0],tl[1],a));ring((x,y,.045+z),.182,.016,mat('#8a1c14',.5),(tl[0],tl[1],0))
    if k=='mus':mush(p,.36,a,.05+z,tl)
    if k=='oli':ring((x,y,.06+z),.075,.043,mat('#241c28',.18,coat=.8),(tl[0]*1.6,tl[1]*1.6,0))
    if k=='pep':
        q=[(cos(b)*.17,sin(b)*.17,0) for b in[-1.2+i*.4 for i in range(7)]];o=tube(q,.032,mat(R.choice(['#d8281c','#e8a81c','#4a8a24']),.2,coat=.7));o.location=(x-cos(a)*.1,y-sin(a)*.1,.06+z);o.rotation_euler=(tl[0],tl[1],a)
    if k=='ham':
        V=[];F=[];n=14;w=.24
        for i in range(n+1):
            for j in range(9):u=(j/8-.5)*2;t=i/n*2-1;V.append((t*w*(1.25+.1*sin(j)),u*w*.62*(1+.15*sin(i*1.3)),.05+.045*sin(t*7+u*1.4+x*9)+.02*sin(u*5+y*5)))
        for i in range(n):
            for j in range(8):q=i*9+j;F.append((q,q+9,q+10,q+1))
        o=mesh(V,F,spots(mat('#e8888a',.35,coat=.4,sss=.3),'#e8888a',.62,'#fbe4dc',5));o.location=(x,y,z);o.rotation_euler=(tl[0],tl[1],a);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.012;q=o.modifiers.new('u','SUBSURF');q.levels=q.render_levels=2
    if k=='shr':shrimp(p,.50,a,.10+z,tl)
    if k=='cor':ball((x,y,.035+z),(.05,.038,.038),mat('#f6c22c',.25,sss=.4,coat=.5),(tl[0],tl[1],a),None,20)
    if k=='egg':
        disc(lambda r,b:.05+.03*(1-r**4),.36,mat('#fdf8ee',.2,sss=.5,coat=.5),30,90,lambda b:1+.10*sin(b*3+x)+.05*sin(b*5+1)).location=(x,y,z);ball((x+.03,y+.02,.09+z),(.135,.135,.085),mat('#f29a14',.10,sss=.4,coat=1))
TP=dict(moz=(9,.66,.40),bas=(7,.60,.42),sal=(8,.62,.42),mus=(9,.62,.38),oli=(14,.66,.27),pep=(12,.62,.32),egg=(1,0,1),ham=(6,.52,.46),shr=(7,.58,.42),cor=(56,.70,.10))
KS=list(TP)
def topg(k):
    rs();catch(.9);n,R_,mn=TP[k];R=random.Random(7+KS.index(k)*3)
    for p in(pts(n,R_,mn,11+KS.index(k)*5) if n>1 else[(0,0)]):item(k,p,R.random()*6.28,R)
    light();top('t_'+k,2.24,2.24)
def melt():
    rs();catch(.9);m=spots(mat('#fbf0d4',.25,sss=.4,coat=.6,bump=.12,scale=9,col2='#f6dca0',noise=5),'#fbf0d4',.63,'#b8702a',9)
    for i,p in enumerate(pts(9,.66,.40,11)):disc(lambda r,b:.012+.035*(1-r**3)+.01*NZ.noise(Vector((cos(b)*r*4,sin(b)*r*4,i))),.25,m,24,70,lambda b,i=i:1+.22*NZ.noise(Vector((cos(b)*1.5,sin(b)*1.5,i*3)))+.05*sin(b*4+i)).location=(p[0],p[1],0)
    light();top('t_melt',2.24,2.24)
def bowl(k):
    rs(36);catch(1.6,-.5);w=mat('#f6f1e6',.2,coat=.8);lathe([(.35,-.5),(.55,-.48),(.86,-.05),(.98,.24),(1.0,.27),(.96,.29),(.92,.24),(.80,-.02),(.5,-.30),(.2,-.33)],w);ring((0,0,.27),.965,.028,mat('#2f5fa8',.3,coat=.6));R=random.Random(3)
    if k in('s0','s1','s2'):
        c=(('#c42a14','#a81c0c'),('#f7edd8','#efe0c2'),('#5f8a2c','#46701c'))[int(k[1])];disc(lambda r,a:.05+.03*sin(r*9-a)*(1-r)+.012*NZ.noise(Vector((cos(a)*r*6,sin(a)*r*6,1))),.90,mat(c[0],.2,coat=.7,bump=.15,scale=12,col2=c[1],noise=6));W=mat('#b8824a',.5,wood=True,col2='#8a5a2c');tube([(.15,.1,.12),(.7,.62,.34),(1.05,.95,.42)],.07,W);ball((.05,.02,.10),(.26,.2,.07),W,(0,0,.75))
    elif k=='egg':
        [ball((x,y,.18),(.27,.27,.34),mat(c,.5,sss=.2),(.5*(i-1),.9,a)) for i,(x,y,a,c) in enumerate(((-.36,-.22,.4,'#e8c09a'),(.32,-.30,2.4,'#f2dcc4'),(-.02,.36,1.2,'#deb084'),(.0,.0,4,'#f0d4b4')))]
    else:
        n=dict(moz=46,bas=60,sal=34,mus=52,oli=150,pep=110,ham=26,shr=36,cor=620)[k]
        for i in range(n):
            t=i/n;q=.74*math.sqrt(R.random())*(1-.35*t);a=R.random()*6.28;item(k,(cos(a)*q,sin(a)*q),R.random()*6.28,R,-.20+.42*t*(1-q*.4),1)
    light();top('b_'+k,2.24,2.24,200)
def dough():
    rs();catch(3,-.2);W=mat('#c08a50',.5,wood=True,col2='#9a6630',coat=.3);box((0,0,-.14),(3.6,2.24,.12),W,.05)
    for x,y,w,h in((0,1.12,3.7,.14),(0,-1.12,3.7,.14),(-1.8,0,.14,2.3),(1.8,0,.14,2.3)):box((x,y,0),(w,h,.4),W,.04)
    F_=mat('#f6ead2',.8,bump=.1,scale=12,sss=.3)
    for i in range(6):x,y=(i%3-1)*1.08,(i//3-.5)*.98;ball((x,y,.05),(.44,.43,.26),F_,(0,0,i))
    R=random.Random(1);[ball((R.uniform(-1.6,1.6),R.uniform(-1,1),-.06),R.uniform(.006,.016),mat('#ffffff',.9),seg=8) for _ in range(300)];light();top('dough',3.9,2.55,150)
def ball1():rs();catch(1);ball((0,0,.1),(.45,.44,.28),mat('#f6ead2',.8,bump=.1,scale=12,sss=.3));light();top('ball',1.12,1.12,200)
def board():
    rs();catch(3,-.1);W=mat('#c8975a',.45,wood=True,col2='#a8743a',coat=.35);o=cyl((0,0,0),1.24,.12,W,.03,v=128);box((0,-1.52,0),(.42,.9,.12),W,.06);cyl((0,-1.82,.05),.07,.1,mat('#3a2412',.9),0);R=random.Random(4)
    F_=mat('#fffaf0',.95);[ball((cos(a)*q,sin(a)*q,.062),(s,s,s*.3),F_,seg=8) for a,q,s in[(R.random()*6.28,1.18*math.sqrt(R.random()),R.uniform(.004,.013)) for _ in range(420)]];light();top('board',2.64,3.4,180)
def plate():rs();catch(3,-.1);lathe([(.6,-.08),(.75,-.06),(1.06,.02),(1.16,.06),(1.17,.08),(1.14,.085),(1.04,.045),(.78,-.01),(.2,-.015)],mat('#faf6ee',.15,coat=.9));ring((0,0,.082),1.12,.012,mat('#2f5fa8',.3));light();top('plate',2.5,2.5,160)
def oven():
    s=rs(48);W,H=8.6,3.3;R=random.Random(9);cs=['#8a5a3c','#7a4c32','#94664a','#6e4530']
    for j in range(-6,7):
        for i in range(-10,11):x=i*.92+(j%2)*.46;y=j*.5;box((x,y,-.1),(.88,.46,.2),mat(R.choice(cs),.9,bump=.5,scale=9,col2='#5a3a2a'),.03)
    ash=mat('#4a403a',.95,bump=.8,scale=18,col2='#8a8078')
    # 奥の火床
    for i in range(170):x=R.uniform(-4.4,4.4);y=1.32+R.gauss(0,.13);z=R.uniform(0,.14);ball((x,y,z),(R.uniform(.05,.16),R.uniform(.05,.12),R.uniform(.04,.1)),ash if R.random()<.45 else mat(R.choice(['#ff5a14','#ff7a1c','#e83a0c']),.9,emit=R.choice([2.2,4,6])),(0,0,R.random()*3),seg=16)
    for i in range(6):
        x=-3.9+i*1.55+R.uniform(-.2,.2);tube([(x-.7,1.38+R.uniform(-.1,.1),.14),(x,1.42,.2),(x+.7,1.36+R.uniform(-.1,.12),.16)],.10,mat('#2e201a',.95,bump=.8,scale=8,col2='#6a3a20'))
    world('#40281c','#30180c',.7);area((0,3.2,2.2),(0,0,0),260,7,'#ff8a3a');area((0,-3,6),(0,-1,0),170,6,'#ffe0b8');top('oven',W,H,150,False)
def floor(k):
    s=rs(28);pal=(('#c8693e','#b85a34','#f0e4d0'),('#f4efe2','#2f62a8','#e0b030'),('#e8dfc8','#5f7a4a','#8a3a2a'),('#ece4d6','#2a2a30','#a82a24'))[k];A,B,C=[mat(c,.35,coat=.4,bump=.06,scale=10) for c in pal];g=mat('#a89a84',.9);box((0,0,-.2),(14,14,.1),g,0)
    for i in range(-5,6):
        for j in range(-4,5):
            box((i,j,-.1),(.965,.965,.12),(A if (i+j)%2 or k==1 else (A if k==0 else B)),.02)
            if k==0 and (i+j)%2==0:box((i,j,-.065),(.34,.34,.06),B,.01,(0,0,pi/4))
            if k==1:
                for q in range(4):o=box((i+cos(q*pi/2+pi/4)*.30,j+sin(q*pi/2+pi/4)*.30,-.062),(.34,.13,.05),B,.03,(0,0,q*pi/2+pi/4))
                cyl((i,j,-.05),.11,.07,C,.01);[cyl((i+a*.48,j+b*.48,-.055),.10,.06,B,.01) for a in(-1,1) for b in(-1,1)]
            if k==2:cyl((i,j,-.05),.26,.05,C if (i+j)%2 else A,.01);cyl((i,j,-.045),.16,.06,A if (i+j)%2 else C,.01)
            if k==3 and (i+j)%2==0:box((i,j,-.05),(.3,.3,.06),C,.01,(0,0,pi/4))
    world('#f0f4f8','#d8c8b0',.75);area((-4,5,8),(0,0,0),1500,3,'#fff0d8');top('fl%d'%k,9,6,120,False)
def slab():
    rs(28);box((0,0,-.1),(9.4,4,.2),mat('#efe9df',.22,coat=.7,bump=.02,scale=6,col2='#d8d0c6',noise=2.2),.05);world('#f4f6f8','#d8ccb8',.85);area((-4,5,8),(0,0,0),900,3,'#fff0d8');top('slab',9,3,120,False)
def head(k):
    rs(48);sk=['#f0c49c','#e8b488','#c88a5a','#f4d0b0','#8a5838','#eec094','#dca478','#f2c8a4'][k];cl=['#2f5fa8','#f4efe4','#d8a020','#a82a24','#3f7a5a','#6a4a8a','#2a2a30','#e07a4a'][k];S=mat(sk,.5,sss=.4);C=mat(cl,.85,sheen=.4,bump=.25,scale=60);catch(3,-.9)
    fuse([ball((0,.10,-.35),(1.02,.42,.34)),ball((-.80,-.10,-.42),(.30,.42,.26)),ball((.80,-.10,-.42),(.30,.42,.26)),ball((-.78,-.48,-.50),(.21,.34,.19)),ball((.78,-.48,-.50),(.21,.34,.19))],C,.03,8)
    for s in(-1,1):tube([(s*.78,-.62,-.52),(s*.66,-.90,-.52),(s*.44,-1.04,-.50)],.135,S);ball((s*.38,-1.05,-.50),(.15,.14,.09),S,(0,0,s*.4));[tube([(s*(.34-i*.055),-1.08,-.48),(s*(.24-i*.05),-1.20,-.50)],.038,S) for i in range(3)]
    ball((0,-.02,.25),(.44,.52,.50),S);ball((0,-.55,.20),(.075,.12,.09),S);[ball((s*.445,-.04,.18),(.06,.10,.12),S) for s in(-1,1)]
    hc=['#3a2418','#c8a050','#1c1614','#7a3a1c','#141010','#d8d4cc','#5a3a22','#2a1c16'][k];H=mat(hc,.45,bump=.6,scale=20,coat=.25)
    def strands(n,f,r=.022):
        R=random.Random(k)
        for i in range(n):tube(f(R,i/n),r*R.uniform(.7,1.2),H)
    cap=lambda sx=1,sy=1,y=.05,z=.30:ball((0,y,z),(.485*sx,.52*sy,.53),H)
    def sweep(R,t):
        a=t*pi*2;return[(R.uniform(-.03,.03),.06,.84),(cos(a)*.30,.05+sin(a)*.32,.74),(cos(a)*.47,.05+sin(a)*.50+.02,.42),(cos(a+.12)*.49,.05+sin(a+.12)*.51,.18)]
    if k==0:cap();strands(170,sweep)
    if k==1:cap();strands(170,sweep);ball((0,.42,.52),(.27,.25,.25),H);R=random.Random(2);[tube([(cos(a)*.10,.42+sin(a)*.10,.78),(cos(a+.8)*.24,.42+sin(a+.8)*.23,.68),(cos(a+1.6)*.28,.42+sin(a+1.6)*.26,.5)],.022,H) for a in[i*.21 for i in range(30)]];ring((0,.40,.44),.24,.035,mat('#d83a4a',.4))
    if k==2:R=random.Random(5);[ball((cos(a)*q,.08+sin(a)*q*1.05,.36+.50*math.sqrt(max(0,1-(q/.58)**2))),R.uniform(.075,.12),H,seg=16) for a,q in[(i*2.4,.58*math.sqrt((i+.5)/120)) for i in range(120)]]
    if k==3:# 麦わら帽子
        St=mat('#e0bc70',.8,bump=.5,scale=50,col2='#c89a48',noise=20);lathe([(.92,.28),(.93,.31),(.55,.36),(.50,.40),(.47,.66),(.40,.76),(.2,.80),(.01,.80)],St,(0,.04,0));ring((0,.04,.42),.52,.05,mat('#a82a24',.6));[ring((0,.04,.315+.008*(i%2)),.58+i*.055,.018,St) for i in range(7)]
    if k==4:cap(.97,.97);strands(150,lambda R,t:[(cos(t*6.28*5)*.1,.05+sin(t*6.28*5)*.1,.82),(cos(t*6.28)*.34,.05+sin(t*6.28)*.36,.68),(cos(t*6.28)*.47,.05+sin(t*6.28)*.49,.34)],.03)
    if k==5:# 白髪、頭頂うすめ
        [tube([(cos(a)*.36,.05+sin(a)*.42,.60),(cos(a)*.47,.05+sin(a)*.51,.34),(cos(a+.1)*.48,.05+sin(a+.1)*.53,.10)],.028,H) for a in[-.35+i*(pi+.7)/90 for i in range(90)]];[tube([(s*.12,-.47,.40),(s*.24,-.47,.40),(s*.40,-.38,.38),(s*.46,-.05,.34)],.018,mat('#b8923a',.3,metal=1)) for s in(-1,1)]
    if k==6:# 帽子(キャスケット)
        T=mat('#5a5f4a',.9,bump=.5,scale=60,col2='#70745a',noise=30);ball((0,.08,.44),(.60,.60,.34),T);ball((0,-.42,.38),(.40,.24,.06),T);ball((0,.08,.79),.05,T);[tube([(0,.08,.79),(cos(a)*.36,.08+sin(a)*.36,.71),(cos(a)*.60,.08+sin(a)*.60,.46)],.010,mat('#3f4334',.9)) for a in[i*pi/4 for i in range(8)]]
    if k==7:# 長い髪
        cap();strands(150,sweep);R=random.Random(3);[tube([(x*.5,.2,.70),(x*.9,.46,.42),(x*1.1+R.uniform(-.05,.05),.62,.0),(x*1.0+R.uniform(-.08,.08),.80,-.06)],.03,H) for x in[R.uniform(-.44,.44) for _ in range(90)]];tube([(-.40,-.12,.62),(0,-.10,.86),(.40,-.12,.62)],.05,mat('#f0b030',.4))
    light(.9);top('h%d'%k,2.5,2.5,170)
def glass():
    rs();catch(1.2,-.02);lathe([(.40,0),(.46,.9),(.48,.92),(.45,.92),(.38,.1),(.1,.08)],mat('#eaf4f4',.05,trans=.8,coat=1));cyl((0,0,.42),.42,.8,mat('#f4e070',.1,trans=.45,coat=.6,sss=.3),.02);cyl((.12,.10,.86),.22,.05,mat('#f8d838',.3,coat=.5),.015,(.2,.1,0));cyl((.12,.10,.885),.185,.04,mat('#fdf4b8',.3),.01,(.2,.1,0));[tube([(.12,.10,.92),(.12+cos(a)*.17,.10+sin(a)*.17,.92+.01)],.010,mat('#f8d838',.4)) for a in[i*pi/4 for i in range(8)]];[box((x,y,.84),(.17,.17,.12),mat('#ffffff',.05,trans=.8,coat=1),.03,(.2,.3,a)) for x,y,a in((-.2,-.05,.4),(.02,-.24,1.1),(-.12,.24,.8))];tube([(-.1,-.1,.4),(-.34,-.36,1.3)],.035,mat('#d8342a',.4));light();top('soda',1.3,1.3,200)
def wood():rs(24);[box((0,(i-2)*.62,-.1),(9.4,.60,.2),mat('#7a4a26',.4,wood=True,col2='#5a3218',coat=.3,noise=3.0+i*.3),.02) for i in range(5)];light(1);top('wood',9,2.6,110,False)
def go(a):
    if a=='pz':
        [crust(k) for k in(0,1)];[sauce(k) for k in range(3)];[topg(k) for k in KS];melt()
    if a=='bw':[bowl(k) for k in['s0','s1','s2']+KS]
    if a=='bg':dough();ball1();board();plate();glass();oven();slab();[floor(k) for k in range(4)]
    if a=='hd':[head(k) for k in range(8)]
    if a in globals() and a not in('pz',):globals()[a]()
for a in(sys.argv[1:] or['pz','bw','hd','bg']):go(a) if '=' not in a else globals()[a.split('=')[0]](int(a.split('=')[1]) if a.split('=')[1].isdigit() else a.split('=')[1])
