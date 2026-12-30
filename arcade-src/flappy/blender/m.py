src=open('/home/claude/breakout/b/m.py').read();exec(src.split('H=.78')[0]);exec('def imp('+src.split('def imp(')[1].split("imp('m-weapons")[0])
import sys
def prism(name,pts,h,cuts,bev=.05):
    n=len(pts);o=new(name,[(x,y,-h/2) for x,y in pts]+[(x,y,h/2) for x,y in pts],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]);mod(o,'BEVEL',width=bev,segments=2,limit_method='ANGLE');mod(o,'TRIANGULATE')
    if cuts:
        act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
        for _ in range(cuts):bpy.ops.mesh.subdivide(number_cuts=1)
        bpy.ops.object.mode_set(mode='OBJECT')
    return o
def join(L,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    C.view_layer.objects.active=L[0];bpy.ops.object.join();o=C.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.name=o.data.name=name;return o
def rb(name,s,loc,n,amp,r=.05,seed=0):
    o=cube(name,s,n);h=Vector(s)/2
    for v in o.data.vertices:
        i=Vector([max(-h[k]+r,min(h[k]-r,v.co[k])) for k in range(3)]);d=v.co-i
        if d.length>1e-6:v.co=i+d.normalized()*r
    rough(o,amp,seed=seed);o.location=loc;act(o);bpy.ops.object.transform_apply(location=True);return o
# 柱: x=横 z=上 y=奥。1段の高さは1
for q in range(2):
    L=[rb('q',(1.38,1.38,.96),(0,0,.5),9,.022,.05,q*4)]
    if q==0:
        for s in(-1,1):L+=[rb('q',(1.02,.10,.62),(0,s*.69,.5),6,.008,.02,3),rb('q',(.10,1.02,.62),(s*.69,0,.5),6,.008,.02,5)]
    o=join(L,f'seg{q}');boxuv(o,.42);smooth(o)
o=join([rb('q',(1.62,1.62,.26),(0,0,.13),9,.02,.05,1),rb('q',(1.90,1.90,.30),(0,0,.41),10,.024,.06,2),rb('q',(1.50,1.50,.14),(0,0,.62),8,.012,.04,3)],'cap');boxuv(o,.42);smooth(o)   # 口の側の飾り。z=.69 が端
# 遠くの遺跡: 半円アーチの壁
B=[];R1,R2=2.6,3.55
for i in range(11):
    a=math.pi*(i+.5)/11;o=rb('q',(.92,1.5,.80),(0,0,0),4,.03,.06,i);o.rotation_euler=(0,-(a-math.pi/2)*-1*-1,0);o.location=(math.cos(a)*(R1+.47),0,5.2+math.sin(a)*(R1+.47));B.append(o)
for s in(-1,1):
    for j in range(8):w=rnd=1.45+.1*math.sin(j*7+s);B.append(rb('q',(w,1.4,.62),(s*(R1+.72),0,.33+j*.65),4,.03,.06,j+s*20))
for j in range(5):
    y=6.1+j*.65
    for i in range(-6,7):
        x=i*.98+(j%2)*.49
        if math.hypot(x,y-5.2)>R2+.42 and abs(x)<4.4+.6*math.sin(j*3) and(j<3 or (i*7+j*3)%4):B.append(rb('q',(.94,1.35,.61),(x,0,y),3,.03,.05,i+j*9))
for i in range(-4,5):
    if i%3!=1:B.append(rb('q',(.94,1.35,.61),(i*.98,0,9.35),3,.03,.05,i+77))
o=join(B,'arch');mod(o,'DECIMATE',ratio=.34);boxuv(o,.42);act(o);bpy.ops.object.shade_smooth_by_angle(angle=.7)
for i in range(3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.5);o=C.object;o.name=o.data.name=f'chunk{i}'
    for v in o.data.vertices:
        c=v.co.copy();v.co=Vector((c.x*(1,.8,1.2)[i],c.y*(.7,1,.75)[i],c.z*(.6,.7,.5)[i]))*(1+noise.noise(c*2.3+Vector((i*5,0,0)))*.75)
    mod(o,'DECIMATE',ratio=.35);boxuv(o,.6)
# 金属の部品
def mt(n,c,r,m):
    x=D.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];v=[(int(c[i:i+2],16)/255)**2.2 for i in(1,3,5)];b.inputs['Base Color'].default_value=(*v,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;return x
ST=mt('Steel','#b9bfc6',.32,1);PT=mt('Paint','#c23a20',.34,.35);DK=mt('Dark','#24262b',.55,.6);BR=mt('Brass','#d09a3e',.28,1);LE=mt('Leather','#5b3a24',.75,0);WO=mt('Wood','#6d4a2e',.8,0)
def cy(p,r,h,m,rot=(0,0,0),r2=None,v=24,b=.0):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,location=p,rotation=rot);o=C.object;o.data.materials.append(m)
    if b:mod(o,'BEVEL',width=b,segments=2,limit_method='ANGLE')
    act(o);bpy.ops.object.shade_smooth_by_angle(angle=.7);return o
