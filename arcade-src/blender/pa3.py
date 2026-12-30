import sys;_a=sys.argv[1:];sys.argv=['x']
from pa2 import *
import pa2
from pro import mat
from pa1 import _mat
SEL=_a
def want(k):return any(k.startswith(s) for s in SEL)
pa2.SEL=SEL
# ======== CANYON RACER ========
LV={'red':('#c4201b','#eef0f2'),'blue':('#1c4fa6','#f2b01e'),'silver':('#c3c9d2','#c4201b'),'black':('#1c1e23','#e0a03a')}
def lath(prof,m,par,sq=(1,1)):
    o=lathe([(r,x) for x,r in prof],m,parent=par,rot=(0,pi/2,0));o.scale=(sq[1],sq[0],1);return o
def racer(liv='red',f=0):
    a,b=LV[liv];g=empty();S=ST();m=mat(a,.22,coat=1,metal=.35 if liv!='silver' else .9);w=mat(b,.24,coat=1,metal=.3);gl=mat('#0a1420',.03,coat=1)
    lath([(-2.1,.04),(-1.9,.1),(-1.2,.2),(-.4,.31),(.4,.37),(1.0,.36),(1.45,.29),(1.52,.25)],m,g,(1,1.12));lath([(1.0,.366),(1.12,.352)],w,g,(1,1.12));lath([(1.5,.26),(1.66,.2),(1.86,.08),(1.95,.01)],S['steel'],g)
    lath([(-.55,.02),(-.35,.17),(.0,.23),(.3,.19),(.55,.02)],gl,g,(.8,1.0)).location=(-.05,0,.33);box((-.05,0,.5),(.03,.38,.22),S['dark'],.01,parent=g)
    extrude([(.55,0),(.42,2.3),(.1,2.45),(-.18,2.3),(-.45,0)],.07,m,(.25,0,-.12),.03,(.09,0,0),g);extrude([(.55,0),(.42,-2.3),(.1,-2.45),(-.18,-2.3),(-.45,0)],.07,m,(.25,0,-.12),.03,(-.09,0,0),g)
    for s in(-1,1):extrude([(.44,s*1.75),(.42,s*2.3),(.1,s*2.45),(-.18,s*2.3),(-.24,s*1.75)],.075,w,(.25,0,-.12),.032,(s*.09,0,0),g)
    extrude([(-1.45,.05),(-1.75,.72),(-2.1,.78),(-2.08,.0)],.05,m,(0,0,.08),.02,(pi/2,0,0),g);extrude([(-1.66,.5),(-1.75,.72),(-2.1,.78),(-2.09,.5)],.054,w,(0,0,.08),.022,(pi/2,0,0),g)
    for s in(-1,1):extrude([(-1.5,0),(-1.75,s*.8),(-2.02,s*.8),(-2.02,0)],.04,m,(0,0,.1),.018,(0,0,0),g);[cyl((1.0-i*.15,s*.33,-.06),.04,.16,S['dark'],.01,rot=(s*.5+pi/2,0,.4),parent=g) for i in range(5)]
    tbox((.1,0,-.42),(.7,.22),(1.0,.34),.24,S['dark'],.06,parent=g);cyl((-.75,-.262,.03),.18,.02,mat('#f4f2ea',.4),0,rot=(pi/2,0,.1),parent=g)
    if f:cyl((1.7,0,0),1.0,.012,mat('#e8edf4',.3,alpha=.17),0,rot=(0,pi/2,0),parent=g);[box((1.7,0,0),(.02,.1,1.9),mat('#d8dde4',.3,alpha=.35),.005,rot=(k*pi/3+.3,0,0),parent=g) for k in range(3)]
    else:[box((1.7,0,0),(.05,.16,1.95),S['dark'],.02,rot=(k*pi/2+.6,0,0),parent=g) for k in range(2)]
    return g
RK=[[(.3,'#6b2f1c'),(.5,'#a8532c'),(.7,'#d08a52')],[(.3,'#3f1a22'),(.5,'#7d2f2c'),(.7,'#b85a3a')],[(.3,'#2a3a4c'),(.5,'#54708a'),(.7,'#a9c4d6')]]
def rockm(t,s=1.1):return ramp(RK[t],s,12,.7,.9,(1,1,2.6),bump=1)
def cliff(x,y,w,h,t,z0=-9,top=1):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=w,depth=h,location=(x,y,z0+h/2));o=bpy.context.object;disp(o,(1.8,.5,.16),(1.1*min(1,w),.45*min(1,w),.12),.13 if w>1 else .07);return fin(rockm(t,.5),True)
def spire(t,up=True):
    q=R(t*3+up);bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.56,depth=7.4,location=(0,0,-3.72));o=bpy.context.object;disp(o,(.8,.22),(.32,.16),.05);fin(rockm(t),True);tbox((0,0,-.02),(1.3,1.2),(1.18,1.1),.3,rockm(t),.08);S=ST()
    if t==2:[cyl((q.uniform(-.5,.5),-.5,-.2-l/2),.07,l,mat('#dff2ff',.05,coat=1),0,rot=(pi,0,0),r2=.004) for l in(.7,.5,.9,.4)] if not up else fuse([ball((math.cos(i)*.4,math.sin(i)*.35,.12),(.36,.36,.14)) for i in range(7)],mat('#f4f9ff',.7,sss=.3),.05,4)
    ring((0,0,-.55),.66,.06,S['steel']);[ball((math.cos(a)*.7,math.sin(a)*.7,-.55),.075,_mat('#ff7a1a',.3,emit=1.4),seg=16) for a in(-.6,-1.57,-2.5)]
