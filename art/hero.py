import sys;sys.path.insert(0,'/home/claude/game/art')
from lib import *
import bmesh
s=reset();s.render.film_transparent=False;world(s,D+'raw/env2.hdr',.85,float(sys.argv[2]) if len(sys.argv)>2 else 200)
mode=sys.argv[1]
b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=D+'glb/tea.glb');N={o.name.split('.')[0]:o for o in bpy.data.objects if o not in b and o.type=='MESH'}
for o in N.values():
  m=o.matrix_world.copy();o.parent=None;o.matrix_world=m
bpy.context.view_layer.update()
cup=N['cup_small_01'];sau=N['saucer_circular_04'];pot=N['teapot_01'];lid=N['teapot_01_lid'];cup.location.z+=.009
for o in(pot,lid):
  o.hide_render=True
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
inv=cup.matrix_world.inverted()
def ray(o,d):
  a=inv@Vector(o);v=(inv.to_3x3()@Vector(d)).normalized();h,l,n,i=cup.ray_cast(a,v);return cup.matrix_world@l if h else None
bb=bounds([cup]);H=bb[1].z-bb[0].z;c=(bb[0]+bb[1])/2;z=bb[0].z+H*.6;cx,cy=c.x,c.y
for i in range(5):
  a=ray((cx,cy,z),(1,0,0));e=ray((cx,cy,z),(-1,0,0));cx=(a.x+e.x)/2;a=ray((cx,cy,z),(0,1,0));e=ray((cx,cy,z),(0,-1,0));cy=(a.y+e.y)/2
rz=bb[1].z-.0012;p=ray((cx,cy,rz),(.7,-.7,0));R=(Vector((p.x,p.y))-Vector((cx,cy))).length;print('@@R',R,H,cx,cy)
# 表面張力で盛り上がった紅茶
bm=bmesh.new();n=128;rs=[i/40 for i in range(41)];rows=[]
for r in rs:
  h=(.0135 if mode=='icon' else .0062)*(1-r**3.4);rows.append([bm.verts.new((cx+math.cos(k/n*6.28319)*R*r*1.004,cy+math.sin(k/n*6.28319)*R*r*1.004,rz+h)) for k in range(n)] if r else [bm.verts.new((cx,cy,rz+h))])
for k in range(n):bm.faces.new((rows[0][0],rows[1][k],rows[1][(k+1)%n]))
for i in range(1,40):
  for k in range(n):bm.faces.new((rows[i][k],rows[i+1][k],rows[i+1][(k+1)%n],rows[i][(k+1)%n]))
me=bpy.data.meshes.new('t');bm.to_mesh(me);t=bpy.data.objects.new('t',me);s.collection.objects.link(t)
for f in me.polygons:f.use_smooth=True
def mat(n,col,rough=.5,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;q=m.node_tree.nodes['Principled BSDF'];q.inputs['Base Color'].default_value=(*col,1);q.inputs['Roughness'].default_value=rough
  for a,b in k.items():q.inputs[a.replace('_',' ')].default_value=b
  return m
me.materials.append(mat('tea',(.30,.055,.008),.02,Coat_Weight=.6))
# 机
if mode=='icon':
  for i in range(2):
    bpy.ops.mesh.primitive_plane_add(size=6);B=bpy.context.object;B.data.materials.append(mat('y',(.035,.27,.27),.7))
    if i:B.rotation_euler=(math.pi/2,0,0);B.location=(0,1.1,0)
    else:B.location=(0,0,-.0003)
bpy.ops.mesh.primitive_plane_add(size=1);T=bpy.context.object;T.scale=(3,1.2,1);T.location=(0,.15,-.0002);T.hide_render=mode=='icon'
m=bpy.data.materials.new('w');m.use_nodes=True;nd=m.node_tree.nodes;l=m.node_tree.links;q=nd['Principled BSDF']
mp=nd.new('ShaderNodeMapping');tc=nd.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],mp.inputs[0]);mp.inputs['Scale'].default_value=(6,2.4,2)
for f,inp,cs in(('diff','Base Color','sRGB'),('rough','Roughness','Non-Color'),('nor_gl','n','Non-Color')):
  im=nd.new('ShaderNodeTexImage');im.image=bpy.data.images.load(D+f'raw/black_walnut_veneer_02_{f}.jpg');im.image.colorspace_settings.name=cs;l.new(mp.outputs[0],im.inputs[0])
  if inp=='n':
    nm=nd.new('ShaderNodeNormalMap');l.new(im.outputs[0],nm.inputs[1]);l.new(nm.outputs[0],q.inputs['Normal'])
  elif inp=='Base Color':
    g=nd.new('ShaderNodeMix');g.data_type='RGBA';g.blend_type='MULTIPLY';g.inputs[0].default_value=1;l.new(im.outputs[0],g.inputs[6]);g.inputs[7].default_value=(.62,.36,.15,1);l.new(g.outputs[2],q.inputs[inp])
  else:l.new(im.outputs[0],q.inputs[inp])
T.data.materials.append(m)
L=bpy.data.lights.new('a','AREA');L.energy=9 if mode!='icon' else 11;L.size=.35;L.color=(1,.93,.82);lo=bpy.data.objects.new('a',L);s.collection.objects.link(lo);lo.location=(-.42,.32,.55);lo.rotation_euler=(Vector((cx,cy,.06))-lo.location).to_track_quat('-Z','Y').to_euler()
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);s.collection.objects.link(co);s.camera=co
def look(p,t,fl,fs):
  co.location=p;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();cd.lens=fl;cd.dof.use_dof=True;cd.dof.aperture_fstop=fs;cd.dof.focus_distance=(Vector(p)-Vector((cx,cy-R,rz))).length
cup.rotation_mode='XYZ'
if mode=='icon':
  s.render.resolution_x=s.render.resolution_y=1024;s.cycles.samples=160;look((cx-.02,cy-.42,rz+.05),(cx,cy,rz-.013),110,16)
elif mode=='tall':
  s.render.resolution_x,s.render.resolution_y=900,1600;s.cycles.samples=110;look((cx-.03,cy-.52,rz+.115),(cx,cy,rz-.036),66,4.5)
else:
  s.render.resolution_x,s.render.resolution_y=1920,1080;s.cycles.samples=100;look((cx-.03,cy-.50,rz+.10),(cx-.085,cy,rz-.012),52,4)
if len(sys.argv)>3:s.render.resolution_percentage=int(sys.argv[3]);s.cycles.samples=24
s.render.filepath=f'/home/claude/game/r/hero_{mode}.png';bpy.ops.render.render(write_still=True)
