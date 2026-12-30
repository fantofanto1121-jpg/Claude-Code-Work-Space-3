import sys;sys.path.insert(0,'/home/claude/whack/b')
f=open('/home/claude/snake/b/m.py').read();exec(f.split('# 食べ物(直径')[0]);import numpy as np
def mt2(n,c,r,m,**k):
    x=mt(n,c,r,m);b=x.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return x
IV=mt('Ivory','#e9dcc0',.35,0);SK=mt2('Skin','#d98a82',.48,0);MO=mt('Mouth','#3a1016',.7,0);EY=mt('Eye','#0a0808',.05,0);WH=mt('White','#ffffff',.2,0);BR=mt('Brass','#e0a53c',.24,1);RD=mt('Scarf','#b3211c',.85,0);OR=mt('Carrot','#e05c14',.42,0);DK=mt('Dark','#1d1a18',.8,0);IR=mt('Iron','#4a4d52',.42,.9);GD=mt('Gold','#ffc23a',.2,1);WO=mt('Mallet','#ffffff',.55,0)
Z=np.load('/tmp/mole.npz')
for n,m,tri in(('fur',SK,2100),('skin',SK,2600),('horn',IV,1300),('mouth',MO,180)):
    o=new(n,[tuple(map(float,v)) for v in Z[n+'_v']],[tuple(map(int,t)) for t in Z[n+'_f']]);o.data.materials.append(m)
    if n=='fur': # 地中の深い所は捨てる
        import bmesh;b=bmesh.new();b.from_mesh(o.data);bmesh.ops.delete(b,geom=[v for v in b.verts if v.co.z<-.85],context='VERTS');b.to_mesh(o.data);b.free()
    k=len(o.data.polygons);mod(o,'DECIMATE',ratio=min(1,tri/k));act(o);bpy.ops.object.shade_smooth();o.data.materials.clear();o.data.materials.append(m);print(n,len(o.data.polygons))
# 目: 開いた目、光、つぶった目
join([sp((s*.205,-.420,.838),.092,EY) for s in(-1,1)],'eye');join([sp((s*.205-.028,-.496,.876),.026,WH) for s in(-1,1)],'glint')
L=[]
for s in(-1,1):
    for a in(-1,1):
        c=cy((s*.205,-.452,.832+a*.026),.016,.13,EY,(0,math.pi/2+a*s*.42,0),v=8);L.append(c)
join(L,'shut')
# 眉のような影のしわ(王と金に使う) は無し。持ち物
join([tor((0,.04,.06),.53,.085,RD,(.34,0,0)),bx((.16,-.60,-.20),(.17,.06,.28),RD,.02,(.1,.2,0))],'scarf')
L=[cy((0,0,.10),.34,.20,GD,b=.02,v=30),tor((0,0,.02),.35,.035,GD),tor((0,0,.19),.35,.02,GD)]
for i in range(8):
    a=i*math.pi/4;L+=[cy((math.cos(a)*.335,math.sin(a)*.335,.30),.085,.24,GD,(math.sin(a)*-.12,math.cos(a)*.12,0),.012,v=8),sp((math.cos(a)*.36,math.sin(a)*.36,.43),.035,RD)]
join(L,'crown')
big(K+'pot_enamel_01','pot',1500,.98,0,None,512,True)
# にんじん: 根と、しだの葉
N=16;V=[];F=[]
for j in range(15):
    t=j/14;r=.17*(1-t)**.62*(1+.05*math.sin(j*2.3))+.004;r*= .86 if j==0 else 1
    for i in range(N):a=i*math.tau/N;V.append((math.cos(a)*r*(1+.03*math.sin(3*a+j)),math.sin(a)*r,.10-t*.95))
for j in range(14):
    for i in range(N):F.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i)[::-1])