SKF=[('noon',(.8,.2,.6),'#fff0d4'),('crimson',(1.2,0,-.7),'#ffa25a'),('storm',(.7,.3,.4),'#eaf4ff')]
if want('flappy/s'):
    for n in LV:
        for f in(0,1):base(48,.2);rig(e=1.2);g=racer(n,f);g.rotation_euler=(.0,0,-.34);spr(A+f'flappy/{n}{f}.png',4.3,2.3,.1,85,16)
    for t in range(3):
        for u in(1,0):
            base(44,.35);rig(e=1.2);spire(t,bool(u))
            if not u:
                bpy.context.view_layer.update()
                for o in bpy.context.scene.objects:
                    if o.parent is None and o.type not in('LIGHT','CAMERA'):o.matrix_world=Matrix.Rotation(pi,4,'Y')@o.matrix_world
            spr(A+f"flappy/{'up' if u else 'dn'}{t}.png",1.7,7.2,-3.35 if u else 3.35,110,12 if u else -4)
    base(48,.25);rig(e=1.3);medal((0,0,0),1,(pi/2,0,.35));spr(A+'flappy/star.png',2.2,2.2,0,70,4)
if want('flappy/b'):
    for t in range(3):
        base(40,.4);k,rt,c=SKF[t];sky(k);sun(rt,5,.02,c);q=R(t+4)
        for i in range(17):s=-1 if i%2 else 1;y=5+i*2.0;cliff(s*q.uniform(3.2,8.5)+q.uniform(-1,1),y,q.uniform(1.2,2.8),q.uniform(6,13)+i*.35,t)
        cliff(.6,34,3.2,11.5,t);box((0,20,-8.6),(60,60,.5),rockm(t,.3),0);fog((0,18,-6.8),(70,40,3.2),.1,['#ffe2c0','#ff9a6a','#dfeefa'][t])
        for i in range(5):o=fuse([ball((q.uniform(-1.6,1.6),q.uniform(-.4,.4),q.uniform(-.2,.3)),q.uniform(.3,.7),seg=20) for _ in range(9)],mat(['#ffffff','#ffc8a0','#e4eef6'][t],.95,sss=.4),.08,4);disp(o,(.6,.2),(.3,.12));o.location=(q.uniform(-9,9),44,q.uniform(5,14));o.scale=(2.6,1.5,1.0)
        cam((0,-16,0),(0,4,0),40);shot(A+f'flappy/bg{t}.png',1000,1600,False,40)
        base(40,.4);sky(k);sun((.7,.2,.5),4.5,.03,c);o=box((0,.6,-.95),(14,2.6,1.7),None,0);disp(o,(.9,.25),(.45,.14),.06);fin(rockm(t),True)
        for i in range(12):o=ball((q.uniform(-4.8,4.8),-.5+q.uniform(-.2,.4),.05),(q.uniform(.14,.4),.25,q.uniform(.12,.28)),rockm(t));disp(o,(.3,),(.15,),.03)
        spr(A+f'flappy/gr{t}.png',9.6,1.9,-.55,104,12)
if want('flappy/k'):
    for name,w,h in KEYS:
        base(64,.5);sky('sunset');sun((1.12,0,-.75),5.5,.02,'#ffb070');q=R(9)
        for x,y,w_,h_ in((-4.3,5,1.7,14),(4.2,3.4,1.4,11),(5.6,11,2.6,18),(-6.5,16,3,19),(-1.6,24,2.6,12.5),(3.0,30,3.2,14),(9,26,3,20),(-10,28,4,18)):cliff(x,y,w_,h_,0)
        fog((0,18,-7),(70,40,3.4),.1,'#ffb98a');g=racer('red',1);g.location=(.05,0,.35);g.rotation_euler=(.5,-.2,-.95);g.scale=(1.05,)*3
        g2=racer('blue',1);g2.location=(-1.7,5,2.6);g2.rotation_euler=(-.45,-.1,-.8);g2.scale=(.75,)*3
        for s in(-1,1):t0=g.matrix_world;bpy.context.view_layer.update();p0=g.matrix_world@Vector((.0,s*2.42,-.1));d=(g.matrix_world.to_3x3()@Vector((-1,0,0))).normalized();tube([tuple(p0+d*k) for k in(0,1.5,3,5)],.016,mat('#ffffff',.6,alpha=.55),taper=[1,1.6,2.2,.2])
        bpy.context.view_layer.update();d=(g.matrix_world.to_3x3()@Vector((-1,0,0))).normalized();p0=g.matrix_world@Vector((-2.1,0,0));area((-5,-6,3),(0,0,.4),800,2.5,'#ffe9cc');area((4,-5,0),(0,0,.4),350,2.5,'#7aa8ff')
        c=cam((0,-7.8,-.1),(0,0,.1),38) if name=='key' else cam((-1.4,-6.8,.1),(-1.4,0,.5),46) if name=='wide' else cam((0,-6.2,.2),(0,0,.45),46)
        dof(c,(0,-.2,.4),2.4);shot(A+f'flappy/{name}.png',w,h,False,48)
