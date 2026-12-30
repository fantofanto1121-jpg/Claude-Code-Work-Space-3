# 街(Quaternius Downtown City MegaKit, CC0): 通りから見える面だけ残して軽くする
import bpy,sys,os,math
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
D=bpy.data;K='/home/claude/dl/q/tilakverse-assets/quaternius/downtown-city-megakit/Exports/glTF (Godot)/'
bpy.ops.wm.read_factory_settings(use_empty=True)
def imp(n):
    o0=set(D.objects);bpy.ops.import_scene.gltf(filepath=K+n+'.gltf');L=[o for o in set(D.objects)-o0 if o.type=='MESH' and not o.name.startswith('Ico')];bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.name=n;o.data.name=n;return o
def bb(o):v=[x.co for x in o.data.vertices];return Vector([min(c[i] for c in v) for i in range(3)]),Vector([max(c[i] for c in v) for i in range(3)])
import bmesh
def cull(o,front):
    """front: 通り側の向き(Blender座標)。通りの高さの目線からの光線で見えない面を消す"""
    a,b=bb(o);me=o.data;bv=BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices for p in me.polygons]);c=(a+b)/2;eyes=[]
    side=Vector((-front.y,front.x,0));edge=max(abs((b-a).dot(front)),0)/2;w=abs((b-a).dot(side))/2
    fc=Vector((c.x,c.y,0))+front*edge
    for d in(5.5,10,15):
        for s in(-46,-24,-12,-4,4,12,24,46):
            for h in(1.8,5,12):eyes.append(fc+front*d+side*s+Vector((0,0,h)))
    keep=[]
    for p in me.polygons:
        q=p.center+p.normal*.01;ok=False
        for e in eyes:
            d=e-q
            if p.normal.dot(d)<=0:continue
            L=d.length;h=bv.ray_cast(q+d/L*.02,d/L,L)
            if h[0] is None or me.materials[me.polygons[h[2]].material_index].name.startswith('MI_Glass'):ok=True;break
        keep.append(ok)
    bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[f for f,k in zip(bm.faces,keep) if not k],context='FACES');bm.to_mesh(me);bm.free();print(o.name,len(keep),'->',sum(keep),[round(x,1) for x in a],[round(x,1) for x in b])
P=[]
for n in('Building_Large_2','Building_Medium_2_001','Building_Small_1'):
    o=imp(n);a,b=bb(o);print(n,'bbox',a[:],b[:])
    cull(o,Vector((0,-1,0)))   # glTFの+Z(正面)はBlenderの-Y
    P.append(o)
for n in('Prop_Planter_Single','Prop_Bollard','Prop_ManholeCover','Prop_ACUnit','Sidewalk_Straight_3m'):
    P.append(imp(n))
for m in D.materials:
    m.use_nodes=True;b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None);print(m.name,[(n.image.name,n.image.size[0]) for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image],b and tuple(round(x,2) for x in b.inputs['Base Color'].default_value),b and b.inputs['Emission Strength'].default_value)
for i in D.images:
    if i.size[0]:z=1024 if 'RedBrick_BaseColor' in i.name or 'Trim_BaseColor' in i.name else 512 if 'BaseColor' in i.name or 'Normal' in i.name or 'interior' in i.name else 256;i.scale(min(z,i.size[0]),min(z,i.size[1]))
bpy.ops.object.select_all(action='DESELECT')
for o in P:o.select_set(True)
out=sys.argv[1];bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_animations=False,export_image_format='JPEG',export_jpeg_quality=80,export_yup=True,export_tangents=False);print('SIZE',os.path.getsize(out)//1024)
