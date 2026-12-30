# 車両と障害物。乗用車は octopodas/carKit(MIT)のセダン、大型車はこのゲーム用に制作
import sys;sys.path.insert(0,'/home/claude/b')
import bpy,os,math
from mathutils import Vector,Matrix
D=bpy.data;pi=math.pi;bpy.ops.wm.read_factory_settings(use_empty=True);M={}
def hx(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple((c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4) for c in v)+(1,)
def mat(n,c,r=.5,m=0,e=0):
    if n in M:return M[n]
    x=D.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=hx(c);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if e:b.inputs['Emission Color'].default_value=hx(c);b.inputs['Emission Strength'].default_value=e
    M[n]=x;return x
PA=mat('Paint','#d9dde2',.28,.25);P2=mat('Paint2','#2b5fa8',.28,.25);GL=mat('Glass','#0b1118',.06,.4);TR=mat('Trim','#17191d',.6);ME=mat('Metal','#9aa1ab',.35,.9);TY=mat('Tyre','#121214',.85);HL=mat('Head','#fff1cf',.2,0,3);TL=mat('Tail','#d81a12',.3,0,1.6);AM=mat('Amber','#ff9a1e',.3,0,1.4);CO=mat('Concrete','#a3a19b',.9);YE=mat('Yellow','#f0b01c',.5);BL=mat('Black','#15161a',.6);WH=mat('White','#ecebe6',.5);RD=mat('Red','#c3271c',.45);SI=mat('Sign','#ffc24a',.3,0,2);WD=mat('Wood','#9a7650',.85)
def fin(m,b=0,seg=2):
    o=bpy.context.object;o.data.materials.clear();o.data.materials.append(m)
    if b:x=o.modifiers.new('b','BEVEL');x.width=b;x.segments=seg;x.limit_method='ANGLE';x.harden_normals=False
    for p in o.data.polygons:p.use_smooth=bool(b)
    return o
def box(p,s,m,b=.03,r=(0,0,0),top=None,seg=2):
    x,y,z=[k/2 for k in s];X,Y=(top[0]/2,top[1]/2) if top else(x,y);sx,sy=(top[2],top[3]) if top and len(top)>2 else(0,0)
    me=D.meshes.new('b');me.from_pydata([(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-X+sx,-Y+sy,z),(X+sx,-Y+sy,z),(X+sx,Y+sy,z),(-X+sx,Y+sy,z)],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);o=D.objects.new('b',me);o.location=p;o.rotation_euler=r;bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;return fin(m,min(b,min(s)*.45),seg)
def cyl(p,r,h,m,rot=(0,0,0),v=20,b=0,r2=None):
    (bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=p,rotation=rot,vertices=v) if r2 is None else bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=p,rotation=rot,vertices=v));o=fin(m,b)
    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
    return o
def text(s,p,sz,m,r):
    bpy.ops.object.text_add(location=p,rotation=r);o=bpy.context.object;o.data.body=s;o.data.size=sz;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.resolution_u=2;o.data.font=D.fonts.load('/home/claude/b/f/jumper.ttf',check_existing=True);o.data.materials.append(m);return o
OUT=[]
def pack(name,o0):
    n=[o for o in D.objects if o not in o0];bpy.ops.object.select_all(action='DESELECT')
    for o in n:o.select_set(True)
    bpy.context.view_layer.objects.active=n[0];bpy.ops.object.convert(target='MESH')
    if len(n)>1:bpy.ops.object.join()
    o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.name=o.data.name=name;OUT.append(o);print(name,sum(len(p.vertices)-2 for p in o.data.polygons));o.location=(len(OUT)*0,0,0)
def wheel(x,y,r=.5,w=.3):
    s=1 if x>0 else -1;cyl((x,y,r),r,w,TY,(0,pi/2,0),24,.03);cyl((x+s*w*.5,y,r),r*.62,.03,ME,(0,pi/2,0),20,.01);cyl((x+s*(w*.5+.03),y,r),r*.22,.08,TR,(0,pi/2,0),12)
    for i in range(8):a=i*pi/4;cyl((x+s*(w*.5+.02),y+math.cos(a)*r*.42,r+math.sin(a)*r*.42),r*.06,.05,TR,(0,pi/2,0),6)
