f=open('/home/claude/flappy/b/m.py').read();exec(f.split('# 柱:')[0]);exec('def cy('+f.split('def cy(')[1].split('# ジェットパック')[0])
import subprocess,math
exec('def mt('+f.split('def mt(')[1].split('ST=mt(')[0])
def ck(p):subprocess.run(['git','-C',P+p.split('/')[0],'checkout','-q','HEAD','--',p.split('/')[1]+'/1k'],check=True)
def tx(o,n=256):
    for s in o.material_slots:
        for q in s.material.node_tree.nodes:
            if q.type=='TEX_IMAGE' and q.image and q.image.size[0]>n:q.image.scale(n,n)
K='m-food-and-kitchen/'
def big(f,name,tri,size,ax=0,kp=None,t=256,fitxy=False):
    ck(f);o=imp(f,name,tri,kp,0,size,ax);tx(o,t)
    if fitxy:
        m=max(max(abs(v.co.x),abs(v.co.y)) for v in o.data.vertices)
        for v in o.data.vertices:v.co*=size/2/m
    return o
# 食べ物(直径がだいたい0.8)
for i,(n,tri) in enumerate((('food_lychee_01',900),('food_kiwi_01',500),('food_lime_01',500),('food_apple_01',900),('lemon',600),('food_pomegranate_01',900),('food_avocado_01',600))):big(K+n,f'food{i}',tri,.80,0,None,256,True)
big(K+'strawberry_chocolate_cake','cake',5000,1.0,0,None,512,True);big(K+'croissant','croissant',1500,1.5,0,None,512,True);big(K+'carrot_cake','carrot',3500,2.2,0,None,512,True)
# 障害物(1マス)
big(K+'brass_pot_01','pot',2600,.96,0,None,512,True);big(K+'ceramic_pot','cpot',2600,.98,0,None,512,True);big(K+'pot_enamel_01','epot',2600,1.0,0,None,512,True);big(K+'yellow_onion','onion',1200,.92,0,None,256,True);big(K+'jug_01','jug',2400,1.0,0,None,512,True)
ck(K+'wine_bottles_01');ck(K+'brass_goblets');ck(K+'russian_food_cans_01')

big(K+'wine_bottles_01','bottle',900,.62,0,lambda n:'burgundy' in n,512,True);big(K+'brass_goblets','goblet',1100,.84,0,lambda n:'goblet_01' in n,512,True);big(K+'russian_food_cans_01','can',900,.90,0,lambda n:'can_cond' in n,512,True);big(K+'russian_food_cans_01','salt',400,.80,0,lambda n:'salt_box' in n,512,True)
big(K+'food_ginger_01','ginger',900,.95,0,None,256,True);big(K+'carved_wooden_plate','plate',1600,1.9,0,None,512,True);big(K+'wooden_cutting_board','board',900,3.4,0,None,512,True);big(K+'bananas','banana',1600,1.7,0,None,512,True)
big('m-nature-5/street_rat','rat',2600,1.5,0,None,512,True);big('m-weapons/fish_knife','knife',900,1.9,0,None,512,True)
kn=D.objects['knife'].data
for v in kn.vertices:v.co*=3/14.1
for n in('bottle','rat','knife','salt','board'):print(n,[round(x,2) for x in D.objects[n].dimensions])
def mt2(n,c,r,m,**k):
    x=mt(n,c,r,m);b=x.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return x
RD=mt('Chili','#c3180f',.16,0);GN=mt('Stem','#3f7a2a',.5,0);SV=mt('Silver','#dfe3e8',.16,1);WX=mt('Wax','#f1e6cd',.45,0);BR=mt('Brass','#d09a3e',.26,1);IC=mt('Ice','#d6f0fb',.05,0);DK=mt('Dark','#1d1a18',.8,0)
c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=6;c.use_fill_caps=True;s=c.splines.new('POLY');N=22;s.points.add(N-1)
for i in range(N):
    t=i/(N-1);s.points[i].co=(-.42+t*.80,.20*math.sin(t*2.6)-.12,.17+.10*t*t,1);s.points[i].radius=.155*(math.sin(min(1,t*1.15+.02)*math.pi*.5)**.8)*(1 if t<.86 else 1-(t-.86)*2.2)
o=D.objects.new('c',c);C.scene.collection.objects.link(o);act(o);bpy.ops.object.convert(target='MESH');o=C.object;o.data.materials.clear();o.data.materials.append(RD);bpy.ops.object.shade_smooth();join([o,cy((.41,-.02,.29),.085,.06,GN,(0,1.2,.2)),cy((.50,-.03,.36),.03,.18,GN,(0,.7,.2),v=10)],'chili')
o=cube('ice',(.66,.66,.62),6)
for v in o.data.vertices:
    h=Vector((.33,.33,.31));i=Vector([max(-h[k]+.1,min(h[k]-.1,v.co[k])) for k in range(3)]);d=v.co-i
    if d.length>1e-6:v.co=i+d.normalized()*.1
rough(o,.02,3,1);o.location.z=.33;act(o);bpy.ops.object.transform_apply(location=True);o.data.materials.append(IC);bpy.ops.object.shade_smooth()
# 銀のふた(ドーム)と皿、ろうそく
bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=20,radius=.92,location=(0,0,.10));o=C.object
bm_=[v for v in o.data.vertices]
for v in o.data.vertices:v.co.z=max(0,v.co.z)*.86
o.data.materials.append(SV);bpy.ops.object.shade_smooth();join([o,tor((0,0,.12),.93,.045,SV),cy((0,0,.92),.05,.10,SV),sp((0,0,1.02),.10,SV),tor((0,0,.30),.905,.014,BR)],'dome')
L=[cy((0,0,.03),1.12,.04,SV,b=.015,v=48),tor((0,0,.06),1.12,.045,SV),tor((0,0,.06),.86,.012,BR)];join(L,'tray')
join([cy((0,0,.05),.34,.10,BR,b=.02,v=28),cy((0,0,.24),.07,.34,BR),sp((0,0,.26),.12,BR),cy((0,0,.44),.17,.08,BR,b=.015),cy((0,0,.86),.115,.80,WX,b=.02),cy((0,0,1.29),.012,.09,DK,v=8)],'candle')
for i in range(3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.5);o=C.object;o.name=o.data.name=f'chunk{i}'
    for v in o.data.vertices:
        c_=v.co.copy();v.co=Vector((c_.x,c_.y*.8,c_.z*.35))*(1+noise.noise(c_*2.3+Vector((i*5,0,0)))*.9)
bpy.ops.export_scene.gltf(filepath='pub/m/table.glb',export_format='GLB',export_yup=True,export_animations=False,export_image_format='JPEG')
