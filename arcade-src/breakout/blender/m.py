import bpy,glob,math,random,os
from mathutils import Vector,Matrix,noise
bpy.ops.wm.read_factory_settings(use_empty=True);D=bpy.data;C=bpy.context;P='/home/claude/dl/ph/';random.seed(4)
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o
def mod(o,t,**k):
    m=o.modifiers.new('m',t)
    for a,b in k.items():setattr(m,a,b)
    act(o);bpy.ops.object.modifier_apply(modifier='m')
def boxuv(o,s=.5):
    me=o.data;u=me.uv_layers.active or me.uv_layers.new()
    for p in me.polygons:
        n=p.normal;a=max(range(3),key=lambda i:abs(n[i]))
        for l in p.loop_indices:
            v=me.vertices[me.loops[l].vertex_index].co;u.data[l].uv=[(v.y*s+.3,v.z*s),(v.x*s+.6,v.z*s),(v.x*s,v.y*s)][a]
def new(name,vs,fs):
    me=D.meshes.new(name);me.from_pydata(vs,[],fs);me.update();o=D.objects.new(name,me);C.scene.collection.objects.link(o);return o
def cube(name,s,n):
    bpy.ops.mesh.primitive_cube_add(size=1);o=C.object;o.name=name;o.data.name=name;o.scale=s;bpy.ops.object.transform_apply(scale=True)
    if n:bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.subdivide(number_cuts=n);bpy.ops.object.mode_set(mode='OBJECT')
    return o
def rough(o,amp,sc=2.6,seed=0):
    me=o.data;me.update();N=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,N):
        q=v.co*sc+Vector((seed,seed*2,0));a=noise.fractal(q,1,2,4)*amp+min(0,noise.noise(q*1.7+Vector((9,3,1)))+.18)*amp*2.2;v.co+=n*a
def smooth(o):act(o);bpy.ops.object.shade_smooth()
H=.78
# 切り石
o=cube('block',(.95,.95,H),9);h=Vector((.475,.475,H/2));r=.055
for v in o.data.vertices:
    i=Vector([max(-h[k]+r,min(h[k]-r,v.co[k])) for k in range(3)]);d=v.co-i
    if d.length>1e-6:v.co=i+d.normalized()*r
rough(o,.020);o.location.z=H/2;boxuv(o);smooth(o)
def prism(name,pts,h,cuts):
    n=len(pts);o=new(name,[(x,y,-h/2) for x,y in pts]+[(x,y,h/2) for x,y in pts],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]);mod(o,'BEVEL',width=.05,segments=3,limit_method='ANGLE');mod(o,'TRIANGULATE')
    act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    for _ in range(cuts):bpy.ops.mesh.subdivide_edges_ring if 0 else bpy.ops.mesh.subdivide(number_cuts=1)
    bpy.ops.object.mode_set(mode='OBJECT');return o
a=.475
o=prism('wedge',[(-a,-a),(a,-a),(-a,a)],H,3);rough(o,.016,seed=3);o.location.z=H/2;boxuv(o);smooth(o)
o=prism('drum',[(.47*math.cos(i/20*math.tau),.47*math.sin(i/20*math.tau)) for i in range(20)],H,2);rough(o,.014,seed=6);o.location.z=H/2;boxuv(o);smooth(o)
for i in range(3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.5);o=C.object;o.name=o.data.name=f'chunk{i}'
    for v in o.data.vertices:
        c=v.co.copy();v.co=Vector((c.x*(1,.8,1.2)[i],c.y*(.7,1,.75)[i],c.z*(.6,.7,.5)[i]))*(1+noise.noise(c*2.3+Vector((i*5,0,0)))*.75)
    mod(o,'DECIMATE',ratio=.35);boxuv(o,.6)
def boards(name,L):
    os_=[]
    for(s,c,rz)in L:
        o=cube('q',s,0);mod(o,'BEVEL',width=.012,segments=1);j=random.random()*3
        lo=max(range(3),key=lambda i:s[i]);me=o.data;u=me.uv_layers.active
        for p in me.polygons:
            ax=[i for i in range(3) if i!=lo];n=p.normal;t=max(ax,key=lambda i:abs(n[i]));w=[i for i in ax if i!=t][0]
            for l in p.loop_indices:v=me.vertices[me.loops[l].vertex_index].co;u.data[l].uv=(v[w]*1.1+j,v[lo]*.8+j*1.7)
        o.rotation_euler=rz;o.location=c;os_.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_:o.select_set(True)
    C.view_layer.objects.active=os_[0];bpy.ops.object.join();o=C.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.name=o.data.name=name;return o