# ======== STEEL SKY ========
def jet(k='red',p=(0,0,0),rot=(0,0,0),s=1):
    """上から見る戦闘機。+Yが前"""
    g=empty(p,rot,s);S=ST();gl=mat('#0a1420',.03,coat=1);fl=_mat('#ffa040',.3,emit=3)
    def tri(pts,h,m,z=0,b=.02):
        for sx in(-1,1):
            P=[(sx*x,y) for x,y in pts];P=P if sx>0 else P[::-1];extrude(P,h,m,(0,0,z),b,(0,0,0),g)
    def body(prof,m,sq=.7,z=0):o=lathe([(r,y) for y,r in prof],m,parent=g,rot=(-pi/2,0,0),p=(0,0,z));o.scale=(1,sq,1);return o
    if k in('red','blue','white'):
        a={'red':'#c4201b','blue':'#1c4fa6','white':'#e4e8ed'}[k];m=mat(a,.24,coat=1,metal=.35);w=mat('#d5dae1' if k!='white' else '#c4201b',.25,coat=1,metal=.4)
        body([(-1.2,.2),(-.6,.27),(.2,.27),(.9,.18),(1.5,.05),(1.62,.01)],w,.75);tri([(.12,.7),(1.5,-.55),(1.5,-.8),(.7,-.75),(.12,-1.0)],.06,m);tri([(1.15,-.26),(1.5,-.55),(1.5,-.8),(1.15,-.78)],.066,w,b=.022);tri([(.1,1.05),(.5,.6),(.5,.5),(.1,.62)],.04,m,.03);tri([(.16,-.6),(.62,-1.25),(.62,-1.4),(.2,-1.2)],.045,m,.05)
        for s_ in(-1,1):tbox((s_*.36,-.75,.06),(.26,.95),(.2,.7),.26,S['dark'],.05,parent=g);cyl((s_*.36,-1.28,.05),.13,.24,S['steel'],.02,rot=(pi/2,0,0),parent=g);cyl((s_*.36,-1.41,.05),.1,.04,fl,0,rot=(pi/2,0,0),parent=g);tbox((s_*.42,-.95,.36),(.05,.55),(.04,.25),.42,m,.01,rot=(0,s_*.3,0),shift=(0,-.12),parent=g);cyl((s_*1.5,-.45,0),.045,.9,S['dark'],.01,rot=(pi/2,0,0),parent=g)
        ball((0,.45,.17),(.13,.4,.13),gl,parent=g)
    if k=='e1':
        m=mat('#5c6b3c',.4,metal=.4);w=mat('#c98a2a',.3,coat=.5);body([(-.6,.12),(0,.24),(.5,.16),(.75,.02)],m,.8);tri([(.1,.35),(1.0,-.1),(1.0,-.3),(.1,-.35)],.05,m);tri([(.72,.03),(1.0,-.1),(1.0,-.3),(.72,-.32)],.056,w);tri([(.05,-.4),(.42,-.7),(.42,-.82),(.05,-.72)],.04,m);ball((0,.2,.15),(.11,.22,.1),gl,parent=g);cyl((0,-.68,0),.1,.12,fl,0,rot=(pi/2,0,0),parent=g)
    if k=='e2':
        m=mat('#394a63',.32,metal=.7);w=mat('#c4201b',.3,coat=.6);body([(-1,.14),(-.3,.24),(.5,.18),(1.1,.02)],m,.75);tri([(.12,.2),(1.2,.75),(1.28,.62),(.75,-.35),(.12,-.6)],.05,m);tri([(1.0,.65),(1.2,.75),(1.28,.62),(1.1,.28)],.056,w);ball((0,.35,.15),(.11,.3,.11),gl,parent=g)
        for s_ in(-1,1):cyl((s_*.26,-.75,.03),.13,.8,S['dark'],.03,rot=(pi/2,0,0),parent=g);cyl((s_*.26,-1.17,.03),.09,.04,fl,0,rot=(pi/2,0,0),parent=g);tbox((s_*.3,-.7,.3),(.04,.4),(.03,.2),.34,w,.01,rot=(0,s_*.3,0),parent=g)
    if k=='e3':
        m=mat('#7a2a20',.35,metal=.5,coat=.4);w=mat('#d8a23a',.25,metal=.9);tbox((0,0,0),(.8,1.7),(.5,1.3),.36,m,.08,parent=g);[tbox((s_*.72,-.05,0),(.5,1.2),(.36,.9),.26,S['dark'],.06,parent=g) for s_ in(-1,1)];[(cyl((s_*.72,.72,.0),.08,.7,S['steel'],.02,rot=(pi/2,0,0),parent=g),cyl((s_*.72,-.7,0),.14,.12,fl,0,rot=(pi/2,0,0),parent=g)) for s_ in(-1,1)];tri([(.9,.2),(1.45,-.3),(1.45,-.6),(.9,-.4)],.06,m);ball((0,.45,.2),(.15,.26,.12),gl,parent=g);ring((0,-.2,.2),.2,.05,w,parent=g);cyl((0,-.2,.2),.16,.08,S['dark'],.02,parent=g)
    if k in('e4','boss','boss2'):
        c={'e4':'#4a5058','boss':'#3b4552','boss2':'#5a2620'}[k];m=mat(c,.36,metal=.7,bump=.05,scale=20);w=mat('#c4201b' if k!='boss2' else '#e0a03a',.28,coat=.8,metal=.3);n=2 if k=='e4' else 4;W=2.0 if k=='e4' else 3.0
        body([(-1.5,.22),(-.6,.38),(.8,.36),(1.5,.2),(1.8,.03)],m,.8);tri([(.2,.75),(W,-.35),(W,-.75),(.2,-.55)],.12,m,b=.03);tri([(W-.5,-.17),(W,-.35),(W,-.75),(W-.5,-.72)],.125,w,b=.034);tri([(.1,-1.0),(1.0,-1.55),(1.0,-1.78),(.1,-1.5)],.08,m,.05)
        for i in range(n):
            for s_ in(-1,1):x=s_*(.75+i*(W-1.0)/max(1,n));y=.35-i*.2;cyl((x,y-.2,.02),.17,1.0,S['dark'],.04,rot=(pi/2,0,0),parent=g);cyl((x,y+.33,.02),.13,.08,S['steel'],.02,rot=(pi/2,0,0),parent=g);cyl((x,y-.72,.02),.11,.04,fl,0,rot=(pi/2,0,0),parent=g)
        for y in((.2,) if k=='e4' else(.9,.1,-.7)):cyl((0,y,.34),.2,.16,S['steel'],.03,parent=g);[cyl((s_*.07,y+.25,.4),.03,.45,S['dark'],0,rot=(pi/2,0,0),parent=g) for s_ in(-1,1)]
        ball((0,1.35,.2),(.17,.3,.14),gl,parent=g);box((0,-1.35,.45),(.07,.6,.6),w,.02,parent=g)
        if k!='e4':
            [(tbox((s_*1.5,-.1,.16),(.5,.6),(.34,.4),.2,S['dark'],.04,parent=g),ball((s_*1.5,-.05,.28),.13,_mat('#ff3a16',.2,emit=1.6),parent=g)) for s_ in(-1,1)];tbox((0,-.3,.4),(.5,1.6),(.3,1.2),.2,m,.05,parent=g);[tbox((s_*2.4,.3,.0),(.2,1.0),(.12,.8),.16,S['steel'],.04,parent=g) for s_ in(-1,1)]
    return g
