import bpy,glob,math,os
from mathutils import Vector,Matrix
D='/home/claude/dl/'
def reset():
  bpy.ops.wm.read_factory_settings(use_empty=True)
  s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.render.film_transparent=True;s.cycles.use_denoising=True;s.view_settings.view_transform='AgX'
  try:s.view_settings.look='AgX - Medium High Contrast'
  except Exception as e:print(e)
  s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.cycles.max_bounces=5;return s
def world(s,f,strength=1,rot=0):
  w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;bg=n.get('Background') or n.new('ShaderNodeBackground')
  o=n.get('World Output') or n.new('ShaderNodeOutputWorld');l.new(bg.outputs[0],o.inputs[0])
  e=n.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(f);m=n.new('ShaderNodeMapping');t=n.new('ShaderNodeTexCoord');l.new(t.outputs['Generated'],m.inputs[0]);l.new(m.outputs[0],e.inputs[0]);m.inputs['Rotation'].default_value[2]=math.radians(rot);l.new(e.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=strength
def load(name,keep=None,drop=None):
  f=glob.glob(D+f'ph-*/{name}/1k/*.gltf')[0];b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);new=[o for o in bpy.data.objects if o not in b];ms=[o for o in new if o.type=='MESH']
  rm=[o for o in ms if (keep and not any(k in o.name for k in keep)) or (drop and any(k in o.name for k in drop))]
  ms=[o for o in ms if o not in rm]
  for o in rm:bpy.data.objects.remove(o)
  bpy.context.view_layer.update()
  p=bpy.data.objects.new(name,None);bpy.context.scene.collection.objects.link(p)
  for o in ms:
    m=o.matrix_world.copy();o.parent=None;o.matrix_world=m
  c=bounds(ms);ctr=(c[0]+c[1])/2
  for o in ms:o.matrix_world=Matrix.Translation(-ctr)@o.matrix_world;o.parent=p
  for o in new:
    try:
      if o.type!='MESH':bpy.data.objects.remove(o)
    except ReferenceError:pass
  p['d']=(c[1]-c[0]).length;return p,ms
def bounds(ms):
  bpy.context.view_layer.update();v=[o.matrix_world@Vector(c) for o in ms for c in o.bound_box];return Vector([min(x[i] for x in v) for i in range(3)]),Vector([max(x[i] for x in v) for i in range(3)])
def cam(s,size,el=0,dist=20):
  c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=size;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);e=math.radians(el);o.location=(0,-dist*math.cos(e),dist*math.sin(e));o.rotation_euler=(math.pi/2-e,0,0);s.camera=o;return o