F.append(tuple(range(N)));o=new('carrot',V,F);o.data.materials.append(OR);act(o);bpy.ops.object.shade_smooth();bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent();bpy.ops.object.mode_set(mode='OBJECT')
o=big('nature/fern_02','leaf',700,.80,0,lambda n:n.endswith('_d'),512)
for v in o.data.vertices:r=math.hypot(v.co.x,v.co.y);v.co.z=v.co.z*1.3+r*1.05;v.co.x*=.62;v.co.y*=.62;v.co.z+=.08
# たたく道具。頭が原点、柄は +X、打つ向きは -Z
def tool(o,zup,sc,keep,k,h0):
    P_=np.array([v.co for v in o.data.vertices]);ax=2 if zup else 1;q=P_[:,ax];lo,hi=q.min(),q.max();w=lambda a,b:np.ptp(np.delete(P_[(q>=a)&(q<=b)],ax,1),axis=0).max();top=w(hi-(hi-lo)*.2,hi)>w(lo,lo+(hi-lo)*.2)
    if zup:R=P_[:,2];X=(hi-R if top else R-lo);Q=np.stack([X,P_[:,1]*(1 if top else -1)*1,P_[:,0]],1)
    else:X=(hi-q if top else q-lo);Q=np.stack([X,P_[:,0]*(1 if top else -1),P_[:,2]],1)
    Q*=sc;Q[:,0]-=h0;a=Q[:,0]>keep;Q[a,0]=keep+(Q[a,0]-keep)*k;Q[:,1]-=np.median(Q[:,1])
    for v,c in zip(o.data.vertices,Q):v.co=c
    if not zup:Q[:,2]-=0
    act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent();bpy.ops.object.mode_set(mode='OBJECT');o.data.update();print(o.name,Q.min(0).round(2),Q.max(0).round(2))
tool(big('m-weapons/ornate_war_hammer','t3',2600,.71,2,None,512),True,6.6,.8,.52,.34)
tool(big('m-weapons/ornate_medieval_mace','t4',3000,.63,2,None,512),True,5.6,.9,.62,.45)
tool(big(K+'brass_pan_01','t2',2200,.45,1,None,512),False,4.9,9,1,.46)
tool(big(K+'wooden_spoon','t1',1800,.28,1,None,512),False,9.5,9,1,.42)
def mallet(n,m,i):
    a=cy((0,0,.0),.40,.98,m,b=.05,v=36);L=[a,cy((1.35,0,.02),.085,2.3,m,(0,math.pi/2,0),.07,v=16),tor((0,0,.30),.405,.045,i),tor((0,0,-.30),.405,.045,i),cy((2.46,0,.02),.10,.12,i,(0,math.pi/2,0),b=.02,v=16)];o=join(L,n);boxuv(o,.7);return o
mallet('t0',WO,IR);mallet('t5',GD,mt('Red','#8e1420',.3,.2))
# 土の粒、柵の板
for i in range(3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.5);o=C.object;o.name=o.data.name=f'clod{i}'
    for v in o.data.vertices:c_=v.co.copy();v.co=c_*(1+noise.noise(c_*2.6+Vector((i*5,0,0)))*.8)
    mod(o,'DECIMATE',ratio=.3);boxuv(o,.8);act(o);bpy.ops.object.shade_smooth()
o=new('picket',[(-.19,-.035,0),(.19,-.035,0),(.19,-.035,1.45),(0,-.035,1.72),(-.19,-.035,1.45),(-.19,.035,0),(.19,.035,0),(.19,.035,1.45),(0,.035,1.72),(-.19,.035,1.45)],[(0,1,2,3,4),(9,8,7,6,5),(0,5,6,1),(1,6,7,2),(2,7,8,3),(3,8,9,4),(4,9,5,0)]);mod(o,'BEVEL',width=.018,segments=1);boxuv(o,.55)
# まわりの物
big('m-containers-and-storage/planter_box_01','planter',1800,3.0,0,None,512);big('m-containers-and-storage/wooden_bucket_01','bucket',2000,1.25,0,None,512);big('m-containers-and-storage/wicker_basket_01','basket',1500,2.0,0,None,512);big('m-containers-and-storage/compost_bag_02','bag',2200,1.7,0,None,512);big('m-decor-and-art/garden_gnome','gnome',2200,1.62,2,None,512);big('m-decor-and-art/planter_pot_clay','clay',900,1.1,0,None,256);big('m-nature-5/potted_plant_02','plant',4500,2.0,0,lambda n:'dirt' not in n,512);big(K+'sweet_potato','potato',500,.42,0,None,256);big(K+'yellow_onion','onion',700,.62,0,None,256)
G='m-nature-2/'
for i,(q,h) in enumerate((('tall_a',.95),('tall_b',.85),('small_a',.5),('tall_c',.7))):big(G+'grass_medium_01',f'grass{i}',(0,0,330,0)[i],h,2,lambda n,q=q:q in n,512)
big('nature/fern_02','flower0',900,.62,2,lambda n:n.endswith('_a'),512);big(G+'flower_empodium','flower1',0,1.0,2,lambda n:'empodium_c' in n,512)
for o in list(D.objects):
    if o.type!='MESH':D.objects.remove(o)
bpy.ops.export_scene.gltf(filepath='pub/m/garden.glb',export_format='GLB',export_yup=True,export_animations=False,export_image_format='AUTO')