def arch(x,y,r=.62):s=1 if x>0 else -1;cyl((x,y,.5),r,.06,TR,(0,pi/2,0),24)
# ---- セダン
def sedan(name,paint2=None,taxi=False,police=False):
    o0=set(D.objects);bpy.ops.import_scene.gltf(filepath='/home/claude/dl/q/carKit/build/final/classic-saloon/classic-saloon-portable.glb');n=[o for o in D.objects if o not in o0];ms=[o for o in n if o.type=='MESH' and not o.name.startswith('Ico')]
    for o in n:
        if o not in ms and o.type=='MESH':D.objects.remove(o,do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms:o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0];bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.convert(target='MESH')
    if len(ms)>1:bpy.ops.object.join()
    c=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    for o in list(D.objects):
        if o not in o0 and o is not c:D.objects.remove(o,do_unlink=True)
    v=[x.co for x in c.data.vertices];a=Vector([min(q[i] for q in v) for i in range(3)]);b=Vector([max(q[i] for q in v) for i in range(3)]);print('sedan bbox',a[:],b[:],[m.name for m in c.data.materials],len(c.data.polygons))

    # 外から見えない部品(エンジン、内装)を消して、間引く
    from mathutils.bvhtree import BVHTree
    import bmesh
    me=c.data;bv=BVHTree.FromPolygons([w.co for w in me.vertices],[p.vertices for p in me.polygons]);ce=(a+b)/2;eyes=[]
    for i in range(20):
        for el in(.05,.35,.8,1.35):t=i/20*2*pi;eyes.append(ce+Vector((math.cos(t)*math.cos(el),math.sin(t)*math.cos(el),math.sin(el)))*9)
    keep=[]
    for p in me.polygons:
        q=p.center+p.normal*.002;ok=False
        for e in eyes:
            d=e-q
            if p.normal.dot(d)<=0:continue
            L=d.length
            if bv.ray_cast(q+d/L*.004,d/L,L)[0] is None:ok=True;break
        keep.append(ok)
    bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[f for f,k in zip(bm.faces,keep) if not k],context='FACES');bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0006);bm.to_mesh(me);bm.free();n1=len(me.polygons)
    RM={'Traffic paint':PA,'Traffic glazing':GL,'Indicator amber lens':AM,'Headlamp lens':HL,'Tail lamp ruby lens':TL,'Tyre rubber':TY,'Tyre tread groove':TY,'Trim vertex colour':TR}
    for i,m in enumerate(me.materials):me.materials[i]=RM.get(m.name.split('.')[0],ME)
    x=c.modifiers.new('d','DECIMATE');x.ratio=min(1,11000/n1);x.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    while me.uv_layers:me.uv_layers.remove(me.uv_layers[0])
    for l in list(me.color_attributes):me.color_attributes.remove(l)
    # 前をBlenderの-Yへ
    print('dims',(b-a)[:],n1);me.transform(Matrix.Rotation(YAW,4,'Z'));v=[w.co for w in me.vertices];z=min(q.z for q in v);cx=(min(q.x for q in v)+max(q.x for q in v))/2;cy=(min(q.y for q in v)+max(q.y for q in v))/2;k=1.12
    for w in me.vertices:w.co=((w.co.x-cx)*k,(w.co.y-cy)*k,(w.co.z-z)*k)
    return c
YAW=-pi/2
base=sedan('x')
def car(name,extra):
    o0=set(D.objects);o=base.copy();o.data=base.data.copy();bpy.context.collection.objects.link(o);extra();pack(name,o0)
car('sedan',lambda:None)
car('taxi',lambda:[box((0,.1,1.68),(.62,.26,.2),SI,.04),text('TAXI',(0,-.035,1.68),.16,BL,(pi/2,0,0)),text('TAXI',(0,.235,1.68),.16,BL,(pi/2,0,pi))]+[box((s*.915,-.1+i*.17,.78),(.012,.085,.07),BL if i%2 else WH,0) for s in(-1,1) for i in range(-6,7)])
def pol():
    box((0,.1,1.64),(1.0,.24,.05),TR,.02);box((-.27,.1,1.71),(.42,.2,.1),mat('SirenR','#ff2a1e',.2,0,2.5),.03);box((.27,.1,1.71),(.42,.2,.1),mat('SirenB','#2a6aff',.2,0,2.5),.03);[text('POLICE',(s*.93,.0,.78),.24,BL,(pi/2,0,s*pi/2)) for s in(-1,1)]
