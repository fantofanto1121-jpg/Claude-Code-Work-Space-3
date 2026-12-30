# Poly Haven(CC0)の実写スキャンを、数を抑えて1つのglbにまとめる
import bpy,sys,os,subprocess,glob
from mathutils import Vector
D=bpy.data;P='/home/claude/dl/ph/'
SET={'food':[('food_apple_01','m-food-and-kitchen',150,.8),('food_lime_01','m-food-and-kitchen',130,.62),('lemon','m-food-and-kitchen',130,.7),('food_pomegranate_01','m-food-and-kitchen',260,.95),('food_lychee_01','m-food-and-kitchen',150,.55),('street_rat','m-nature-5',900,2.3)],
'props':[('namaqualand_boulder_02','m-nature-3',900,11),('namaqualand_boulder_03','m-nature-3',700,8),('namaqualand_boulder_05','m-nature-3',700,7),('namaqualand_boulder_06','m-nature-3',700,9),('namaqualand_cliff_01','m-nature-3',2600,20),('horse_statue_01','m-decor-and-art',3800,9),('marble_bust_01','m-decor-and-art',3200,8),('concrete_cat_statue','m-decor-and-art',2600,6),('brass_vase_03','m-decor-and-art',900,3.4),('quiver_tree_02','m-nature-5',5200,13),('shrub_03','m-nature-5',1400,2.6),('tree_stump_01','m-nature-5',900,5)]}
which=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
for n,r,tri,size in SET[which]:
    subprocess.run(['git','-C',P+r,'checkout','-q','HEAD','--',f'{n}/1k'],check=True)
    b=set(D.objects);bpy.ops.import_scene.gltf(filepath=f'{P}{r}/{n}/1k/{n}_1k.gltf');new=[o for o in D.objects if o not in b];ms=[o for o in new if o.type=='MESH' and not any(k in o.name.lower() for k in('lod1','lod2','lod3'))]
    # いくつも並ぶ素材は最初の1つだけ使う
    if n in('shrub_03','namaqualand_boulder_02','quiver_tree_02') and len(ms)>1:ms=sorted(ms,key=lambda o:-len(o.data.polygons))[:1]
    for o in new:
        if o not in ms and o.type=='MESH':D.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms:
        m=o.matrix_world.copy();o.parent=None;o.matrix_world=m;o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0];bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if len(ms)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active
    if o.data.shape_keys:o.shape_key_clear()
    if n not in('shrub_03',):bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.object.mode_set(mode='OBJECT')
    t=sum(len(p.vertices)-2 for p in o.data.polygons)
    if t>tri:
        md=o.modifiers.new('d','DECIMATE');md.ratio=tri/t;md.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    v=[p.co for p in o.data.vertices];lo=Vector([min(c[i] for c in v) for i in range(3)]);hi=Vector([max(c[i] for c in v) for i in range(3)]);s=size/max(hi-lo);c=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z if which=='props' or n=='street_rat' else (lo.z+hi.z)/2))
    for p in o.data.vertices:p.co=(p.co-c)*s
    o.name=n;o.data.name=n;bpy.ops.object.shade_smooth()
    for q in list(D.objects):
        if q.type!='MESH':D.objects.remove(q)
    print(n,t,'->',len(o.data.polygons),[round(x,2) for x in (hi-lo)*s],[m.name for m in o.data.materials])
bpy.ops.export_scene.gltf(filepath=f'/home/claude/io/pub/m/{which}.glb',export_format='GLB',export_yup=True,export_animations=False)