def fireball(p,s=1,seed=0):
    q=R(seed)
    for i in range(16):
        d=Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,1))).normalized()*q.uniform(.2,1)*s;k=d.length/s;o=ball(tuple(Vector(p)+d),q.uniform(.3,.55)*s*(1.1-k*.5),_mat(['#ffd27a','#ff8a24','#e2420e','#3a2a26'][min(3,int(k*4))],.8,emit=[4,2.2,1.1,0][min(3,int(k*4))]),seg=24);disp(o,(.4*s,.14*s),(.22*s,.1*s),.06*s)
if want('shooter/s'):
    for n in('red','blue','white','e1','e2','e3','e4','boss','boss2'):
        W,H={'e1':(2.2,1.8),'e2':(2.8,2.5),'e3':(3.1,2.4),'e4':(4.2,3.8),'boss':(6.4,4.0),'boss2':(6.4,4.0)}.get(n,(3.2,3.4))
        base(48,.25);rig(e=1.15);jet(n,rot=(0,0,0 if n in('red','blue','white') else pi));spr(A+f'shooter/{n}.png',W,H,.0,{'boss':95,'boss2':95}.get(n,75),68)
    for n,c in(('pP','#ff8a1c'),('pS','#2a7ae0'),('pH','#1fa860')):
        base(48,.25);rig(e=1.2);S=ST();cyl((0,0,0),.6,.3,S['dark'],.06,v=6);cyl((0,0,.12),.5,.12,mat(c,.25,coat=1),.04,v=6);m=mat('#f6f3ea',.3,coat=.6)
        if n=='pP':extrude([(.1,.34),(-.24,-.05),(-.03,-.05),(-.1,-.34),(.24,.06),(.03,.06)],.06,m,(0,0,.2),.01)
        if n=='pS':extrude([(0,.32),(.26,.2),(.22,-.12),(0,-.34),(-.22,-.12),(-.26,.2)],.06,m,(0,0,.2),.01)
        if n=='pH':extrude([(-.09,.3),(.09,.3),(.09,.09),(.3,.09),(.3,-.09),(.09,-.09),(.09,-.3),(-.09,-.3),(-.09,-.09),(-.3,-.09),(-.3,.09),(-.09,.09)],.06,m,(0,0,.2),.01)
        spr(A+f'shooter/{n}.png',1.4,1.4,0,80,68)
    base(48,.25);rig(e=1.1);S=ST();cyl((0,0,0),.12,.9,S['white'],.03,rot=(pi/2,0,0));spr(A+'shooter/missile.png',.4,1.3,0,60,88)
    for i,s in enumerate((1,.6)):
        base(40,.3);rig(e=1.1);bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24);o=bpy.context.object;disp(o,(1.0,.3),(.6,.2));fin(ramp([(.3,'#3a342e'),(.55,'#6d6156'),(.7,'#94867a')],1.5,10,.6,.9,bump=.8),True);spr(A+f'shooter/m{i+1}.png',2.8,2.8,0,45,60)
    for i in range(3):
        base(40,.5);rig(e=1);q=R(i+3);o=fuse([ball((q.uniform(-1.8,1.8),q.uniform(-.9,.9),q.uniform(-.1,.2)),q.uniform(.3,.8),seg=20) for _ in range(12)],mat('#ffffff',.95,sss=.4),.08,4);disp(o,(.8,.25),(.4,.16));spr(A+f'shooter/cloud{i}.png',6,3.6,0,75,80)