def sp(p,r,m,s=(1,1,1)):bpy.ops.mesh.primitive_uv_sphere_add(segments=22,ring_count=12,radius=r,location=p);o=C.object;o.scale=s;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def bx(p,s,m,b=.01,rot=(0,0,0)):o=cube('q',s,0);mod(o,'BEVEL',width=b,segments=2);o.location=p;o.rotation_euler=rot;o.data.materials.append(m);return o
def tor(p,R,r,m,rot=(0,0,0)):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=rot,major_segments=28,minor_segments=8);o=C.object;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
# ジェットパック。z=上、背中側へ -y。大きさは人の寸法
L=[bx((0,-.02,0),(.20,.09,.40),DK,.02),bx((0,-.075,.05),(.10,.05,.22),ST,.015)]
for s in(-1,1):
    x=s*.135;L+=[cy((x,-.07,.02),.088,.36,PT,b=.006),sp((x,-.07,.20),.088,PT,(1,1,.85)),tor((x,-.07,.17),.089,.011,ST),tor((x,-.07,-.13),.089,.011,ST),cy((x,-.07,.0),.090,.05,BR,b=.004),cy((x,-.07,-.20),.050,.10,DK),cy((x,-.07,-.28),.085,.13,ST,None or(0,0,0),.050),tor((x,-.07,-.342),.085,.010,BR),cy((x,-.07,.29),.018,.05,BR),bx((s*.20,.09,.10),(.03,.24,.035),LE,.008)]
    L+=[cy((s*.05,-.11,-.11),.012,.22,BR,(0,s*.5,0),v=10)]
join(L,'pack')
# 振り子の斧。原点が支点、下へ 5
L=[cy((0,0,-2.1),.055,4.2,WO,v=12),cy((0,0,-4.35),.10,.7,DK,v=16,b=.01),tor((0,0,-.05),.12,.04,DK,(math.pi/2,0,0))]
for i in range(6):L.append(tor((0,0,-.6-i*.62),.062,.014,DK))
pts=[(.10,-.20),(.45,-.42),(.86,-.72)]+[(1.12*math.cos(a)-.05,1.0*math.sin(a)) for a in[-.72+.16*i for i in range(10)]]+[(.86,.72),(.45,.42),(.10,.20)]
for s in(-1,1):
    vs=[(s*x,y_,-4.4+z) for y_ in(-.045,.045) for x,z in pts];n=len(pts);f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    for k in(0,1):
        for i in range(3,13):x,y_,z=vs[k*n+i];vs[k*n+i]=(x,y_*.12,z)
    o=new('q',vs,f);act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent();bpy.ops.object.mode_set(mode='OBJECT');o.data.materials.append(ST);L.append(o)
join(L,'axe')
L=[cy((0,0,0),.028,1.5,WO,(0,math.pi/2,0),v=10),cy((-.86,0,0),.085,.30,ST,(0,-math.pi/2,0),.0,v=4)]+[bx((.62,0,0),(.30,.012,.22),mt('Feather','#a8302a',.8,0),.004,(a,0,0)) for a in(0,math.pi/2)];join(L,'arrow')
# 実写モデル
for f,n,t,s,a,kp in(('m-nature-3/namaqualand_cliff_01','cliff',5200,8,0,None),('m-nature-5/rock_face_01','face',3600,5,0,None),('m-nature-5/rock_moss_set_01','rockA',900,2,0,'rock04'),('m-nature-5/rock_moss_set_01','rockB',900,2.4,0,'rock03'),('nature/fern_02','fern',0,1.2,0,'fern_02_b'),('m-nature-5/shrub_02','shrub',4200,1.6,0,'shrub_02_c'),('m-decor-and-art/lion_head','lion',3000,.8,0,None),('m-decor-and-art/gothic_statue','statue',5000,2.6,0,None)):imp(f,n,t,(lambda k:lambda x:k in x)(kp) if kp else None,0,s,a)
RL=('brass_vase_02','brass_vase_04','horse_head','bull_head','bronze_whale_statue','carved_wooden_elephant','marble_bust_01','lion_head')
import subprocess
for i,n in enumerate(RL):
    subprocess.run(['git','-C',P+'m-decor-and-art','checkout','-q','HEAD','--',n+'/1k'],check=True);o=imp('m-decor-and-art/'+n,f'relic{i}',2200,None,0,1,0);z=max(max(abs(v.co.x),abs(v.co.y),v.co.z*.5) for v in o.data.vertices)
    top=max(v.co.z for v in o.data.vertices)
    for v in o.data.vertices:v.co=Vector((v.co.x,v.co.y,v.co.z-top/2))*(.5/z)
    for s in o.material_slots:
        for q in s.material.node_tree.nodes:
            if q.type=='TEX_IMAGE' and q.image and q.image.size[0]>256:q.image.scale(256,256)
bpy.ops.export_scene.gltf(filepath='pub/m/ruin.glb',export_format='GLB',export_yup=True,export_animations=False,export_image_format='JPEG')