car('police',pol)
D.objects.remove(base,do_unlink=True)
# ---- バス(屋根を走れる)
o0=set(D.objects);L=10.2
box((0,0,1.0),(2.5,L,1.2),P2,.1);box((0,0,2.05),(2.5,L,.95),PA,.06);box((0,0,2.75),(2.5,L,.5),PA,.16,top=(2.36,L-.12));box((0,0,.32),(2.3,L-.4,.3),TR,.05);box((0,0,1.63),(2.53,L+.02,.07),ME,.02)
for s in(-1,1):
    box((s*1.24,.35,2.1),(.05,L-1.5,.86),GL,.02)
    for i in range(8):box((s*1.262,-4.0+i*1.24,2.1),(.02,.07,.88),TR,.005)
    for y in(-3.2,3.0):arch(s*1.24,y);wheel(s*1.13,y,.5)
    box((s*1.275,-1.5,.98),(.01,2.6,.32),PA,0);text('CITY LINE',(s*1.284,-1.5,.98),.26,P2,(pi/2,0,s*pi/2));box((s*1.27,1.1,.55),(.015,1.3,.4),TR,.01)
    for i in range(5):box((s*1.28,.62+i*.24,.55),(.01,.05,.32),ME,0)
    tube=None;box((s*1.42,-5.05,2.05),(.12,.12,.42),TR,.04);box((s*1.33,-4.98,2.3),(.2,.05,.05),TR,.01)
for d in(-4.45,1.75):
    box((1.262,d,1.45),(.03,1.05,2.1),TR,.02);[box((1.28,d+t,1.5),(.02,.46,1.9),GL,.02) for t in(-.25,.25)]