def ocean(t=0,size=60,sub=420):
    bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;x=o.modifiers.new('o','OCEAN');x.geometry_mode='GENERATE';x.repeat_x=x.repeat_y=2;x.resolution=x.viewport_resolution=14;x.spatial_size=50;x.size=1;x.wave_scale=1.6;x.choppiness=1.1;x.wind_velocity=14;x.time=2+t;x.random_seed=3
    m=D.materials.new('sea');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=hexc('#0b4a68');b.inputs['Roughness'].default_value=.08;b.inputs['Coat Weight'].default_value=.3;return fin(m,True)
if want('shooter/b'):
    base(40,.55);world('#8fc0e8','#ffd2a0',1.1);sun((.9,0,.7),4.5,.02,'#ffe0b0');o=ocean();o.location=(-25,-25,0);q=R(5)
    for x,y,s in((-9,14,3.2),(9.5,-12,3.8)):i_=ball((x,y,-.6),(s,s*1.25,1.5),ramp([(.35,'#d8b888'),(.5,'#7d8a4a'),(.62,'#3f6a34')],.6,10,.6,.9,bump=.8));disp(i_,(1.6,.4),(1.5,.4),.14)
    cam((0,0,60),(0,.001,0),ortho=38);shot(A+'shooter/bg.png',720,1600,False,40)
if want('shooter/k'):
    for name,w,h in KEYS:
        base(64,.5);sky('sunset');sun((1.22,0,2.6),5.5,.02,'#ffb070');o=ocean();o.location=(-50,-12,-7.5);o.scale=(2,2,1.6);q=R(2);sea_of_clouds(-4.5,'#ffd9c0',10,16,34,3,(1.6,2.6))
        jet('red',(0,-.2,.1),(.42,-.5,pi+.38),1.15);jet('white',(-2.7,4.4,1.7),(.3,-.55,pi+.4),1.0);jet('e2',(2.4,8,3.4),(.2,.4,pi+.3),1.2);jet('e4',(-1.6,16,4.4),(.1,.2,pi-.2),1.7);fireball((2.7,7,1.6),1.35,4);fireball((-3.4,14,3.0),1.4,7);sparks((2.7,6.4,1.6),90,3,5,rng=3.2,r=.022);dim(area((2.4,5,1.6),(0,0,.2),900,1.5,'#ff8a3a'))
        for i,(x,z) in enumerate(((.8,.9),(1.2,1.4),(1.7,2.0),(-.2,1.0))):tube([(x,2+i*1.2,z),(x+.18,3.1+i*1.2,z+.28)],.03,_mat('#ffc05a',.3,emit=6))
        area((-5,-6,4),(0,0,0),900,2.5,'#ffe6c8');area((4,-6,-1),(0,0,0),350,2.5,'#6f9cff')
        c=cam((0,-7.2,.7),(0,0,.4),40) if name=='key' else cam((-1.2,-6.4,.7),(-1.2,0,.6),46) if name=='wide' else cam((.1,-5.6,.6),(.1,0,.45),46)
        dof(c,(0,-.6,.1),2);shot(A+f'shooter/{name}.png',w,h,False,48)
