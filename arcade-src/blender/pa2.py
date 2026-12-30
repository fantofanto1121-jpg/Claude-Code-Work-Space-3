import sys;_a=sys.argv[1:];sys.argv=['x']
from pa1 import *
SEL=_a
import pa1
from pro import mat
from pa1 import _mat
def want(k):return any(k.startswith(s) for s in SEL)
def winmat(seed,lit=.45,c='#141a26',warm=('#ffc46b','#ffe3b0'),sx=1,sy=1):
    """夕方のビルの壁: 灯った窓"""
    m=D.materials.new('w');m.use_nodes=True;n,l=ns(m);b=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');geo=n.new('ShaderNodeNewGeometry')
    # 壁面に沿う座標 (x+y, z)
    sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sp.inputs[0]);ad=n.new('ShaderNodeMath');l.new(sp.outputs[0],ad.inputs[0]);l.new(sp.outputs[1],ad.inputs[1]);cb=n.new('ShaderNodeCombineXYZ');l.new(ad.outputs[0],cb.inputs[0]);l.new(sp.outputs[2],cb.inputs[1]);l.new(cb.outputs[0],mp.inputs[0]);mp.inputs['Location'].default_value=(seed*3.7,seed*1.3,0);mp.inputs['Scale'].default_value=(sx,sy,1)
    br=n.new('ShaderNodeTexBrick');br.offset=0;br.squash=1;br.inputs['Scale'].default_value=1;br.inputs['Brick Width'].default_value=.42;br.inputs['Row Height'].default_value=.5;br.inputs['Mortar Size'].default_value=.075;br.inputs['Mortar Smooth'].default_value=0;br.inputs['Bias'].default_value=0;br.inputs['Color1'].default_value=(0,0,0,1);br.inputs['Color2'].default_value=(1,1,1,1);br.inputs['Mortar'].default_value=(0,0,0,1);l.new(mp.outputs[0],br.inputs[0])
    r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=1-lit;e[1].position=1-lit+.02;e[0].color=(0,0,0,1);e[1].color=hexc(warm[0]);x=e.new(.97);x.color=hexc(warm[1]);l.new(br.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=2.6
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=hexc('#0d1420');mx.inputs[7].default_value=hexc(c);l.new(br.outputs['Fac'],mx.inputs[0]);l.new(mx.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.3;return m
def tower(x,y,w,d,h,seed,z=0,lit=.45):
    q=R(seed);c=q.choice(['#2b3242','#3a3430','#23303a','#40363a','#2e2e34']);m=winmat(seed,lit,c,sx=q.choice([1,.7,.5]),sy=q.choice([1,.8]))
    box((x,y,z+h/2),(w,d,h),m,.03);S=ST();box((x,y,z+h+.08),(w+.15,d+.15,.2),S['dark'],.03)
    if q.random()<.6:box((x,y,z+h+.6),(w*.55,d*.55,1.0),m,.03)
    if q.random()<.5:cyl((x+q.uniform(-.3,.3)*w,y,z+h+1.4),.04,2.4,S['dark'],0);ball((x,y,z+h+2.6),.07,mat('#ff3a20',.3,emit=14),seg=12) if 0 else None
    [cyl((x+q.uniform(-.35,.35)*w,y+q.uniform(-.35,.35)*d,z+h+.3),q.uniform(.12,.25),.5,S['steel'],.02) for _ in range(3)]
def sky(kind):
    a,b,e={'dusk':('#1d2f6e','#ff7a3a',1.0),'noon':('#1a62c8','#bfe0f5',1.1),'sunset':('#3a3f8f','#ff9a4a',1.1),'crimson':('#4a1f3a','#ff5a2a',1),'storm':('#24344e','#9fc0d4',1),'space':('#04060f','#1a2a5a',.6),'strato':('#07123c','#4a90d8',.9)}[kind];world(a,b,e)
def train(p=(0,0,0),n=1,col='#c4201b',rot=0,par=None):
    g=empty(p,(0,0,rot),1,par);S=ST();m=mat('#c9ced6',.22,metal=.9);c=mat(col,.24,coat=1,metal=.3);gl=mat('#0b1018',.05,coat=1);L=5.2
    for k in range(n):
        y=k*(L+.18);tbox((0,y+L/2,.75),(1.5,L),(1.56,L),1.0,m,.05,parent=g);tbox((0,y+L/2,1.62),(1.56,L),(1.3,L-.1),.8,m,.16,parent=g);box((0,y+L/2,.95),(1.6,L-.05,.16),c,.02,parent=g);box((0,y+L/2,.16),(1.3,L-.3,.3),S['dark'],.04,parent=g)
        for s_ in(-1,1):
            box((s_*.765,y+L/2,1.45),(.05,L-.5,.44),gl,.02,parent=g)
            for i in range(3):box((s_*.8,y+.9+i*1.7,1.05),(.03,.62,1.3),c,.02,parent=g);box((s_*.815,y+.9+i*1.7,1.4),(.02,.42,.44),gl,.02,parent=g)
        box((0,y+L/2,2.06),(.7,L*.6,.12),S['dark'],.03,parent=g)
    tbox((0,-.06,1.05),(1.5,.2),(1.36,.14),1.7,c,.09,parent=g);tbox((0,-.17,1.45),(1.24,.06),(1.12,.05),.6,gl,.03,parent=g)
    for s_ in(-1,1):cyl((s_*.5,-.18,.72),.13,.08,S['steel'],.02,rot=(pi/2,0,0),parent=g);cyl((s_*.5,-.21,.72),.1,.06,mat('#fff2d0',.2,emit=14),.01,rot=(pi/2,0,0),parent=g)
    box((0,-.16,.42),(1.4,.1,.16),mat('#f2b01e',.4),.02,parent=g);return g
def haz(p,s,par=None):
    g=empty(p,parent=par);box((0,0,0),s,mat('#f2b01e',.4,coat=.3),.02,parent=g);n=max(2,int(s[0]/.32));
    for i in range(n):x=-s[0]/2+(i+.5)*s[0]/n;extrude([(-.09,-s[2]/2),(.03,-s[2]/2),(.12,s[2]/2),(0,s[2]/2)],s[1]+.012,mat('#15171b',.5),(x,0,0),.002,(pi/2,0,0),g)
    return g
def low(p=(0,0,0),par=None):
    g=empty(p,parent=par);S=ST();tbox((0,0,.3),(1.6,.55),(1.5,.26),.6,mat('#8d8f94',.8),.05,parent=g);haz((0,0,.72),(1.6,.2,.26),g);[ball((s*.72,0,.94),.08,mat('#ff8a2a',.3,emit=8),parent=g,seg=16) for s in(-1,1)];return g
def high(p=(0,0,0),par=None):
    g=empty(p,parent=par);S=ST();[cyl((s*.88,0,1.25),.07,2.5,S['steel'],.01,parent=g) for s in(-1,1)];haz((0,0,1.35),(1.66,.16,.3),g);tbox((0,0,1.95),(1.7,.2),(1.7,.2),.8,S['dark'],.05,parent=g);extrude([(-.3,.14),(.3,.14),(0,-.2)],.05,mat('#ffb43a',.3,emit=5),(0,-.12,1.95),.01,(pi/2,0,0),g);return g
def medal(p,s=.34,rot=(pi/2,0,0),par=None):
    g=empty(p,rot,s,par);S=ST();cyl((0,0,0),1,.24,S['gold'],.05,parent=g);ring((0,0,.12),.82,.07,S['gold'],parent=g);ring((0,0,-.12),.82,.07,S['gold'],parent=g);extrude([(.12,.55),(-.42,-.05),(-.06,-.05),(-.16,-.55),(.42,.1),(.05,.1)],.3,S['gold'],(0,0,0),.03,(0,0,0),g);return g
def export(path):
    bpy.context.view_layer.update();os.makedirs(os.path.dirname(path),exist_ok=True);bpy.ops.export_scene.gltf(filepath=os.path.abspath(path),export_apply=True,export_yup=True,export_format='GLB',export_lights=False,export_cameras=False)
if want('run/m'):
    reset();g,J=hero('red',{});M1,M2=mat('#c4201b',.24,coat=1,metal=.35),mat('#eceef1',.24,coat=1,metal=.2);M1.name='M1';M2.name='M2';export(A+'run/hero.glb')
    for n,f in(('train',lambda:train()),('low',low),('high',high),('coin',lambda:medal((0,0,0),1,(pi/2,0,0)))):reset();f();mat('#c4201b',.24,coat=1,metal=.3).name='C1';export(A+f'run/{n}.glb')
def street(e=1):
    sky('dusk');S=ST();q=R(7);box((0,30,-.1),(6.6,110,.2),ramp([(.3,'#14161b'),(.6,'#23262d')],1.5,10,.5,.16,bump=.12,coat=.6),0);[box((s*6.3,30,-.02),(6,110,.24),ramp([(.3,'#2c2d33'),(.6,'#42434a')],2,8,.4,.35,bump=.2),.02) for s in(-1,1)]
    [box((s*.97,i*2.6-8,.01),(.09,1.3,.02),mat('#e9e4d4',.5),0) for s in(-1,1) for i in range(30)];[box((s*3.2,30,.05),(.14,110,.06),mat('#f2b01e',.5),0) for s in(-1,1)]
    for s in(-1,1):
        y=-6
        while y<80:
            d=q.uniform(4,7);h=q.uniform(8,24)+y*.12;tower(s*(7.2+q.uniform(0,1.2)),y+d/2,5.5,d-.25,h,int(y*10+s*3+50),0,q.uniform(.3,.55))
            if q.random()<.8:tbox((s*4.35,y+d/2,q.uniform(3,6)),(.14,1.3),(.14,1.3),q.uniform(1.6,3),mat(q.choice(['#d8382a','#f2a52a','#e8e0cc','#1f7a8a']),.4,emit=1.6),.04)
            if q.random()<.7:cyl((s*3.7,y,2.2),.05,4.4,S['dark'],0);box((s*3.2,y,4.4),(1.0,.12,.08),S['dark'],.02);ball((s*2.75,y,4.33),.12,S['lamp'],seg=16)
            y+=d
    area((0,70,14),(0,0,1),9000*e,24,'#ff8a4a');area((-4,-9,7),(0,0,1),700*e,3,'#ffe2b8');area((5,-6,5),(0,0,1),520*e,3,'#6f9cff');return S
if want('run/k'):
    for name,w,h in KEYS:
        base(64,.55);S=street();g,_=hero('red',RUN,(0,0,.18),(0,0,.12),1.08);train((-1.95,3.2,0),3,'#1c4fa6');train((1.95,9,0),2,'#c4201b');low((0,7.5,0));[medal((.25+i*.12,-1.6+0*i+i*1.25,.9+math.sin(i*.8)*.35+(.0)),.2,(pi/2,0,.5+i*.4)) for i in range(-1,0)];[medal((.95,-1.2+i*1.3,.75+i*.1),.2,(pi/2,0,.3+i*.5)) for i in range(1,5)]
        sparks((.15,.35,.08),40,1.2,1,rng=.9);[tube([(x,.9,z),(x*1.2,4.5+x,z)],.008,mat('#ffb35a',.3,emit=4)) for x,z in((-.5,1.5),(.5,1.1),(-.35,.7),(.62,1.7),(.2,.4),(-.7,1.1))]
        c=cam((1.0,-6.7,.95),(.05,0,.98),38) if name=='key' else cam((-.4,-5.0,.95),(-1.0,0,1.15),46) if name=='wide' else cam((.8,-4.2,1.1),(0,0,1.2),50)
        dof(c,(0,0,1.2),1.6);shot(A+f'run/{name}.png',w,h,False,48)
# ======== SKY CLIMB ========
def plat(k,p=(0,0,0),s=1):
    g=empty(p,s=s);S=ST()
    if k=='roof':
        box((0,0,-.2),(2.5,1.5,.36),S['conc'],.03,parent=g);[box((0,y,.05),(2.5,.1,.16),mat('#8d8f94',.8),.02,parent=g) for y in(-.7,.7)];haz((0,-.77,-.16),(2.5,.03,.16),g);box((.75,.25,.2),(.5,.4,.36),S['steel'],.03,parent=g);[cyl((-.9+i*.25,.35,.16),.07,.3,S['copper'],.01,parent=g) for i in range(2)]
    if k=='girder':
        [box((0,y,z),(2.5,.28 if 1 else 1,.07),S['red'],.01,parent=g) for y in(-.45,.45) for z in(0,-.42)];[box((0,y,-.21),(2.5,.06,.4),S['red'],.01,parent=g) for y in(-.45,.45)];box((0,0,.02),(2.4,1.0,.05),S['dark'],.01,parent=g);[box((-1.0+i*.5,-.5,-.21),(.05,.06,.5),S['red'],.005,rot=(0,.8*(-1)**i,0),parent=g) for i in range(5)];[cyl((-1.1+i*.55,-.6,.0),.04,.05,S['steel'],0,parent=g) for i in range(5)]
    if k=='glass':
        box((0,0,-.04),(2.5,1.4,.12),mat('#8fd0f0',.04,coat=1,trans=.5),.04,parent=g);[box((0,y,-.08),(2.6,.08,.18),S['steel'],.02,parent=g) for y in(-.72,.72)];[box((x,0,-.08),(.08,1.5,.18),S['steel'],.02,parent=g) for x in(-1.27,1.27)];[cyl((x,-.2,-.3),.18,.24,S['dark'],.03,r2=.1,rot=(pi,0,0),parent=g) for x in(-.8,.8)];[cyl((x,-.2,-.44),.12,.05,S['amber'],0,parent=g) for x in(-.8,.8)]
    if k=='pad':
        tbox((0,0,-.14),(1.9,.9),(2.5,1.4),.3,S['white'],.08,parent=g);box((0,0,.02),(2.1,1.1,.04),S['dark'],.02,parent=g);tbox((0,-.6,-.14),(1.5,.05),(2.0,.05),.08,S['amber'],.01,rot=(-.65,0,0),parent=g);[cyl((x,0,-.36),.3,.24,S['steel'],.03,r2=.18,rot=(pi,0,0),parent=g) for x in(-.75,.75)];[cyl((x,0,-.5),.2,.06,mat('#7fd0ff',.3,emit=9),0,parent=g) for x in(-.75,.75)]
    if k=='meteor':
        o=ball((0,0,-.26),(1.28,.8,.4),ramp([(.3,'#2a2422'),(.55,'#544840'),(.7,'#74655a')],1.6,10,.6,.85,bump=.9,emit='#ff5a14',thr=.7),parent=g);disp(o,(.6,.2),(.22,.1),.05);bpy.context.view_layer.update()
    if k=='broken':
        [box((s*.68,0,-.03-.05),(1.15,1.1,.09),ramp([(.35,'#5a2f1a'),(.55,'#7d4526'),(.7,'#5f656e')],2.5,9,.6,.7,bump=.4,metal=.4),.01,rot=(0,s*.1,s*.03),parent=g) for s in(-1,1)];[tube([(-.1,y,-.05),(0,y+.05,-.16),(.12,y,-.04)],.02,S['dark'],g) for y in(-.35,0,.3)];[ball((x,-.4,.0),.04,mat('#ff3a20',.3,emit=5),parent=g,seg=12) for x in(-1.1,1.1)]
    return g
def drone(p=(0,0,0),s=1,f=0,par=None):
    g=empty(p,s=s,parent=par);S=ST();ball((0,0,0),(.42,.4,.32),S['dark'],parent=g);cyl((0,-.33,-.02),.17,.12,S['steel'],.02,rot=(pi/2,0,0),parent=g);ball((0,-.38,-.02),(.12,.06,.12),mat('#ff2a16',.1,emit=9),parent=g);tbox((0,0,.28),(.4,.4),(.24,.24),.12,S['red'],.03,parent=g)
    for sx in(-1,1):
        for sy in(-1,1):tube([(sx*.3,sy*.2,.05),(sx*.8,sy*.4,.16)],.05,S['steel'],g);cyl((sx*.82,sy*.42,.2),.09,.14,S['dark'],.02,parent=g);box((sx*.82,sy*.42,.29),(.78,.07,.015),mat('#c9ced6',.3,metal=.6),.005,rot=(0,0,f*1.3+sx*.4+sy),parent=g);cyl((sx*.82,sy*.42,.285),.4,.008,mat('#ffffff',.4,alpha=.12),0,parent=g)
    [cyl((s_*.2,-.2,-.34),.04,.3,S['steel'],.01,rot=(pi/2,0,0),parent=g) for s_ in(-1,1)];return g
if want('jumper/s'):
    for n,p in(('ready',LAND),('jump',JUMP),('fall',FALL),('hurt',HURT),('fly',dict(lean=2,head=-20,LH=8,LK=14,RH=-6,RK=26,LF=40,RF=40,LS=-172,LE=0,RS=18,RE=-14))):base(48,.35);rig(e=1.25);hero('white',p,rot=(0,0,.62),jet=True);spr(A+f'jumper/{n}.png',2.0,2.7,1.15,150,8)
    for k in('roof','girder','glass','pad','meteor','broken'):base(48,.35);rig(e=1.2);plat(k);spr(A+f'jumper/p-{k}.png',2.9,1.7,-.2,150,20)
    base(48,.3);rig(e=1.2);S=ST();cyl((0,0,.06),.8,.16,S['dark'],.04);[ring((0,0,.2+i*.12),.5,.05,S['steel']) for i in range(3)];cyl((0,0,.56),.72,.12,S['red'],.04);cyl((0,0,.63),.5,.04,S['amber'],.01);spr(A+'jumper/spring.png',1.9,1.4,.35,110,20)
    for n,c,e_ in(('cell','#ff8a1c','#ffb040'),('cellg','#ffcf3a','#ffe27a')):
        base(48,.3);rig(e=1.2);S=ST();g=empty(rot=(.2,.35,0));[cyl((0,0,z),.36,.18,S['steel'] if n=='cell' else S['gold'],.04,parent=g) for z in(-.55,.55)];cyl((0,0,0),.27,1.0,mat(c,.2,emit=5),.02,parent=g);[cyl((math.cos(a)*.31,math.sin(a)*.31,0),.035,1.0,S['dark'] if n=='cell' else S['gold'],0,parent=g) for a in[i*pi/2+.4 for i in range(4)]];spr(A+f'jumper/{n}.png',1.3,1.7,0,90,8)
    base(48,.3);rig(e=1.2);S=ST();tbox((0,0,0),(.5,.3),(.66,.34),.8,S['white'],.08);[(cyl((s*.42,0,.05),.2,.9,S['red'],.05,r2=.14),cyl((s*.42,0,-.5),.2,.2,S['steel'],.02,r2=.13,rot=(pi,0,0)),cyl((s*.42,0,-.62),.12,.06,S['amber'],0)) for s in(-1,1)];box((0,-.18,.1),(.26,.05,.3),S['amber'],.03);spr(A+'jumper/hat.png',1.6,1.7,-.05,90,8)
    base(48,.3);rig(e=1.2);S=ST();ball((0,0,.5),.46,S['dark']);ring((0,0,.5),.46,.05,S['red']);ball((0,-.42,.55),(.15,.07,.15),mat('#ff2a16',.1,emit=10));
    for i in range(26):
        z=1-2*(i+.5)/26;a=i*2.4;v=Vector((math.sqrt(1-z*z)*math.cos(a),math.sqrt(1-z*z)*math.sin(a),z))
        if v.y<-.8:continue
        cyl(tuple(Vector((0,0,.5))+v*.6),.075,.34,S['steel'],0,rot=tuple(v.to_track_quat('Z','Y').to_euler()),r2=.005,v=16)
    spr(A+'jumper/spike.png',1.7,1.6,.5,110,8)
    for f in(0,1):base(48,.3);rig(e=1.2);drone(f=f);spr(A+f'jumper/bee{f}.png',2.6,1.3,0,90,14)
def sea_of_clouds(z,col,n=34,y0=4,y1=26,seed=1,s=(1.6,3.2)):
    q=R(seed);m=mat(col,.95,sss=.5)
    for i in range(n):
        L=[ball((q.uniform(-1.4,1.4),q.uniform(-.7,.7),q.uniform(-.2,.5)),q.uniform(.4,.8),seg=20) for _ in range(9)];o=fuse(L,m,.09,3);disp(o,(.7,.25),(.35,.14));o.location=(q.uniform(-13,13),q.uniform(y0,y1),z+q.uniform(-.7,.5));k=q.uniform(*s);o.scale=(k,k,k*.62)
if want('jumper/b'):
    for n in range(5):
        if SEL!=['jumper/b'] and not any(f'jumper/b{n}'==s for s in SEL) and 'jumper/b' not in SEL:continue
        base(40,.45);q=R(n+3);S=ST()
        if n==0:
            sky('dusk')
            for i in range(26):x=q.uniform(-9,9);y=q.uniform(6,30);tower(x,y,q.uniform(2,3.4),q.uniform(2,3),q.uniform(5,12)+(y-6)*.25,i+4,-10,q.uniform(.35,.6))
            for s in(-1,1):tower(s*4.6,3.2,2.6,3,30,60+s,-12,.5)
            area((3,44,-2),(0,0,0),9000,26,'#ff7a3a')
        if n==1:
            sky('sunset');sun((1.25,0,-.5),4,.03,'#ffb070');sea_of_clouds(-8,'#ffe1cf',26)
            for i in range(9):tower(q.uniform(-7,7),q.uniform(8,24),2.2,2.2,q.uniform(5,10),i+20,-11,.5)
            ball((2.6,60,1.5),3.4,mat('#fff0c8',.5,emit=8))
        if n==2:sky('noon');sun((.7,.3,.5),4.5,.03);sea_of_clouds(-7.5,'#ffffff',34);sea_of_clouds(3.5,'#ffffff',7,14,24,5,(.8,1.4))
        if n==3:
            sky('strato');ball((0,70,-66),58,ramp([(.38,'#0b3f86'),(.5,'#1c6aa8'),(.56,'#8a7a4a'),(.62,'#f4f8fb')],.05,14,.8,.5,bump=0));sun((1.1,.2,.6),5,.02);[ball((q.uniform(-9,9),40,q.uniform(-2,18)),q.uniform(.02,.06),mat('#ffffff',.5,emit=6),seg=8) for _ in range(130)];sea_of_clouds(-9,'#dfeeff',16)
        if n==4:
            sky('space');[ball((q.uniform(-14,14),50,q.uniform(-22,22)),q.choice([.03,.05,.09]),mat('#ffffff',.5,emit=8),seg=8) for _ in range(260)];ball((4.4,30,6),4.2,ramp([(.3,'#5a5650'),(.5,'#8f8a80'),(.65,'#c9c2b4')],.35,14,.4,.9,bump=.8));ball((-9,44,-19),13,ramp([(.38,'#0b3f86'),(.5,'#1c6aa8'),(.56,'#8a7a4a'),(.62,'#f4f8fb')],.12,14,.8,.5,bump=0));sun((1.0,.3,.9),5.5,.01)
            g=empty((-2.2,16,3.2),(.3,.5,.4),.8);cyl((0,0,0),.4,3,S['white'],.05,parent=g);[box((s*2.2,0,0),(2.8,.06,1.1),mat('#1a2f6a',.2,coat=1,metal=.5),.01,parent=g) for s in(-1,1)];cyl((0,0,1.6),.7,.3,S['gold'],.03,parent=g)
        cam((0,-16,0),(0,4,0),44);shot(A+f'jumper/bg{n}.png',720,1600,False,36)
if want('jumper/k'):
    for name,w,h in KEYS:
        base(64,.5);sky('sunset');sun((1.0,0,-.7),4.5,.03,'#ffb477');q=R(3);sea_of_clouds(-9.5,'#ffe3d2',22,6,30);S=ST()
        for i in range(16):tower(q.choice([-1,1])*q.uniform(3,11),q.uniform(8,26),2.6,2.6,q.uniform(8,16),i+70,-13,.5)
        plat('girder',(.2,0,-1.35),1.15);plat('pad',(-2.4,2.2,1.7),1);plat('roof',(2.6,3,3.2),1);plat('glass',(2.3,1.6,-.4),.8);g,_=hero('white',JUMP,(0,-.1,.1),(0,-.08,.5),1.18,True);drone((-1.9,1,3.7),.7)
        for s in(-1,1):[ball((.02+s*.2+i*.03,.2,.95-i*.17-.05),(.1-i*.008,.1-i*.008,.14),mat(['#fff0c0','#ffb040','#ff7a1c'][min(2,i//2)],.5,emit=14-2*i),parent=None,seg=16) for i in range(0)]
        sparks((.2,0,-1.15),70,1.6,4,rng=1.6);area((0,-1,-1.0),(0,0,.8),160,.7,'#ff9a3c');[tube([(x,.6,-3.2+i*.0),(x,.5,-.2)],.01,mat('#ffd9a0',.3,emit=3)) for i,x in enumerate((-.6,-.35,.5,.75))]
        area((-4,-6,4),(0,0,1),900,2.5,'#fff0dc');area((5,-2,3),(0,0,1),500,2.5,'#7aa8ff')
        c=cam((0,-8.0,-.5),(0,0,1.2),40) if name=='key' else cam((-1.5,-6.6,-.2),(-1.5,0,1.1),52) if name=='wide' else cam((0,-5.8,-.1),(0,0,1.15),52)
        dof(c,(0,-.1,1.2),1.8);shot(A+f'jumper/{name}.png',w,h,False,48)