L=[];B=.84;z=(0,0,0)
for i in range(5):
    x=(i-2)*.168;L+=[((.158,.86,.03),(x,0,.755),z),((.158,.03,.72),(x,.42,.39),z),((.158,.03,.72),(x,-.42,.39),z),((.03,.158,.72),(.42,x,.39),z),((.03,.158,.72),(-.42,x,.39),z)]
for s in(-1,1):
    L+=[((.12,.93,.04),(s*.40,0,.785),z),((.70,.12,.04),(0,s*.405,.785),z)]
    for q in(.08,.70):L+=[((.93,.04,.12),(0,s*.45,q),z),((.04,.93,.12),(s*.45,0,q),z)]
    for t in(-1,1):L+=[((.13,.045,.76),(s*.40,t*.462,.39),z),((.045,.13,.76),(s*.462,t*.40,.39),z)]
L+=[((.11,.92,.03),(0,0,.782),(0,0,math.pi/4))]
boards('crate',L)
for i in range(2):boards(f'shard{i}',[((.14,.62-.2*i,.035),(0,0,0),z)])
# 鉄板で覆った石
o=cube('plate',(.95,.95,.74),0);mod(o,'BEVEL',width=.05,segments=3);o.location.z=.37;X=[o]
for s in(-1,1):
    for g in((( .10,.99,.79),(s*.36,0,.395)),((.99,.10,.79),(0,s*.36,.395))):q=cube('q',g[0],0);mod(q,'BEVEL',width=.02,segments=2);q.location=g[1];X.append(q)
for x in(-.36,-.12,.12,.36):
    for y in(-.36,-.12,.12,.36):
        if abs(x)>.3 or abs(y)>.3:bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.034,location=(x,y,.79));X.append(C.object)
bpy.ops.object.select_all(action='DESELECT')
for q in X:q.select_set(True)
C.view_layer.objects.active=X[0];bpy.ops.object.join();bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o=C.object;o.name=o.data.name='plate';boxuv(o,.6);act(o);bpy.ops.object.shade_smooth_by_angle(angle=.6)
# 実写モデル
def imp(f,name,tri,keep=None,rot=0,size=None,ax=0,ground=True):
    b=set(D.objects);bpy.ops.import_scene.gltf(filepath=glob.glob(f'{P}{f}/1k/*.gltf')[0]);C.view_layer.update();ms=[o for o in D.objects if o not in b and o.type=='MESH' and not o.name.startswith('Icosphere') and(not keep or keep(o.name))]
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms:m=o.matrix_world.copy();o.parent=None;o.matrix_world=m;o.select_set(True)
    C.view_layer.objects.active=ms[0];bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if len(ms)>1:bpy.ops.object.join()
    o=C.object;t=sum(len(p.vertices)-2 for p in o.data.polygons)
    if tri and t>tri:bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.object.mode_set(mode='OBJECT');mod(o,'DECIMATE',ratio=tri/t,use_collapse_triangulate=True)
    v=[p.co for p in o.data.vertices];lo=Vector([min(c[i] for c in v) for i in range(3)]);hi=Vector([max(c[i] for c in v) for i in range(3)]);s=size/(hi[ax]-lo[ax]);c=(lo+hi)/2;c.z=lo.z;R=Matrix.Rotation(rot,3,'Z')
    for p in o.data.vertices:p.co=R@((p.co-c)*s)
    o.data.update();o.name=o.data.name=name;act(o);bpy.ops.object.shade_smooth_by_angle(angle=.7)
    for q in list(D.objects):
        if q not in b and q!=o:D.objects.remove(q)
    print('##',name,sum(len(p.vertices)-2 for p in o.data.polygons),[round(x*s,2) for x in hi-lo]);return o
imp('m-weapons/cannon_01','cannon',9000,lambda n:'ball' not in n and 'pusher' not in n,0,1.75,1)
imp('m-containers-and-storage/wine_barrel_01','barrel',1500,None,0,.80,0)
imp('m-containers-and-storage/treasure_chest','chest',3500,None,0,.92,0)
imp('m-architecture/large_castle_door','door',5000,None,0,2.0,0)
imp('m-architecture/modular_fort_01','tower',4772,lambda n:'tower_round' in n,0,2.1,0)
imp('m-architecture/modular_fort_01','fwall',2400,lambda n:n.startswith('modular_fort_01_wall_thin_straight_02'),0,2.6*1,1)
bpy.ops.export_scene.gltf(filepath='pub/m/siege.glb',export_format='GLB',export_yup=True,export_animations=False,export_image_format='JPEG')