# ======== GRAVITY ========
PL=['terra','lava','gas','ice','moon','ring','desert','ocean']
def planet(k,p=(0,0,0),r=1,rot=(.3,.4,0)):
    g=empty(p,rot,r);E=dict(terra=lambda:ramp([(.36,'#083a7a'),(.49,'#1b6fb0'),(.51,'#c9b27a'),(.56,'#3f7a34'),(.68,'#f0f4f6')],1.5,14,.5,.45,bump=.4),lava=lambda:ramp([(.36,'#160807'),(.52,'#3a1712'),(.6,'#5e2416')],2.2,14,1.2,.7,bump=1,emit='#ff5a10',thr=.54),gas=lambda:ramp([(.3,'#6b3420'),(.42,'#d89a5a'),(.52,'#f3dcb4'),(.6,'#b0603a'),(.7,'#f7e8cc')],1.1,8,1.4,.6,(.25,.25,3.2),bump=.05),ice=lambda:ramp([(.35,'#5aa8d8'),(.5,'#bfe6f7'),(.6,'#ffffff')],1.8,12,1.6,.2,bump=.4,coat=.8),moon=lambda:ramp([(.3,'#4a4743'),(.5,'#8d877e'),(.66,'#c9c2b6')],1.7,14,.3,.95,bump=1),ring=lambda:ramp([(.35,'#c79a5e'),(.5,'#ecd3a0'),(.62,'#a87848')],1.0,5,.6,.6,(.2,.2,3),bump=.03),desert=lambda:ramp([(.33,'#6b2414'),(.5,'#b04a22'),(.66,'#e08a4a')],1.8,14,.6,.9,bump=.8),ocean=lambda:ramp([(.36,'#0a2a6b'),(.52,'#1f5fd0'),(.6,'#6fb8ff'),(.66,'#ffffff')],1.6,10,1.8,.25,(.6,.6,1.6),bump=.1,coat=.6))
    ball((0,0,0),1,E[k](),parent=g,seg=96)
    if k in('terra','ocean','ice','gas'):
        a=D.materials.new('at');a.use_nodes=True;n,l=ns(a);n.clear();oo=n.new('ShaderNodeOutputMaterial');mx=n.new('ShaderNodeMixShader');t=n.new('ShaderNodeBsdfTransparent');e=n.new('ShaderNodeEmission');e.inputs[0].default_value=hexc({'terra':'#6fb8ff','ocean':'#7fc4ff','ice':'#d4f0ff','gas':'#ffd9a0'}[k]);e.inputs[1].default_value=.9;fr=n.new('ShaderNodeLayerWeight');fr.inputs[0].default_value=.25;pw=n.new('ShaderNodeMath');pw.operation='POWER';pw.inputs[1].default_value=2.2;l.new(fr.outputs['Facing'],pw.inputs[0]);l.new(pw.outputs[0],mx.inputs[0]);l.new(t.outputs[0],mx.inputs[1]);l.new(e.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],oo.inputs[0]);ball((0,0,0),1.03,a,parent=g,seg=64)
    if k=='ring':
        for rr,w,c in((1.32,.1,'#c9a876'),(1.5,.06,'#8a6a48'),(1.66,.09,'#e8d3a8')):o=ring((0,0,0),rr,w,mat(c,.8),parent=g);o.scale=(1,1,.05)
    return g
if want('io/s'):
    for k in PL:base(56,.35,'Medium High Contrast');bpy.context.scene.view_settings.view_transform='Khronos PBR Neutral';world('#26345a','#0c0f1c',.6);sun((.75,-.45,.3),4.6,.05,'#fff1da');area((5,2,-1),(0,0,0),220,3,'#5a86ff');planet(k,rot=(.35,.35,0));spr(A+f'io/{k}.png',3.56 if k=='ring' else 2.1,2.1,0,120,4)
