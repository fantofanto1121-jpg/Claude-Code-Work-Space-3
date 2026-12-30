f=open('/home/claude/snake/b/m.py').read();exec(f.split('# 食べ物(直径')[0])
def mt2(n,c,r,m,**k):
    x=mt(n,c,r,m);b=x.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return x
IR=mt('Iron','#565b61',.45,.85);RU=mt('Rust','#8a5232',.7,.4);WO=mt('Wood','#8a6444',.8,0);DK=mt('Dark','#1d1e20',.7,.3);YL=mt('Yellow','#e8a81c',.4,.1);ST=mt('Steel','#aab0b6',.3,.95);GL=mt2('Glass','#ffd890',.1,0);RD=mt('Red','#a8261c',.45,.1);OR=mt('Ore','#ffffff',.38,.35);RF=mt('Roof','#5d6b70',.5,.6);PL=mt('Planks','#ffffff',.8,0);BR=mt('Brass','#d8a040',.25,1)
def taper(name,w0,w1,d0,d1,h,m,t=.05):
    # 上が広い箱(中は空)
    V=[];F=[]
    for z,k in((0,0),(h,1)):
        w=w0+(w1-w0)*k;d=d0+(d1-d0)*k;V+=[(-w/2,-d/2,z),(w/2,-d/2,z),(w/2,d/2,z),(-w/2,d/2,z)]
    for z,k in((h,1),(t,0)):
        w=w0+(w1-w0)*k-t*2;d=d0+(d1-d0)*k-t*2;V+=[(-w/2,-d/2,z),(w/2,-d/2,z),(w/2,d/2,z),(-w/2,d/2,z)]
    F=[(3,2,1,0)]
    for i in range(4):j=(i+1)%4;F+=[(i,j,j+4,i+4),(i+4,j+4,j+8,i+8),(i+8,j+8,j+12,i+12)]
    F.append((12,13,14,15));o=new(name,V,F);o.data.materials.append(m);return o
# トロッコ
L=[taper('t',.80,1.16,.56,.78,.56,RU)]
L[0].location.z=.26
for s in(-1,1):L+=[bx((0,s*.40,.80),(1.22,.05,.07),IR,.012),bx((s*.60,0,.80),(.05,.80,.07),IR,.012),bx((0,s*.24,.24),(.98,.07,.08),DK,.01)]
for x in(-.32,.32):
    for s in(-1,1):L+=[cy((x,s*.30,.15),.15,.06,IR,(math.pi/2,0,0),b=.01,v=18),cy((x,s*.34,.15),.045,.05,ST,(math.pi/2,0,0),v=10)]
    for s in(-1,1):L.append(bx((x*.8,s*.355,.52),(.05,.04,.50),IR,.008,(s*.16,0,0)))
L.append(cy((.74,0,.72),.025,.70,ST,(math.pi/2,0,0),v=10));join(L,'cart')
# 鉱石の山
PP=[]
import random;R=random.Random(5)
for i in range(16):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=R.uniform(.11,.19),location=(R.uniform(-.40,.40),R.uniform(-.22,.22),R.uniform(.0,.10)+.10*(1-abs(i%5-2)/2)));o=C.object
    for v in o.data.vertices:v.co*=R.uniform(.75,1.2)
    o.data.materials.append(OR);PP.append(o)
join(PP,"heap")
# 岩についた鉱石(結晶と塊)
def rockn(name,n,seed,cr):
    R=random.Random(seed);PP=[]
    for i in range(n):
        a=R.uniform(0,math.tau);q=R.uniform(0,.42)
        if cr:
            h=R.uniform(.28,.62);bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=.085*h/.4,radius2=.05*h/.4,depth=h,location=(0,0,h/2));o=C.object;bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=.05*h/.4,radius2=0,depth=.10,location=(0,0,h+.05));o=join([o,C.object],'x');o.rotation_euler=(R.uniform(-.7,.7),R.uniform(-.7,.7),a);o.location=(math.cos(a)*q,math.sin(a)*q*.7,-.05);act(o);bpy.ops.object.transform_apply(rotation=True,location=True)
        else:
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=R.uniform(.12,.26),location=(math.cos(a)*q,math.sin(a)*q*.7,R.uniform(0,.22)));o=C.object
            for v in o.data.vertices:v.co*=R.uniform(.72,1.25)
        o.data.materials.clear();o.data.materials.append(OR);PP.append(o)
    return join(PP,name)
