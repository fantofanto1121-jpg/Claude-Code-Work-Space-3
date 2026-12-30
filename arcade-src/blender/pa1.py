from donut import *
from pro import _mat,mat
SEL=sys.argv[1:];A='p/'
def want(k):return any(k.startswith(s) for s in SEL)
def ns(m):return m.node_tree.nodes,m.node_tree.links
def ramp(cols,scale=2,detail=8,dist=.8,rough=.6,stretch=(1,1,1),bump=.4,emit=None,thr=.5,coat=0,metal=0):
    """何色も混ざる模様の材質。cols=[(位置,色)...]"""
    m=D.materials.new('r');m.use_nodes=True;n,l=ns(m);b=n['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Metallic'].default_value=metal;tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=scale;z.inputs['Detail'].default_value=detail;z.inputs['Distortion'].default_value=dist;r=n.new('ShaderNodeValToRGB');l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],z.inputs['Vector']);l.new(z.outputs[0],r.inputs[0]);e=r.color_ramp.elements
    while len(e)<len(cols):e.new(.5)
    for q,(p,c) in zip(e,cols):q.position=p;q.color=hexc(c)
    l.new(r.outputs[0],b.inputs['Base Color'])
    if bump:bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.08;l.new(z.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    if emit:
        r2=n.new('ShaderNodeValToRGB');r2.color_ramp.elements[0].position=thr;r2.color_ramp.elements[1].position=min(1,thr+.1);r2.color_ramp.elements[0].color=(0,0,0,1);r2.color_ramp.elements[1].color=hexc(emit);l.new(z.outputs[0],r2.inputs[0]);l.new(r2.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=4
    return m
def gem(c):return mat(c,.1,coat=1,trans=.35,ior=1.5)
def sparks(p,n,sp,seed=0,col='#ffb347',up=.5,rng=1.5,r=.012):
    q=R(seed);m=_mat(col,.3,emit=5)
    for _ in range(n):
        d=Vector((q.gauss(0,1),q.gauss(0,1),abs(q.gauss(0,1))*up+q.gauss(0,.3))).normalized();a=Vector(p)+d*q.uniform(.1,rng);L=q.uniform(.05,.3)*sp;tube([tuple(a),tuple(a+d*L)],r*q.uniform(.5,1.4),m)
KEYS=(('key',780,1700),('wide',960,540),('sq',640,640))
# ======== BRICK & BRASS ========
BK={'ruby':'#d3122a','amber':'#f08a12','emerald':'#0f9a5a','sapphire':'#1550c8','violet':'#7a2bc0'}
def brick(k,p=(0,0,0),s=(2.05,1.0,.5),rot=(0,0,0)):
    if k in BK:
        g=empty(p,rot);m=gem(BK[k]);box((0,0,-s[2]*.15),(s[0],s[1],s[2]*.7),m,.05,parent=g);o=tbox((0,0,s[2]*.38),(s[0]*.96,s[1]*.92),(s[0]*.74,s[1]*.46),s[2]*.38,m,.0,parent=g)
        for q in o.data.polygons:q.use_smooth=False
        return g
    if k=='marble':return box(p,s,ramp([(.4,'#f2eee6'),(.5,'#d9d3c8'),(.53,'#5e584f'),(.57,'#efebe3')],1.6,12,1.6,.1,bump=0,coat=1),.08,rot)
    box(p,s,mat('#7d848e',.25,metal=1,bump=.06,scale=30),.08,rot);[cyl((p[0]+x*s[0]*.4,p[1]+y*s[1]*.32,p[2]+s[2]*.5),.07,.05,mat('#c9ced6',.2,metal=1),.015) for x in(-1,1) for y in(-1,1)] if rot==(0,0,0) else None
if want('breakout/s'):
    for k in[*BK,'marble','steel']:base(48,.25);rig(e=1.25);brick(k);spr(A+f'breakout/{k}.png',2.12,1.13,-.02,90,66)
    base(48,.2);rig(e=1.2);S=ST();cyl((0,0,0),.23,3.4,S['brass'],.06,rot=(0,pi/2,0));[cyl((s*1.62,0,0),.27,.5,S['steel'],.07,rot=(0,pi/2,0)) for s in(-1,1)];[ring((s*1.3,0,0),.235,.035,S['gold'],rot=(0,pi/2,0)) for s in(-1,1)];box((0,0,.2),(1.6,.12,.08),S['amber'],.03);spr(A+'breakout/paddle.png',3.9,.66,.0,100,66)
    base(48,.2);rig(e=1.2);ball((0,0,0),.5,mat('#f4f6fa',.03,metal=1));spr(A+'breakout/ball.png',1.06,1.06,0,80,66)
    base(48,.2);rig(e=.8);ball((0,0,0),.5,ramp([(.4,'#2a0a04'),(.55,'#ff5a12')],3,8,1,.5,emit='#ff7a1a',thr=.45));spr(A+'breakout/fire.png',1.06,1.06,0,80,66)
    base(48,.2);rig(e=1.2);S=ST();cyl((0,0,0),.5,.12,S['brass'],.03);ring((0,0,.06),.43,.035,S['gold']);cyl((0,0,.05),.4,.06,mat('#14161a',.3,coat=.6),.01);spr(A+'breakout/coin.png',1.06,1.06,0,80,75)
def bboard():
    S=ST();wal=mat('#6a3b22',.3,coat=.7,col2='#3d1f10',wood=True,noise=1.3);box((0,0,-.1),(60,60,.2),ramp([(.35,'#101a26'),(.6,'#1c2d40')],2.2,8,.6,.22,bump=.08,coat=.5),0)
    for x in(-3.78,3.78):box((x,0,.25),(.36,40,.6),wal,.05);box((x*.95,0,.4),(.05,40,.05),S['brass'],.01)
    for i in range(-12,13):[cyl((s*3.78,i*1.3,.56),.06,.04,S['gold'],.01) for s in(-1,1)]
    return S
if want('breakout/b'):
    base(48,.3);world('#6f8bb8','#5a4030',.9);S=bboard();
    for i in range(3):ring((0,-1.5,.0),1.2+i*.5,.018,S['brass'])
    extrude(star(8,1.1,.4),.02,S['brass'],(0,-1.5,.0),.005);area((-6,8,7),(0,2,0),1500,3,'#ffcf8a');area((7,-6,6),(0,-2,0),700,3,'#7fb0ff')
    c=cam((0,0,30),(0,.001,0),ortho=17.6);shot(A+'breakout/bg.png',720,1600,False,40)
if want('breakout/k'):
    for name,w,h in KEYS:
        base(80,.45);world('#5f7fb4','#4a2c18',.8);S=bboard();q=R(4);KS=['ruby','amber','emerald','sapphire','marble','violet','gold']
        for j in range(8):
            for i in range(7):
                if (i-3.1)**2+((j-.2)*1.2)**2<3.6:continue
                brick(KS[(j+i*(j%2))%6],(-3.0+i*1.0,1.6+j*.56,.25),(.95,.5,.45))
        for i in range(34):
            a=q.uniform(0,6.28);d=q.uniform(.3,2.6);z=q.uniform(.3,2.6);o=brick(KS[i%6],(math.cos(a)*d*.9,1.9+math.sin(a)*d*.7,z),tuple(q.uniform(.1,.34) for _ in range(3)),(q.uniform(0,3),q.uniform(0,3),q.uniform(0,3)))
        ball((.1,1.25,1.0),.3,mat('#f4f6fa',.03,metal=1));sparks((.1,1.7,.9),90,1.6,2,rng=2.4);dim(area((.1,2.2,.9),(.1,-1,.6),260,.6,'#ff9a3c'))
        cyl((.3,-2.3,.28),.17,1.7,S['brass'],.05,rot=(0,pi/2,0));[cyl((.3+s*.8,-2.3,.28),.2,.3,S['steel'],.05,rot=(0,pi/2,0)) for s in(-1,1)]
        area((-5,5,6),(0,3,0),1500,2,'#ffd28c');area((6,0,5),(0,2,0),900,2,'#78a8ff');area((0,-6,4),(0,0,0),160,4)
        c=cam((0,-7.4,5.4),(0,1.25,.55),42) if name=='key' else cam((-1.3,-6.2,3.6),(-1.3,1.5,.6),52) if name=='wide' else cam((.6,-4.6,2.9),(.1,1.5,.75),50)
        dof(c,(.1,1.3,.9),1.6);shot(A+f'breakout/{name}.png',w,h,False,64)
# ======== GOLD SERPENT ========
SK={'gold':('#e8a52c','#8c5a10'),'jade':('#17a06a','#e0a93c'),'copper':('#c9552a','#2c2f36'),'onyx':('#23262e','#d9a441')}
def seg(c1,c2,p=(0,0,0),r=.5,rot=(0,0,0),par=None):
    g=empty(p,rot,r*2,par);m=mat(c1,.2,metal=1);k=mat(c2,.28,metal=1);ball((0,0,.12),(.5,.5,.4),k,parent=g)
    for row,(n,rr,z) in enumerate(((12,.41,.35),(7,.245,.475),(1,0,.53))):
        for i in range(n):a=(i+row*.5)/n*2*pi;ball((math.cos(a)*rr,math.sin(a)*rr,z),(.12,.115,.05),m,rot=(0,[1.0,.5,0][row],a),parent=g,seg=20)
    return g
def snakehead(c1,c2,p=(0,0,0),rot=(0,0,0),s=1,par=None,mouth=0):
    g=empty(p,rot,s,par);m=mat(c1,.2,metal=1);k=mat(c2,.28,metal=1)
    fuse([ball((0,-.08,.2),(.44,.42,.28)),ball((0,.3,.17),(.27,.42,.2)),ball((-.24,-.1,.2),(.24,.36,.22)),ball((.24,-.1,.2),(.24,.36,.22)),ball((0,-.42,.2),(.38,.3,.27))],m,.028,5,g)
    for s_ in(-1,1):
        ball((s_*.27,.1,.36),(.085,.11,.08),mat('#ff2a16',.05,coat=1,emit=2.5),parent=g);ball((s_*.27,.17,.385),(.022,.07,.05),mat('#120404',.1,coat=1),parent=g);tbox((s_*.25,.05,.45),(.13,.36),(.05,.2),.09,k,.02,rot=(.12,s_*.35,s_*-.25),parent=g);ball((s_*.09,.6,.24),(.03,.04,.025),mat('#160a04',.5),parent=g)
    for i in range(4):ball((0,.3-i*.2,.4+[.0,.07,.1,.07][i]),(.11,.12,.045),k,parent=g,seg=20)
    for s_ in(-1,1):tube([(0,.6,.1),(0,.84,.1),(s_*.09,.98,.12)],.018,mat('#c5121c',.3,coat=.6),g)
    return g
STONE=lambda:ramp([(.3,'#5a4c3e'),(.5,'#7d6c59'),(.7,'#9b8a72')],2.4,10,.5,.8,bump=.6)
if want('snake/s'):
    for n,(a,b) in SK.items():
        base(48,.25);rig(e=1.2);seg(a,b);spr(A+f'snake/{n}-seg.png',1.1,1.1,.2,110,76)
        base(48,.25);rig(e=1.2);snakehead(a,b,(0,-.12,0));spr(A+f'snake/{n}-head.png',1.7,1.7,.2,110,78)
    def fac(c,n=8):
        g=empty(rot=(.5,.15,.2));lathe([(.02,-.55),(.5,.0),(.5,.07),(.32,.24),(.02,.25)],gem(c),parent=g,n=n)
        for o in kids(g):
            for p in o.data.polygons:p.use_smooth=False
        ball((0,0,0),.16,mat(c,.2,emit=2),parent=g)
    for n,c in(('g0','#e0122e'),('g1','#1160e0'),('g2','#0fae62'),('g3','#8d2be0')):base(56,.35);rig(e=1.5);fac(c);spr(A+f'snake/{n}.png',1.2,1.2,-.02,90,30)
    base(48,.3);rig(e=1.3);S=ST();lathe([(.34,-.3),(.36,-.18),(.32,-.1),(.4,.18)],S['gold'],n=60);[extrude([(-.12,0),(.12,0),(0,.34)],.05,S['gold'],(math.cos(a)*.39,math.sin(a)*.39,.15),.015,(pi/2,0,a+pi/2)) for a in[i*pi/3 for i in range(6)]];[ball((math.cos(i*pi/3)*.38,math.sin(i*pi/3)*.38,-.04),.06,gem('#e0122e')) for i in range(6)];spr(A+'snake/crown.png',1.2,1.2,.05,90,28)
    base(48,.25);rig(e=1.1);m=STONE();o=box((0,0,.12),(.9,.9,.3),m,.08);o=tbox((0,0,.5),(.62,.62),(.5,.5),.5,m,.05);ring((0,0,.42),.3,.04,ST()['gold']);[tbox((x,y,.36),(.12,.12),(.01,.01),.4,ST()['steel'],.005) for x in(-.33,.33) for y in(-.33,.33)];spr(A+'snake/rock.png',1.2,1.35,.32,90,58)
def temple(board=True):
    S=ST();m=STONE();q=R(2)
    if board:
        for y in range(13):
            for x in range(13):box((x-6,y-6,-.05+q.uniform(-.015,.015)),(.965,.965,.2),ramp([(.3,'#3d4a4a'),(.55,'#5c6b66'),(.75,'#7a8578')],1.8,9,.6,.6,bump=.4) if (x+y)%2 else ramp([(.3,'#2c3638'),(.55,'#46534f'),(.75,'#606c62')],1.8,9,.6,.6,bump=.4),.03)
        box((0,0,-.14),(13.1,13.1,.1),S['gold'],0)
        for s in(-1,1):
            for r_ in(0,pi/2):o=box((s*6.72*(r_==0),s*6.72*(r_!=0),.12),(.42,13.9,.55),m,.06,rot=(0,0,r_));box((s*6.72*(r_==0),s*6.72*(r_!=0),.41),(.1,13.2,.04),S['gold'],.01,rot=(0,0,r_))
    return S,m
if want('snake/b'):
    base(48,.35);world('#5a6a80','#3a2412',.8);temple();sun((.5,.35,.3),3.2,.1,'#ffdca6');[area((x,y,3),(x*.3,y*.3,0),420,.8,'#ff8a30') for x in(-6.6,6.6) for y in(-6.6,6.6)];cam((0,0,30),(0,.001,0),ortho=13.9);shot(A+'snake/board.png',1080,1080,False,48)
    base(48,.35);world('#44546c','#3a2412',.6);S=ST();q=R(5);m1=ramp([(.3,'#2a2420'),(.55,'#43392f'),(.75,'#574b3d')],1.2,10,.5,.75,bump=.5)
    for y in range(-6,7):
        for x in range(-4,5):box((x*1.7+(y%2)*.85,y*1.5,-.1+q.uniform(-.05,.05)),(1.66,1.46,.4),m1,.05)
    for x in(-3.1,3.1):
        for y in(-7,7):cyl((x,y,.3),.55,.5,S['brass'],.06);cyl((x,y,.56),.42,.04,mat('#ff7a1a',.5,emit=7),0);area((x,y,1.6),(x*.5,y*.6,0),380,.7,'#ff8a30')
    fuse([ball((-3.4,2,.2),(.5,.8,.2)),ball((3.6,-3,.2),(.5,.9,.2))],mat('#3c5a2c',.9,bump=1,scale=8),.06,3);sun((.5,.35,.3),1.6,.1,'#ffdca6');cam((0,0,30),(0,.001,0),ortho=16.4);shot(A+'snake/bg.png',720,1600,False,40)
if want('snake/k'):
    for name,w,h in KEYS:
        base(72,.4);world('#6fa0b0','#7a4a28',.8);S,m=temple();a,b=SK['gold'];pts=[]
        for i in range(74):
            t=i/73;an=-pi/2+t*pi*4.4;r_=1.0+t*2.5;lift_=max(0,1-t*7)
            pts.append((math.cos(an)*r_*.95+.15*lift_,math.sin(an)*r_*.8+.7,.3+(1-math.cos(min(1,lift_)*pi))*.62*(1 if t<.15 else 0)))
        g0=empty();
        for i,p in enumerate(pts):
            if i<3:continue
            q_=pts[min(i+1,73)];g0=g0 if i>3 else seg(a,b,(0,0,-50),.36);copy(g0,p,(0,0,math.atan2(q_[1]-p[1],q_[0]-p[0])),.72*(1-max(0,i-52)/30))
        tube([(0.15,-.3,1.45),(.1,.0,1.2),(.0,.0,.8),(.1,-.3,.45)],.34,mat(a,.2,metal=1))
        hh=snakehead(a,b,(.15,-.55,1.55),(-.25,0,pi+.25),1.45)
        for i,(x,y,c) in enumerate(((-1.9,-1.9,'#e0122e'),(1.9,-1.6,'#1160e0'),(-1.2,-2.7,'#0fae62'),(1.1,-2.9,'#e0122e'),(2.6,-.4,'#8d2be0'),(.1,-2.3,'#1160e0'))):
            o=lathe([(.02,-.4),(.36,.0),(.36,.05),(.23,.18),(.02,.19)],gem(c),(x,y,.35),rot=(.7,i,.3),n=8)
            for p in o.data.polygons:p.use_smooth=False
        for i in range(60):q=R(i);x,y=q.uniform(-3.2,3.2),q.uniform(-3.8,-.8);cyl((x,y,.09+q.uniform(0,.05)),.15,.035,S['gold'],.008,rot=(q.uniform(-.5,.5),q.uniform(-.5,.5),0),v=28)
        for s_ in(-1,1):
            for y in(4.5,8.5):cyl((s_*3.7,y,3),.75,7,m,.1);cyl((s_*3.7,y,.5),1.0,.9,m,.1);ring((s_*3.7,y,1.1),.78,.08,S['gold'])
            lathe([(.2,0),(.25,1.4),(.6,1.7),(.62,1.8)],S['brass'],(s_*2.9,2.2,0));[ball((s_*2.9+R(k).uniform(-.25,.25),2.2,1.95+k*.13),(.32-k*.04,.3-k*.04,.34),mat(['#ff5a10','#ff8a1c','#ffc04a'][k%3],.5,emit=9)) for k in range(6)];area((s_*2.9,1.8,2.6),(0,0,.8),520,.8,'#ff8a30')
        box((0,13,4),(20,.4,12),m,.1);area((-3,-6,6),(0,0,1),700,3,'#ffe6bc');area((4,4,6),(0,0,1),700,2,'#5fc8d8')
        c=cam((0,-7.8,2.7),(0,0,1.0),42) if name=='key' else cam((-1.5,-6.6,2.1),(-1.5,0,1.2),54) if name=='wide' else cam((.1,-5.6,2.2),(.1,0,1.15),54)
        dof(c,(.1,-.9,1.6),1.8);shot(A+f'snake/{name}.png',w,h,False,56)
# ======== QUICK HAMMER ========
def bot(kind='bot',p=(0,0,0),s=1,hit=False,rot=(0,0,0)):
    g=empty(p,rot,s);S=ST();c={'bot':mat('#c4cad2',.22,metal=1,bump=.06,scale=30),'gold':S['gold'],'armor':mat('#b7bec8',.25,metal=1)}[kind];ac={'bot':mat('#c4201b',.25,coat=1,metal=.3),'gold':mat('#7d1c10',.25,coat=1),'armor':mat('#26292f',.3,metal=1)}[kind];E=mat('#ff3a1a' if not hit else '#3a0a06',.2,emit=9 if not hit else .3)
    cyl((0,0,-.6),.34,1.6,S['steel'],.03,parent=g);[ring((0,0,-1.0+i*.24),.36,.05,S['dark'],parent=g) for i in range(5)]
    hd=empty((0,0,.55),(0,.22,0) if hit else(0,0,0),1,g);tbox((0,0,0),(1.0,.84),(1.24,.98),.95,c,.16,parent=hd);tbox((0,-.06,.47),(1.28,1.0),(.8,.7),.24,ac,.07,parent=hd);tbox((0,-.5,-.02),(.86,.12),(1.02,.12),.36,mat('#0b0d12',.05,coat=1),.05,parent=hd)
    for s_ in(-1,1):
        if hit:[box((s_*.24,-.58,-.0),(.3,.03,.05),E if t else mat('#ff5a2a',.3,emit=2.5),.01,rot=(0,t*pi/4,0),parent=hd) for t in(-1,1)]
        else:cyl((s_*.24,-.57,0),.115,.06,E,.02,rot=(pi/2,0,0),parent=hd);ring((s_*.24,-.57,0),.14,.025,S['steel'],rot=(pi/2,0,0),parent=hd);tbox((s_*.24,-.585,.14),(.34,.06),(.3,.06),.09,ac,.015,rot=(0,s_*-.3,0),parent=hd)
        cyl((s_*.66,0,-.02),.2,.2,ac,.04,rot=(0,pi/2,0),parent=hd);cyl((s_*.78,0,-.02),.1,.1,S['steel'],.02,rot=(0,pi/2,0),parent=hd)
    for i in range(5):box((-.24+i*.12,-.47,-.34),(.05,.06,.17),S['dark'],.01,parent=hd)
    cyl((.36,.1,.78),.02,.5,S['steel'],0,parent=hd);ball((.36,.1,1.04),.055,E,parent=hd)
    if kind=='armor':
        tbox((0,-.02,.42),(1.5,1.2),(1.0,.8),.42,S['dark'],.08,parent=hd);tbox((0,-.6,.3),(.3,.1),(.2,.1),.34,S['red'],.03,parent=hd);[cyl((x,-.6,.33),.05,.06,S['steel'],.01,rot=(pi/2,0,0),parent=hd) for x in(-.5,.5)];[tbox((s_*.78,-.1,.05),(.1,.8),(.12,.9),.8,S['dark'],.03,parent=hd) for s_ in(-1,1)]
    return g
def bomb(p=(0,0,0),s=1,par=None):
    g=empty(p,s=s,parent=par);S=ST();ball((0,0,.35),.72,mat('#1a1c21',.25,metal=.8,coat=.6),parent=g);ring((0,0,.35),.72,.07,S['red'],parent=g);cyl((0,0,1.07),.22,.2,S['steel'],.03,parent=g);tube([(0,0,1.15),(.05,0,1.4),(.25,-.05,1.5),(.38,-.1,1.42)],.045,mat('#8a6a44',.8),g);ball((.4,-.11,1.41),.1,mat('#ffb040',.3,emit=18),parent=g)
    tbox((0,-.7,.4),(.62,.1),(.62,.1),.42,mat('#f2b01e',.4,coat=.4),.03,parent=g);extrude([(-.14,-.1),(.14,-.1),(0,.15)],.03,mat('#15171b',.5),(0,-.77,.4),.006,(pi/2,0,0),g);cyl((0,0,-.7),.34,1.0,S['steel'],.03,parent=g);return g
def hatch(p=(0,0,0),s=1):
    g=empty(p,s=s);S=ST();cyl((0,0,-.06),1.42,.16,S['dark'],.04,parent=g,v=8);ring((0,0,.02),1.05,.14,S['steel'],parent=g);cyl((0,0,.03),.94,.03,mat('#050506',.9),0,parent=g)
    for i in range(8):a=(i+.5)*pi/4;cyl((math.cos(a)*1.25,math.sin(a)*1.25,.05),.06,.06,S['brass'],.01,parent=g,v=6);box((math.cos(a-pi/8)*1.24,math.sin(a-pi/8)*1.24,.03),(.1,.36,.03),mat('#f2b01e',.4,coat=.3) if i%2 else S['amber'],.01,rot=(0,0,a-pi/8),parent=g)
    return g
def ham(p=(0,0,0),rot=(0,0,0),s=1):
    g=empty(p,rot,s);S=ST();cyl((0,0,0),.1,2.2,S['dark'],.02,parent=g);[ring((0,0,-.95+i*.13),.115,.025,mat('#c4201b',.6),parent=g) for i in range(6)];box((0,0,1.1),(1.0,.62,.62),S['red'],.09,parent=g);[cyl((s_*.62,0,1.1),.42,.36,S['steel'],.05,rot=(0,pi/2,0),parent=g) for s_ in(-1,1)];[ring((s_*.46,0,1.1),.4,.05,S['gold'],rot=(0,pi/2,0),parent=g) for s_ in(-1,1)];box((0,-.32,1.1),(.6,.04,.12),S['amber'],.01,parent=g);return g
def plant(e=1):
    S=ST();q=R(3);world('#8fa8d4','#6a442a',.85*e);fl=ramp([(.35,'#3a414c'),(.6,'#525b69'),(.75,'#6b7482')],1.1,9,.5,.34,bump=.1,metal=.6)
    for x in range(-5,6):
        for y in range(-4,9):box((x*2.0,y*2.0,-.12),(1.97,1.97,.2),fl,.03)
    box((0,12.5,4),(30,.5,10),mat('#2a2f38',.5,metal=.7,bump=.3,scale=4),.05)
    for i in range(7):x=-7.5+i*2.5;box((x,12,4),(.4,.5,9),S['dark'],.05);cyl((x+1.2,11.7,2.6),.42,5.2,S['steel'] if i%2 else S['copper'],.04);[ring((x+1.2,11.7,.8+k*1.5),.44,.07,S['brass']) for k in range(3)]
    for i in range(4):box((-5.4+i*3.6,12,6.2),(1.5,.2,.22),S['lamp'],.03)
    for s_ in(-1,1):tbox((s_*6.2,7.5,1.4),(1.8,2.4),(1.3,1.8),2.8,S['red'],.1);cyl((s_*6.2,7.5,3.2),.5,1.0,S['steel'],.05)
    area((-6,3,8),(0,1,0),1900*e,3,'#ffc27a');area((7,-2,7),(0,2,0),1500*e,3,'#7aa8ff');area((0,-7,8),(0,1,0),700*e,5);return S
if want('whack/s'):
    for n,f in(('mole',lambda:bot()),('hit',lambda:bot(hit=True)),('gold',lambda:bot('gold')),('goldhit',lambda:bot('gold',hit=True)),('helmet',lambda:bot('armor')),('bomb',lambda:bomb())):base(48,.3);rig(e=1.3);f();spr(A+f'whack/{n}.png',2.1,3.0,.2,110,14)
    base(48,.25);rig(e=1.1);hatch();spr(A+'whack/mound.png',3.0,2.0,0,110,38)
    base(48,.25);rig(e=1.2);ham();spr(A+'whack/hammer.png',1.8,2.9,.25,110,14)
if want('whack/b'):base(48,.7);plant(1.4);cam((0,-13.5,12.5),(0,1.9,0),46);shot(A+'whack/bg.png',720,1600,False,48)
if want('whack/k'):
    for name,w,h in KEYS:
        base(72,.75);S=plant(1.3);[hatch((x,y,.02),.95) for x,y in((0,0),(-2.7,2.6),(2.7,2.9),(-2.9,-2.0),(2.8,-1.7))];bot(p=(0,0,.75),s=1.12,rot=(0,0,-.1));bot('armor',(-2.7,2.6,.7),1.0,rot=(0,0,.25));bot('gold',(2.7,2.9,.6),1.0,rot=(0,0,-.3));bomb((2.8,-1.7,.1),.7);ham((1.05,-.55,2.35),(.1,-1.15,.35),1.15);sparks((-.05,-.35,2.05),130,1.5,3,rng=1.9);dim(area((0,-1.2,2.6),(0,0,1.4),160,.5,'#ff9a3c'))
        c=cam((0,-8.6,4.0),(0,0,1.15),42) if name=='key' else cam((-1.4,-7.6,2.9),(-1.4,0,1.35),54) if name=='wide' else cam((.1,-6.6,2.9),(.1,0,1.4),54)
        dof(c,(0,-.6,1.5),2);shot(A+f'whack/{name}.png',w,h,False,56)
# ======== DONUT WORKS ========
DS=[(None,None),(None,'sugar'),('#2a140b',None),('#e8527f',None),('#e8527f','sprinkle'),('#6d2f14','nuts+white'),('#efe6d6','choco+nuts'),('#c21f3a','berry+white'),('#1a0d08','cream+gold')]
def don(i,**k):return donut(['#b8702c','#c27c36'][i%2],DS[i][0],DS[i][1],seed=i+1,**k)
def cafe(e=1):
    S=ST();q=R(8);world('#4a3a34','#2a1810',.7*e);wood=mat('#7a4626',.3,coat=.5,col2='#4a2612',wood=True,noise=1.4);box((0,1,-.3),(16,9,.35),wood,.04);box((0,8,3),(20,.3,14),ramp([(.3,'#5a2a1e'),(.5,'#7a3a28'),(.7,'#8f4a32')],1.5,8,.4,.8,bump=.4),0)
    for j in range(26):[box((-9+i*1.05+(j%2)*.52,7.8,-.8+j*.42),(1.0,.1,.38),ramp([(.3,'#5e2c1f'),(.6,'#84402b')],2,6,.3,.85,bump=.5) if (i+j)%5 else mat('#6e3423',.85,bump=.4),.02) for i in range(18)]
    for z in(2.3,4.3):
        box((0,7,z),(12,1.0,.12),wood,.02)
        for i in range(14):x=-5+i*.78;k=q.randrange(3);h=q.uniform(.6,1.1);cyl((x,7,z+.06+h/2),q.uniform(.18,.26),h,[S['copper'],S['brass'],mat(q.choice(['#d9822b','#7d1c10','#e9dcc0']),.08,coat=1)][k],.05)
    for i in range(3):x=-2.6+i*2.6;cyl((x,4.6,6.9),.015,4,'#111111',0);lathe([(.12,.5),(.2,.42),(.62,0),(.6,0)],S['copper'],(x,4.6,4.6));ball((x,4.6,4.62),.2,mat('#ffd08a',.3,emit=22))
    dim(area((-4,-3,5.5),(0,0,1),900*e,1.6,'#fff0d6'));area((4.5,3,4),(0,0,1),900*e,1.8,'#ff9a4a');area((-4,3.5,3.5),(0,0,1),420*e,1.5,'#ffb870');area((0,-7,4),(0,0,1),220*e,3);return S
if want('idle/s'):
    for i in range(9):base(56,.35);rig(e=1.25);don(i);spr(A+f'idle/d{i}.png',2.6,2.3,.05,230,50)
    base(48,.3);rig(e=1.4);S=ST();o=donut('#e0a03a','#ffcf5a',None);[setattr(x.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Metallic'],'default_value',1) for x in kids(o) if x.type=='MESH'];spr(A+'idle/gold.png',2.6,2.3,.05,80,50)
if want('idle/u'):
    wd=lambda:mat('#a8693a',.4,coat=.3,col2='#6e3e1e',wood=True)
    def u0():box((0,0,-.1),(2,1.5,.14),wd(),.06);fuse([ball((0,0,.12),(.75,.55,.3)),ball((.3,.1,.14),(.5,.45,.28))],mat('#ecd3a8',.8,sss=.2),.05,6);cyl((0,-.25,.55),.16,1.2,wd(),.04,rot=(0,pi/2,.35));[cyl((s*.8*math.cos(.35),-.25+s*.8*math.sin(.35),.55),.07,.4,ST()['steel'],.03,rot=(0,pi/2,.35)) for s in(-1,1)]
    def u1():w=mat('#f1eee7',.8);cyl((0,0,.05),.6,.55,w,.05);[box((math.cos(a)*.6,math.sin(a)*.6,.05),(.03,.05,.5),mat('#d8d3c8',.9),.01,rot=(0,0,a)) for a in[i*pi/9 for i in range(18)]];fuse([ball((math.cos(i*pi/3)*.42,math.sin(i*pi/3)*.42,.65),.44) for i in range(6)]+[ball((0,0,.75),.55)],w,.04,6)
    def u2():
        S=ST();box((0,0,.15),(1.9,1.3,1.8),S['steel'],.1);box((0,-.66,-.05),(1.5,.1,.9),mat('#0b0d12',.06,coat=1),.05);box((0,-.7,-.2),(1.2,.05,.4),mat('#ff7a20',.5,emit=5),.02);[cyl((-.4+i*.4,-.74,-.18),.16,.05,mat('#5a2a10',.5),.02,rot=(pi/2,0,0)) for i in range(3)];box((0,-.76,.5),(1.4,.09,.09),S['brass'],.03);[cyl((x,-.68,.85),.1,.1,S['dark'],.02,rot=(pi/2,0,0)) for x in(-.6,-.2,.2,.6)]
    def u3():g=empty((0,0,.1),(0,-.7,0));S=ST();lathe([(.05,-1.0),(.14,-.75),(.45,.0),(.6,.6),(.42,.85),(.2,.95)],mat('#e6e0d4',.45,sss=.2),parent=g);cyl((0,0,-.95),.13,.36,S['brass'],0,r2=.05,rot=(pi,0,0),parent=g);ring((0,0,.88),.24,.07,S['dark'],parent=g);[ring((-.75,0,-.98+k*.17),.4-k*.11,.17-k*.03,mat('#7a2a18',.2,coat=1)) for k in range(4)]
    def u4():
        S=ST();box((0,0,-.3),(2.0,1,.8),wd(),.05);box((0,-.52,-.3),(1.6,.04,.4),S['brass'],.01);[cyl((s*.9,-.4,.5),.04,1.5,S['dark'],.01) for s in(-1,1)];[box((-.95+i*.27,-.1,1.25),(.27,1.4,.05),mat('#7d1c10' if i%2 else '#e9dfc9',.7),.01,rot=(.3,0,0)) for i in range(8)];[don(k,p=(x,-.2,.22),rot=(.9,0,0),s=.27) for x,k in((-.6,3),(0,2),(.6,6))]
    def u5():
        S=ST();box((0,0,.4),(1.9,1.3,2.1),ramp([(.3,'#5e2c1f'),(.6,'#8a4630')],3,6,.3,.85,bump=.5),.03);box((0,-.02,1.48),(2.05,1.45,.12),S['dark'],.03);[box((x,-.66,1.0),(.42,.05,.5),mat('#ffd08a',.2,emit=2.5),.01) for x in(-.55,0,.55)];box((0,-.68,-.1),(1.6,.06,.8),mat('#ffb45a',.15,emit=1.8),.01);box((0,-.85,.45),(1.9,.45,.06),mat('#7d1c10',.7),.01,rot=(.45,0,0));don(3,p=(0,-.72,.72),rot=(pi/2,0,0),s=.2)
    def u6():
        S=ST();box((-.2,0,.1),(2.0,1.3,1.4),mat('#59606b',.5,metal=.6,bump=.3,scale=8),.04);[extrude([(-.4,0),(.4,0),(.4,.5)],1.3,S['steel'],(-.8+i*.8,0,.8),.02,(pi/2,0,0)) for i in range(2)];[cyl((x,.3,1.3),.15,1.8,S['copper'],.02) for x in(.6,1.0)];[box((-.95+i*.5,-.67,.2),(.34,.05,.5),mat('#ffd08a',.2,emit=3),.01) for i in range(4)]
    def u7():
        S=ST();m=S['red'];tbox((-.1,0,.35),(2.0,.8),(1.9,.7),.8,m,.12);tbox((-1.05,0,.3),(.5,.75),(.2,.5),.7,m,.1,rot=(0,-.2,0));box((-.9,-.02,.55),(.4,.82,.22),mat('#0b0d12',.05,coat=1),.03);[box((-.3+i*.4,-.4,.5),(.28,.04,.24),mat('#ffd08a',.2,emit=2.5),.01) for i in range(4)];box((-.1,0,.12),(2.1,.86,.08),S['gold'],.02);box((0,0,-.12),(2.2,.6,.2),S['dark'],.03);[cyl((x,s*.38,-.2),.2,.1,S['steel'],.02,rot=(pi/2,0,0)) for x in(-.7,-.25,.35,.8) for s in(-1,1)]
    for i,f in enumerate((u0,u1,u2,u3,u4,u5,u6,u7)):base(48,.3);rig(e=1.2);f();cam((-6,-18,8),(0,0,.42),ortho=3.0);shot(A+f'idle/u{i}.png',200,200)
if want('idle/b'):base(56,.55);cafe(1.1);cam((0,-9,3.4),(0,0,2.0),40);shot(A+'idle/bg.png',800,860,False,48)
if want('idle/k'):
    for name,w,h in KEYS:
        base(72,.5);S=cafe(1.1);st=mat('#d8d2c6',.2,coat=.6,col2='#b7ae9e',noise=4);lathe([(1.7,0),(1.75,.06),(1.72,.1),(.02,.1)],st,(0,0,-.12))
        don(2,p=(0,0,.42),rot=(0,0,.3));don(6,p=(0,.05,1.14),rot=(.06,.05,1),s=.98);don(4,p=(.02,0,1.88),rot=(.1,.07,2),s=.98);don(7,p=(-1.75,-1.2,.2),s=.72);don(5,p=(1.75,-1.25,.2),s=.72);don(8,p=(1.95,.9,.2),s=.66);don(1,p=(-2.0,.9,.2),s=.66)
        q=R(3);[ball((q.uniform(-2.6,2.6),q.uniform(-2.8,.5),q.uniform(.4,4.6)),q.uniform(.015,.045),mat(q.choice(['#ffffff','#ffd9a0','#ff9ab8','#ffcf5a']),.4,emit=.5),seg=10) for _ in range(110)]
        c=cam((0,-8.4,2.5),(0,0,1.15),42) if name=='key' else cam((-1.4,-7.4,2.2),(-1.4,0,1.2),54) if name=='wide' else cam((0,-6.4,2.3),(0,0,1.2),52)
        dof(c,(0,-.9,1.2),1.6);shot(A+f'idle/{name}.png',w,h,False,56)