box((0,-L/2-.01,2.0),(2.3,.06,1.15),GL,.05);box((0,-L/2-.03,2.78),(1.9,.05,.3),BL,.03);text('42 DOWNTOWN',(0,-L/2-.062,2.78),.24,SI,(pi/2,0,0));box((0,-L/2-.04,.55),(2.45,.18,.34),TR,.06);box((0,-L/2-.03,1.05),(1.1,.05,.26),TR,.02)
for s in(-1,1):box((s*.92,-L/2-.04,1.02),(.44,.06,.24),HL,.05);box((s*1.12,-L/2-.03,1.25),(.16,.06,.1),AM,.02);box((s*1.08,L/2+.02,1.15),(.2,.05,.5),TL,.03);box((s*1.08,L/2+.02,1.55),(.2,.05,.16),AM,.02);box((s*.3,-L/2-.06,1.72),(.03,.03,.6),TR,0,(0,s*.5,0))
box((0,L/2+.02,2.25),(1.9,.05,.6),GL,.04);box((0,L/2+.02,1.05),(1.6,.04,.7),TR,.03);[box((0,L/2+.05,.8+i*.1),(1.5,.02,.03),ME,0) for i in range(6)];box((0,L/2+.06,.5),(2.4,.14,.26),TR,.04)
for y,h in((-1.9,.16),(2.6,.2)):box((0,y,3.02+h/2),(1.7,2.0,h),WH,.06);[cyl((x,y,3.03+h),.34,.04,TR,(0,0,0),20,.01) for x in(-.42,.42)]
pack('bus',o0)
# ---- 箱トラック
o0=set(D.objects)
box((0,1.0,1.95),(2.46,5.6,2.3),PA,.04);[box((s*1.235,-1.55+i*.51,1.95),(.03,.05,2.2),WH,.01) for s in(-1,1) for i in range(11)];box((0,1.0,3.08),(2.5,5.64,.08),ME,.02);box((0,1.0,.82),(2.5,5.64,.09),ME,.02);[box((s*1.255,1.0,1.3),(.012,5.5,.3),P2,0) for s in(-1,1)];[text('METRO FREIGHT',(s*1.265,1.0,2.25),.5,P2,(pi/2,0,s*pi/2)) for s in(-1,1)]
box((0,3.82,1.95),(.04,.03,2.2),TR,0);[box((s*.6,3.83,1.95),(1.1,.03,2.1),PA,.02) for s in(-1,1)];[cyl((s*.2,3.87,1.95),.025,2.1,ME,v=8) for s in(-1,1)];[box((s*1.2,3.84,z),(.06,.05,.18),ME,.01) for s in(-1,1) for z in(1.1,1.95,2.8)];[box((-1.05+i*.3,3.85,.68),(.15,.02,.14),RD if i%2 else WH,0) for i in range(8)];[box((s*1.05,3.86,.5),(.26,.05,.14),TL,.02) for s in(-1,1)];box((0,3.8,.42),(2.3,.12,.12),TR,.02)
box((0,1.0,.6),(1.0,6.0,.24),TR,.03)
box((0,-2.75,1.15),(2.2,1.7,1.0),P2,.12);box((0,-2.6,1.98),(2.16,1.4,.8),P2,.1,top=(1.98,1.02,0,.14));box((0,-3.17,2.0),(1.86,.05,.62),GL,.03,(-.36,0,0));[box((s*1.05,-2.55,2.0),(.05,.86,.56),GL,.03,(0,s*-.1,0)) for s in(-1,1)];box((0,-3.62,.98),(1.4,.06,.42),TR,.03);[box((0,-3.66,.84+i*.09),(1.3,.03,.03),ME,0) for i in range(4)];box((0,-3.68,.55),(2.24,.2,.3),ME,.05)
for s in(-1,1):box((s*.88,-3.62,1.0),(.32,.07,.28),HL,.05);box((s*1.0,-3.6,1.28),(.16,.06,.1),AM,.02);box((s*1.28,-3.0,1.95),(.1,.1,.42),TR,.03);box((s*1.17,-3.0,2.1),(.2,.04,.04),TR,0);wheel(s*.98,-2.6,.46,.3);wheel(s*1.0,2.3,.46,.46);box((s*1.02,2.3,1.0),(.5,1.2,.05),TR,.01);box((s*.95,3.2,.45),(.4,.03,.4),TR,0)
pack('truck',o0)
# ---- 積載車の荷台(奥へ上る坂)。手前は-Y側の端 z=0 → 高さ3.05
o0=set(D.objects);LN=8.6;H=3.05;an=math.atan2(H,LN);W=2.5
dk=box((0,0,H/2-.06),(W,math.hypot(LN,H),.12),ME,.02,(-an,0,0))
for i in range(17):t=(i+.5)/17;box((0,LN/2-t*LN,H*t+.012),(W-.3,.07,.05),TR,.01,(-an,0,0))
for s in(-1,1):
    box((s*1.2,0,H/2+.06),(.12,math.hypot(LN,H),.2),YE,.03,(-an,0,0));[box((s*1.262,LN/2-(i+.5)/14*LN,H*(i+.5)/14+.06),(.01,.28,.16),BL,0,(-an,0,.0)) for i in range(0,14,2)]
    box((s*1.1,-3.2,1.2),(.16,.16,2.4),TR,.02);box((s*1.1,-1.2,.9),(.14,.14,1.7),TR,.02);box((s*1.1,-2.2,1.2),(.1,2.4,.1),TR,.01,(.75,0,0));wheel(s*1.02,-2.6,.42,.34)
[extrude for extrude in ()]
for i in range(3):
    t=.22+i*.24;y=LN/2-t*LN;z=H*t+.05
    for s in(-1,1):box((s*.32,y,z),(.8,.16,.02),YE,0,(-an,0,s*.6))
box((0,-LN/2+.05,H-.5),(W,.1,1.0),TR,.02);[box((s*1.0,-LN/2-.02,H-.25),(.24,.05,.14),AM,.02) for s in(-1,1)]
pack('ramp',o0);OUT[-1].data.transform(Matrix.Rotation(pi,4,'Z'))
# ---- 低い柵(跳ぶ)
o0=set(D.objects);box((0,0,.13),(2.3,.62,.26),CO,.04);box((0,0,.5),(2.3,.44,.5),CO,.03,top=(2.3,.2));[box((-.95+i*.38,s*.17,.58),(.17,.02,.16),RD if i%2 else WH,0,(s*-.22,0,0)) for i in range(6) for s in(-1,1)];[cyl((x,0,.86),.08,.2,AM,v=14,b=.02) for x in(-.95,.95)];pack('low',o0)
# ---- 高い梁(くぐる): 工事の門
o0=set(D.objects);[box((s*1.12,0,1.35),(.13,.13,2.7),YE,.02) for s in(-1,1)];[box((s*1.12,0,.04),(.34,.7,.08),TR,.02) for s in(-1,1)];box((0,0,1.95),(2.3,.16,1.2),YE,.03)
for i in range(8):
    for s in(-1,1):box((-1.0+i*.29,s*.085,1.46),(.13,.01,.24),BL,0,(0,.5,0))
