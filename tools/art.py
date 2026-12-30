# 一枚絵とアイコンを Blender(bpy)で描き出す。python3 tools/art.py <wide|tall|icon|card> [試し=1]
import bpy,sys,math,random,bmesh
from mathutils import Vector
from PIL import Image,ImageDraw
shot=sys.argv[1]; draft=len(sys.argv)>2
G='/home/claude/go/igo/img/'
# 盤の天面の絵(1マス=100px、外周の余白80px)
M=80;TS=14*100+M*2
w=Image.open(G+'wood.webp').convert('RGB')
w=Image.merge('RGB',[c.point(lambda v,k=k:int(min(255,v*k))) for c,k in zip(w.split(),(.93,.83,.68))])
top=Image.new('RGB',(TS*2,TS*2));w2=w.resize((TS,TS),Image.LANCZOS)
for x in(0,TS):
    for y in(0,TS): top.paste(w2,(x,y))
d=ImageDraw.Draw(top);p=lambda i:(M+i*100)*2
for i in range(15):
    wd=12 if i in(0,14) else 7
    d.line([p(0),p(i),p(14),p(i)],fill=(28,16,4),width=wd);d.line([p(i),p(0),p(i),p(14)],fill=(28,16,4),width=wd)
for x,y in [(3,3),(11,3),(7,7),(3,11),(11,11)]: d.ellipse([p(x)-18,p(y)-18,p(x)+18,p(y)+18],fill=(28,16,4))
top.resize((TS,TS),Image.LANCZOS).save('/tmp/top.png')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES'
def mat(name,color=(0,0,0),rough=.5,img=None,spec=.5,coat=0,scale=1,mult=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if img:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img)
        uv=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale,scale,1)
        nt.links.new(uv.outputs['UV'],mp.inputs[0]);nt.links.new(mp.outputs[0],t.inputs[0]);nt.links.new(t.outputs[0],b.inputs['Base Color'])
    return m
def plane(sx,sy,z,m,x=0,y=0):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(sx,sy,1);o.data.materials.append(m);return o
H=TS/100  # 盤の一辺(マス単位)
side=mat('side',rough=.32,img=G+'wood.webp',coat=.3)
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-1.1));c=bpy.context.object;c.scale=(H,H,2.2);bpy.ops.object.transform_apply(scale=True)
c.data.materials.append(side);bv=c.modifiers.new('b','BEVEL');bv.width=.09;bv.segments=4
plane(H-.16,H-.16,.004,mat('top',rough=.42,img='/tmp/top.png',coat=.1))
plane(90,90,-2.2,mat('floor',rough=.42,img=G+'floor.webp',scale=4))
black=mat('blk',(.006,.006,.007),.16,coat=.6);white=mat('wht',(.78,.74,.66),.2,coat=.5)
def stone(i,j,m,lift=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=.475,location=(i-7,7-j,.19+lift))
    o=bpy.context.object;o.scale=(1,1,.42);bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
rnd=random.Random(5)
def put(l,m):
    for i,j in l:
        o=stone(i,j,m);o.location.x+=rnd.uniform(-.025,.025);o.location.y+=rnd.uniform(-.025,.025)
five=[(5,9),(6,8),(7,7),(8,6),(9,5)]
if shot=='icon':
    put(five[:4],black);stone(9,5,black,lift=.42);put([(6,7),(8,7),(7,6)],white)
else:
    put(five[:4],black);stone(9,5,black,lift=.7);put([(6,7),(8,7),(7,6),(9,8),(7,9)],white);put([(8,8),(5,7)],black)
    put([(2,3),(12,10),(3,12)],black);put([(3,3),(12,11),(12,3)],white)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.09,.085,.08,1);bg.inputs[1].default_value=.6
def area(loc,e,size,color,tgt=(0,0,0)):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=size;l.color=color;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-10,6,11),2300,5,(1,.86,.66));area((11,9,6),900,3,(.82,.88,1));area((5,-9,9),420,9,(1,.95,.88))
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
def look(pos,tgt,lens,sx=0,sy=0,f=None,focus=(0,0,.2)):
    co.location=pos;co.rotation_euler=(Vector(tgt)-Vector(pos)).to_track_quat('-Z','Y').to_euler();cam.lens=lens;cam.shift_x=sx;cam.shift_y=sy
    if f: cam.dof.use_dof=True;cam.dof.focus_distance=(Vector(focus)-Vector(pos)).length;cam.dof.aperture_fstop=f
res={'wide':(1920,1080),'tall':(972,1728),'icon':(1024,1024),'card':(1920,1080)}[shot]
if shot=='wide': look((-3,-19,15),(0,0,0),52,sx=-.17,f=.45)
if shot=='tall': look((-3,-23,27),(0,0,0),62,sy=-.14,f=.5)
if shot=='card': look((-2,-13,11.5),(0,0,0),58,sx=.13,f=.4)
if shot=='icon': look((-.5,-8.6,13),(0,-.02,0),108)
r=sc.render;r.resolution_x,r.resolution_y=res;r.resolution_percentage=35 if draft else 100
sc.cycles.samples=24 if draft else 80;sc.cycles.use_denoising=True
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35
r.filepath=f'/tmp/{shot}.png';bpy.ops.render.render(write_still=True)
