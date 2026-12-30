# Quaternius の宇宙船(CC0)と Poly Haven の岩(CC0)。機首を-Z、最大の辺を1にそろえる
import bpy,glob,os,subprocess
from mathutils import Vector,Matrix
from math import pi
bpy.ops.wm.read_factory_settings(use_empty=True);D=bpy.data
def join(new,name,rot,tri=None):
    ms=[o for o in new if o.type=='MESH' and not o.name.startswith('Icosphere')];bpy.ops.object.select_all(action='DESELECT')
    for o in ms:m=o.matrix_world.copy();o.parent=None;o.matrix_world=m;o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0];bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if len(ms)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active
    if o.data.shape_keys:o.shape_key_clear()
    if tri:
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.object.mode_set(mode='OBJECT');t=sum(len(p.vertices)-2 for p in o.data.polygons);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,tri/t);d.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d');bpy.ops.object.shade_smooth()
    v=[p.co for p in o.data.vertices];lo=Vector([min(c[i] for c in v) for i in range(3)]);hi=Vector([max(c[i] for c in v) for i in range(3)]);s=1/max(hi.x-lo.x,hi.y-lo.y);c=(lo+hi)/2;R=Matrix.Rotation(rot,3,'Z')
    for p in o.data.vertices:p.co=R@((p.co-c)*s)
    o.data.update();o.name=name;o.data.name=name
    for q in list(D.objects):
        if q.type!='MESH':D.objects.remove(q)
    print(name,sum(len(p.vertices)-2 for p in o.data.polygons),[round(x*s,2) for x in hi-lo])
for f in sorted(glob.glob('/home/claude/dl/q/quaternius-showcase/public/glb/spaceships_pack/*.glb')):
    b=set(D.objects);bpy.ops.import_scene.gltf(filepath=f);bpy.context.view_layer.update();join([o for o in D.objects if o not in b],'s_'+os.path.basename(f)[:-4].lower(),pi)
P='/home/claude/dl/ph/m-nature-3'
for i in(1,2,4,6):
    n=f'moon_rock_0{i}';subprocess.run(['git','-C',P,'checkout','-q','HEAD','--',f'{n}/1k'],check=True);b=set(D.objects);bpy.ops.import_scene.gltf(filepath=f'{P}/{n}/1k/{n}_1k.gltf');bpy.context.view_layer.update();join([o for o in D.objects if o not in b],f'r_{i}',0,520)
bpy.ops.export_scene.gltf(filepath='/home/claude/shooter/pub/m/ships.glb',export_format='GLB',export_yup=True,export_animations=False)
