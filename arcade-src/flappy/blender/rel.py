import bpy,glob,math
from mathutils import Vector
P='/home/claude/dl/ph/m-decor-and-art/'
for i,n in enumerate(('brass_vase_02','brass_vase_04','horse_head','bull_head','bronze_whale_statue','carved_wooden_elephant','marble_bust_01','lion_head')):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=glob.glob(f'{P}{n}/1k/*.gltf')[0]);bpy.context.view_layer.update()
    ms=[o for o in S.objects if o.type=='MESH' and 'Ico' not in o.name];V=[o.matrix_world@Vector(c) for o in ms for c in o.bound_box];lo=Vector([min(v[k] for v in V) for k in range(3)]);hi=Vector([max(v[k] for v in V) for k in range(3)]);c=(lo+hi)/2;R=max(hi-lo)
    for o in S.objects:
        if 'Ico' in o.name:o.hide_render=True
    S.render.engine='CYCLES';S.cycles.samples=40;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=200;S.view_settings.view_transform='AgX';S.view_settings.exposure=.9
    S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[0].default_value=(1,.9,.75,1);S.world.node_tree.nodes['Background'].inputs[1].default_value=1.1
    for r,e in(((.9,0,.6),5),((1.2,0,-1.0),2.5)):l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));l.data.energy=e;l.data.angle=.3;l.rotation_euler=r;S.collection.objects.link(l)
    k=bpy.data.objects.new('c',bpy.data.cameras.new('c'));k.data.type='ORTHO';k.data.ortho_scale=R*1.12;d=Vector((.45,-1,.22)).normalized();k.location=c+d*R*4;k.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();k.data.clip_end=R*20;k.data.clip_start=R*.01;S.collection.objects.link(k);S.camera=k
    S.render.filepath=f'/home/claude/flappy/art/r{i}.png';bpy.ops.render.render(write_still=True)
from PIL import Image
for i in range(8):Image.open(f'/home/claude/flappy/art/r{i}.png').save(f'/home/claude/flappy/pub/ch/r{i}.webp',quality=88)