rockn('ore0',9,1,0);rockn('ore1',9,2,1)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=.62);o=C.object;o.name=o.data.name='boulder'
for v in o.data.vertices:c_=v.co.copy();v.co=Vector((c_.x*1.1,c_.y*.9,c_.z*.95))*(1+noise.noise(c_*2.2)*.42+noise.noise(c_*5)*.12);v.co.z=max(-.42,v.co.z)
boxuv(o,.6);act(o);bpy.ops.object.shade_smooth_by_angle(angle=.7)
# つるはし: 握る所が原点、柄は +Z、先は左右
L=[cy((0,0,.12),.024,1.02,WO,v=10)]
c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=2;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(10)
for i in range(11):
    t=i/10*2-1;s.points[i].co=(t*.38,0,.60-.13*t*t,1);s.points[i].radius=.042*(1-abs(t)**2*.86)
o=D.objects.new('c',c);C.scene.collection.objects.link(o);act(o);bpy.ops.object.convert(target='MESH');o=C.object;o.data.materials.clear();o.data.materials.append(ST);join(L+[o,bx((0,0,.60),(.10,.075,.10),IR,.01)],'pick')
# ランタン: 吊り下げの環が原点
join([tor((0,0,-.06),.055,.010,IR,(math.pi/2,0,0)),cy((0,0,-.15),.085,.05,IR,r2=.04,v=16),cy((0,0,-.40),.095,.06,IR,b=.01,v=16)]+[cy((math.cos(a)*.082,math.sin(a)*.082,-.28),.007,.22,IR,v=6) for a in(0,1.57,3.14,4.71)],'lamp');join([cy((0,0,-.275),.062,.18,GL,v=16)],'lampg')
# 削岩機: 右向き
YD=mt('YellowDk','#c98a12',.42,.25);L=[]
for q in(-1,1): # 履帯
    L+=[bx((-.45,q*.36,.20),(1.02,.20,.30),DK,.13),bx((-.45,q*.36,.20),(.86,.215,.12),IR,.05)]
    for i in range(15):
        u=i/15*2*math.pi;L.append(bx((-.45+math.copysign(min(1,abs(math.cos(u))*1.25),math.cos(u))*.50,q*.36,.20+math.copysign(min(1,abs(math.sin(u))*1.25),math.sin(u))*.155),(.07,.225,.025) if abs(math.sin(u))>.7 else (.025,.225,.07),IR,.004))
    for x in(-.80,-.57,-.33,-.10):L.append(cy((x,q*.465,.17),.075,.03,ST,(math.pi/2,0,0),v=14))
L+=[bx((-.45,0,.40),(.95,.56,.10),DK,.02),bx((-.66,0,.63),(.56,.58,.36),YL,.05),bx((-.66,0,.835),(.50,.50,.05),YD,.02),bx((-.20,0,.52),(.42,.50,.16),YL,.03)]
for i in range(5):L.append(bx((-.95,-.18+i*.09,.64),(.03,.045,.24),DK,.006)) # 放熱口
for i in range(4):L.append(bx((-.78+i*.09,-.30,.64),(.045,.02,.20),DK,.004))
for x,y in((-.40,.25),(-.40,-.25),(-.02,.25),(-.02,-.25)):L.append(cy((x,y,.92),.020,.72,YD,v=8)) # 屋根の柱
L+=[bx((-.21,0,1.295),(.52,.62,.05),YL,.02),bx((-.30,0,.68),(.20,.24,.10),DK,.03),bx((-.39,0,.86),(.07,.24,.28),DK,.03),cy((-.03,0,.80),.012,.24,IR,(0,-.5,0),v=6),tor((-.09,0,.91),.075,.012,DK,(0,-.5,0))]
L+=[cy((.20,0,.66),.10,.62,IR,(0,math.pi/2,0),b=.01),cy((.33,0,.66),.215,.20,YD,(0,math.pi/2,0),b=.02),cy((.44,0,.66),.245,.05,ST,(0,math.pi/2,0),b=.01),cy((.12,.16,.52),.035,.44,ST,(0,1.30,0),v=10),cy((.12,-.16,.52),.035,.44,ST,(0,1.30,0),v=10),cy((-.02,.16,.47),.052,.26,YD,(0,1.30,0),v=12),cy((-.02,-.16,.47),.052,.26,YD,(0,1.30,0),v=12)]
L+=[cy((-.82,.20,1.02),.035,.36,DK,v=12),cy((-.82,.20,1.21),.045,.05,ST,v=12),sp((.055,.20,1.30),.05,GL),sp((.055,-.20,1.30),.05,GL)];join(L,'drill')
N=40;V=[(0,0,0)];F=[];TW=9;H=1.0
bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=.30,radius2=.02,depth=.95,location=(.475,0,0),rotation=(0,math.pi/2,0));o=C.object;o.data.materials.append(ST);L=[o]
for k in range(16):
    t=k/15;r=.30*(1-t*.92)+.01;a=k*1.15;L.append(bx((t*.9+.02,math.cos(a)*r,math.sin(a)*r),(.10,.07,.07),IR,.01,(a,0,0)))