if want('io/k'):
    for name,w,h in KEYS:
        base(64,.6);sky('space');q=R(6);sun((.9,-.35,.5),5.5,.02,'#ffe6c4');area((6,-1,-3),(0,0,0),700,3,'#4a78ff');[ball((q.uniform(-22,22),46,q.uniform(-26,26)),q.choice([.03,.05,.1]),_mat('#ffffff',.5,emit=8),seg=8) for _ in range(420)]
        for i in range(26):o=ball((q.uniform(-24,24),60,q.uniform(-20,20)),q.uniform(3,7),_mat(q.choice(['#16285e','#2a1c52','#3a1a30','#10305a']),1,emit=.35,alpha=.16),seg=24)
        planet('gas',(.9,1.2,.75),1.75,(.35,.35,0));pr=planet('terra',(-1.05,-1.0,-.95),.72,(.2,.5,1.0));planet('lava',(-2.5,3.5,3.3),.8);planet('ring',(3.2,6,4.6),.9,(.4,.35,0));planet('moon',(1.5,-1.6,-1.7),.36);planet('ice',(-3.0,5,-2.8),.7)
        for i in range(260):
            t=q.random();a=t*4.2+q.gauss(0,.06);rr=2.1+q.gauss(0,.16)-t*.1;x=.9+math.cos(a+2.6)*rr;z=.75+math.sin(a+2.6)*rr*.36-(math.cos(a+2.6)*rr)*.22;y=1.2-math.sin(a+2.6)*rr*.9;o=ball((x,y,z),q.uniform(.015,.06),ramp([(.4,'#5a4a3c'),(.6,'#a88a68')],3,4,bump=.3) if i==0 else rk,seg=8);rk=o.data.materials[0]
        for i in range(70):t=q.random();p0=Vector((-1.05,-1.0,-.95));p1=Vector((.5,-.3,.0));p_=p0.lerp(p1,t)+Vector((q.gauss(0,.12),q.gauss(0,.12),q.gauss(0,.12)+math.sin(t*pi)*.3));ball(tuple(p_),q.uniform(.012,.045),_mat(q.choice(['#ffb35a','#ff7a24','#ffe0a0']),.4,emit=2.4),seg=8)
        c=cam((0,-8.2,.2),(0,0,.45),40) if name=='key' else cam((-1.4,-7.4,.2),(-1.4,0,.35),46) if name=='wide' else cam((.1,-6.6,.1),(.1,0,.3),46)
        dof(c,(0,-.6,0),3);shot(A+f'io/{name}.png',w,h,False,48)
# ======== TAP BEAT ========
PC4=['#d8261c','#f0a020','#1fa06a','#2467d8']
def guitar(p,rot,s=1,col='#c4201b'):
    g=empty(p,rot,s);S=ST();m=mat(col,.12,coat=1,metal=.2);wd=mat('#c08a4e',.35,coat=.4,col2='#a8733a',wood=True);bl=mat('#14151a',.2,coat=1)
    P=[(0,-.1),(.35,-.02),(.62,.18),(.78,.3),(.72,.05),(.58,-.2),(.6,-.5),(.78,-.85),(.72,-1.25),(.4,-1.5),(0,-1.55),(-.4,-1.5),(-.74,-1.25),(-.8,-.85),(-.62,-.5),(-.6,-.15),(-.78,.2),(-.72,.48),(-.45,.3),(-.3,.02)];o=extrude(P,.2,m,b=.05,parent=g);o.data.splines[0].type='NURBS';o.data.splines[0].use_cyclic_u=True;o.data.splines[0].order_u=4;o.data.resolution_u=8
    extrude([(.05,.1),(.4,-.1),(.45,-.6),(.5,-1.0),(.2,-1.2),(-.15,-1.1),(-.3,-.6),(-.3,-.05)],.03,mat('#f1ece0',.2,coat=1),(0,0,.17),.01,parent=g);box((0,1.0,.17),(.2,2.6,.1),wd,.03,parent=g);[box((0,.0+i*.17,.226),(.2,.014,.012),S['steel'],0,parent=g) for i in range(13)];extrude([(-.12,0),(.14,0),(.24,.55),(.08,.62),(-.14,.4)],.08,wd,(0,2.28,.14),.02,parent=g)
    [box((0,y,.21),(.34,.1,.06),bl,.02,parent=g) for y in(-.3,-.55,-.8)];box((0,-1.05,.21),(.36,.16,.07),S['steel'],.02,parent=g);[box((-.075+i*.03,.6,.25),(.006,3.3,.006),S['steel'],0,parent=g) for i in range(6)];[cyl((.42,-.85-i*.18,.22),.05,.07,S['gold'],.01,parent=g) for i in range(2)];[cyl((-.2,2.4+i*.08,.14),.03,.1,S['steel'],.01,rot=(0,pi/2,0),parent=g) for i in range(6)];return g
def drums(p,s=1):
    g=empty(p,s=s);S=ST();m=mat('#a81a16',.15,coat=1,metal=.4);hd=mat('#f2eee4',.5)
    cyl((0,0,.75),.75,.8,m,.02,rot=(pi/2,0,0),parent=g);cyl((0,-.41,.75),.72,.03,mat('#15161b',.25,coat=1),.01,rot=(pi/2,0,0),parent=g);ring((0,-.42,.75),.74,.05,S['steel'],rot=(pi/2,0,0),parent=g)
    for x,y,z,r,h,a in((-.42,.0,1.75,.34,.36,.35),(.42,.0,1.75,.38,.4,.35),(1.15,.1,1.05,.46,.5,.1),(-1.15,-.1,1.1,.42,.24,.12)):e=empty((x,y,z),(a,0,0),1,g);cyl((0,0,0),r,h,m if x>-1 else S['steel'],.02,parent=e);cyl((0,0,h/2),r*.97,.02,hd,0,parent=e);ring((0,0,h/2),r,.03,S['steel'],parent=e);ring((0,0,-h/2),r,.03,S['steel'],parent=e)
    for x,y,z,r,a in((-1.35,.3,2.3,.6,.3),(1.35,.3,2.4,.65,.3),(-1.7,-.2,1.5,.38,.05)):e=empty((x,y,z),(a,x*.08,0),1,g);lathe([(.02,.06),(r*.2,.05),(r*.25,.01),(r,-.05),(r,-.06),(.02,.03)],S['gold'],parent=e);cyl((x,y,z/2),.03,z,S['steel'],0,parent=g)
    return g