[text('ROAD WORK',(0,s*-.092,2.15),.3,BL,(pi/2,0,0 if s>0 else pi)) for s in(-1,1)];[cyl((s*1.0,-.08,2.62),.09,.08,AM,(pi/2,0,0),16,.01) for s in(-1,1)];pack('high',o0)
# ---- 全幅の柱(避けるだけ): 工事の資材
o0=set(D.objects);[box((0,0,.1+i*.62),(2.1,1.5,.1),WD,.01) for i in range(4)];[cyl((-.78+i*.39,0,.36+j*.62),.19,1.7,CO,(pi/2,0,0),16) for i in range(5) for j in range(3)];[box((s*1.02,y,1.15),(.07,.07,2.3),YE,.01) for s in(-1,1) for y in(-.6,.6)];box((0,-.78,1.95),(1.9,.05,.5),YE,.01);text('DANGER',(0,-.81,1.95),.36,BL,(pi/2,0,0));pack('stack',o0)
# ---- 街灯
o0=set(D.objects);cyl((0,0,.25),.16,.5,TR,v=14,b=.02);cyl((0,0,3.0),.07,5.6,TR,v=12);box((-.8,0,5.75),(1.7,.09,.09),TR,.02);box((-1.5,0,5.68),(.75,.24,.1),TR,.03);box((-1.5,0,5.62),(.62,.18,.03),HL,0);pack('lamp',o0)
# ---- 信号
o0=set(D.objects);cyl((0,0,3.0),.09,6,TR,v=12);box((-3.0,0,5.7),(6.0,.12,.12),TR,.02);[(box((x,0,5.2),(.36,.26,1.0),YE,.04),[cyl((x,-.15,5.5-k*.3),.11,.04,[TL,AM,mat('Go','#38c878',.3,0,2.2)][k],(pi/2,0,0),14) for k in range(3)]) for x in(-2.6,-5.2)];pack('signal',o0)
# ---- 消火栓・ごみ箱・三角コーン
o0=set(D.objects);cyl((0,0,.3),.14,.6,RD,v=14,b=.02);cyl((0,0,.64),.16,.1,RD,v=14,r2=.07);cyl((0,0,.42),.08,.44,RD,(0,pi/2,0),12);cyl((0,0,.04),.2,.08,RD,v=14);pack('hydrant',o0)
o0=set(D.objects);cyl((0,0,.36),.17,.66,mat('Cone','#ec5a1c',.6),v=16,r2=.03);cyl((0,0,.4),.125,.12,WH,v=16,r2=.1);box((0,0,.02),(.42,.42,.04),BL,.02);pack('cone',o0)
bpy.ops.object.select_all(action='DESELECT')
for o in OUT:o.select_set(True)
out=sys.argv[1];bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_animations=False,export_yup=True,export_texcoords=False);print('SIZE',os.path.getsize(out)//1024)
# 確認の絵
if len(sys.argv)>2:
    from pro import *
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True;s.view_settings.view_transform='AgX';world('#bcd0ea','#8a7a66',1);sun((.8,.15,.6),4.5,.02);X={'sedan':(-9,0),'taxi':(-6,0),'police':(-3,0),'bus':(0.6,3),'truck':(4.2,2),'ramp':(8,2),'low':(-9,-6),'high':(-5.5,-6),'stack':(-1.5,-5.5),'lamp':(-11.5,2),'signal':(12,4),'hydrant':(2,-6),'cone':(3.4,-6)}
    for o in OUT:o.location=(*X[o.name],0);o.rotation_euler=(0,0,.25) if o.name in('sedan','taxi','police','bus','truck') else (0,0,0)
    box((0,3,-.05),(60,40,.1),CO,0);cam((0,-21,7),(0,0,1.4),50);shot('/home/claude/b/out/veh.png',1700,720,False)