join(L,'bit')
# 巻き上げやぐら。鉄の骨組み
L=[];b=lambda p,q,w,m=RD:L.append((lambda a,c:(lambda o:o)(bx(tuple((a+c)/2),(w,w,(c-a).length),m,.01,(c-a).to_track_quat('Z','Y').to_euler())))(Vector(p),Vector(q)))
for y in(-.75,.75):
    for x in(-.75,.75):b((x,y,0),(x*.62,y*.62,4.6),.13)
    for j in range(4):
        z0,z1=j*1.15,(j+1)*1.15;k0,k1=1-.38*z0/4.6,1-.38*z1/4.6;b((-.75*k0,y*k0,z0),(.75*k1,y*k1,z1),.06);b((.75*k0,y*k0,z0),(-.75*k1,y*k1,z1),.06);b((-.75*k1,y*k1,z1),(.75*k1,y*k1,z1),.08)
for x in(-.75,.75):
    for j in range(4):
        z0,z1=j*1.15,(j+1)*1.15;k0,k1=1-.38*z0/4.6,1-.38*z1/4.6;b((x*k0,-.75*k0,z0),(x*k1,.75*k1,z1),.06);b((x*k1,-.75*k1,z1),(x*k1,.75*k1,z1),.08)
for y in(-.4,.4):b((.45,y,4.55),(3.2,y,0),.12);b((-.5,y,4.62),(.9,y,4.62),.12)
for j in range(1,5):t=j/5;b((.45+2.75*t,-.4,4.55*(1-t)),(.45+2.75*t,.4,4.55*(1-t)),.07)
join(L,'tower')
L=[tor((0,0,0),.72,.05,IR,(math.pi/2,0,0)),tor((0,0,0),.66,.03,ST,(math.pi/2,0,0)),cy((0,0,0),.10,.30,IR,(math.pi/2,0,0))]+[bx((math.cos(a)*.34,0,math.sin(a)*.34),(.68,.05,.05),IR,.008,(0,-a,0)) for a in [i*math.pi/4 for i in range(8)]];join(L,'wheel')
# 選鉱小屋
L=[bx((0,0,1.0),(2.6,1.8,2.0),PL,.02),bx((-.65,-.92,.62),(.62,.06,1.22),DK,.01),bx((.55,-.92,1.15),(.7,.06,.55),GL,.01),bx((.55,-.95,1.15),(.05,.05,.55),WO,.005),bx((.55,-.95,1.15),(.7,.05,.05),WO,.005)]
for s in(-1,1):L.append(bx((0,s*.56,2.36),(3.0,1.36,.07),RF,.01,(-s*.62,0,0)))
o=new('g',[(-1.3,-.9,2.0),(-1.3,.9,2.0),(-1.3,0,2.66),(1.3,-.9,2.0),(1.3,.9,2.0),(1.3,0,2.66)],[(0,2,1),(3,4,5),(0,3,5,2),(1,2,5,4)]);o.data.materials.append(PL);L+=[o,cy((.8,.3,2.9),.12,.9,DK)];o=join(L,'hut');boxuv(o,.42)
# 昇降かご
L=[bx((0,0,.04),(1.0,.9,.08),IR,.01),bx((0,0,1.72),(1.06,.96,.08),IR,.01)]+[bx((x*.47,y*.42,.88),(.05,.05,1.66),YL,.008) for x in(-1,1) for y in(-1,1)]+[bx((0,.43,z),(.94,.03,.04),IR,.005) for z in(.4,.8,1.2)];join(L,'cage')
Q='m-containers-and-storage/';big(Q+'wine_barrel_01','barrel',900,.72,0,None,256);big(Q+'wooden_crate_01','crate',700,.78,0,None,256);big(Q+'metal_jerrycan','can',700,.34,0,None,256)
bpy.ops.mesh.primitive_cube_add(size=1);o=C.object;o.name=o.data.name='beam';mod(o,'BEVEL',width=.03,segments=1);boxuv(o,.6);o.data.materials.append(PL)
for i in range(3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.5);o=C.object;o.name=o.data.name=f'chip{i}'
    for v in o.data.vertices:c_=v.co.copy();v.co=c_*(1+noise.noise(c_*2.6+Vector((i*5,0,0)))*.9)
    o.data.materials.append(OR)
for o in list(D.objects):
    if o.type!='MESH':D.objects.remove(o)
bpy.ops.export_scene.gltf(filepath='pub/m/mine.glb',export_format='GLB',export_yup=True,export_animations=False,export_image_format='AUTO')