def stage(e=1,beams=True):
    S=ST();q=R(4);world('#1c2238','#140c10',.5);box((0,4,-.12),(20,16,.24),ramp([(.35,'#241a18'),(.6,'#38292a')],1,8,.4,.18,(1,8,1),bump=.05,coat=.6),.03)
    for x in range(-3,4):
        for z in range(3):
            if abs(x)<2 and z<1:pass
            box((x*1.75,7.2+abs(x)*-.35,.85+z*1.72),(1.66,.8,1.66),mat('#1c1d22',.7,bump=.3,scale=50),.06);box((x*1.75,6.78+abs(x)*-.35,.85+z*1.72),(1.46,.04,1.46),mat('#33312f',.9,bump=.8,scale=90),.02);cyl((x*1.75,6.76+abs(x)*-.35,.85+z*1.72),.58,.04,mat('#121317',.5),.01,rot=(pi/2,0,0));ring((x*1.75,6.74+abs(x)*-.35,.85+z*1.72),.58,.05,S['steel'],rot=(pi/2,0,0))
    [cyl((0,y,8.4),.07,16,S['steel'],0,rot=(0,pi/2,0)) for y in(1.5,5)]
    for i in range(7):
        x=-4.8+i*1.6;y=1.5 if i%2 else 5;cyl((x,y,8.0),.24,.5,S['dark'],.04,r2=.18);cyl((x,y,7.74),.22,.03,mat('#fff2d8',.3,emit=20),0);cl=['#ff8a2a','#ffd08a','#e2331e','#ffe6c0'][i%4]
        if beams:spot((x,y,7.7),(x*.25+(-1)**i*1.4,2,0),5200*e,.32,cl,.3)
    if beams:fog((0,3,4),(22,16,9),.035)
    area((-4,-7,5),(0,0,1),500*e,2.5,'#ffe2b8');area((5,-5,4),(0,0,1),420*e,2.5,'#6f8cff');return S
if want('rhythm/s'):
    for i,c in enumerate(PC4):
        base(48,.25);rig(e=1.2);S=ST();g=empty(rot=(.5,0,0));cyl((0,0,0),1,.3,S['steel'],.06,parent=g);ring((0,0,.14),.9,.09,S['steel'],parent=g);o=lathe([(.82,.1),(.78,.22),(.5,.36),(.02,.38)],mat(c,.12,coat=1,trans=.2),parent=g,n=12)
        for q in o.data.polygons:q.use_smooth=False
        spr(A+f'rhythm/n{i}.png',2.3,1.6,.05,95,30)
        for d in(0,1):base(48,.25);rig(e=1.2);S=ST();cyl((0,0,0),1,.34,mat(c,.2,coat=1,metal=.3),.03);ring((0,0,.16),1.0,.07,S['steel']);cyl((0,0,.17),.93,.03,mat('#efeae0',.5) if not d else _mat(c,.4,emit=.9),0);[cyl((math.cos(a)*1.04,math.sin(a)*1.04,.05),.05,.24,S['steel'],.01) for a in[k*pi/4+.2 for k in range(8)]];cyl((0,0,.19),.3,.01,mat(c,.5),0);spr(A+f'rhythm/p{i}{d}.png',2.4,1.9,0,75,48)
if want('rhythm/b'):base(48,.6);stage(1.2);drums((0,4.6,.0),1.15);guitar((-3.1,4.4,1.5),(pi/2-.15,.12,.2),.95);guitar((3.1,4.4,1.5),(pi/2-.15,-.12,-.2),.95,'#e0a03a');cam((0,-13,3.6),(0,3,4.4),44);shot(A+'rhythm/bg.png',720,1600,False,64)
if want('rhythm/k'):
    for name,w,h in KEYS:
        base(80,.7);stage(1.2);drums((.2,4.2,0),1.2);guitar((-.05,-.6,1.45),(pi/2-.12,.5,.25),.95,'#d8261c');sparks((.0,-.9,1.3),70,1.4,8,rng=1.7)
        cyl((0,-.6,-.0),1.9,.16,ST()['dark'],.04);ring((0,-.6,.09),1.85,.05,ST()['gold'])
        c=cam((0,-8.4,1.5),(0,0,1.75),40) if name=='key' else cam((-1.5,-7.4,1.4),(-1.5,0,1.7),46) if name=='wide' else cam((0,-6.4,1.4),(0,0,1.6),46)
        dof(c,(0,-.7,1.4),1.8);shot(A+f'rhythm/{name}.png',w,h,False,72)
