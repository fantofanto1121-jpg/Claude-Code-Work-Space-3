# 機体(CC0)を1枚の頂点カラー付きメッシュにまとめ、長さ1・機首を-Zへそろえる
import bpy,bmesh,glob,math
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True);D=bpy.data
N={'a10':'a10','a320':'a320','b744':'b744','concorde':'concorde','f14':'f14','f15':'f15','F16':'f16','f22':'f22','f35':'f35','f4':'f4','f86':'f86','fa18':'fa18','gripen':'gripen','lj45':'lj45','mig15':'mig15','mig29':'mig29','rafale':'rafale','mkvii':'spit','su27':'su27','t38':'t38','typhoon':'typhoon'}
keep=[]
for f in sorted(glob.glob('/home/claude/dl/ph/air/models/*/*.glb')):
    k=f.split('/')[-1][:-4]
    if k not in N:continue
    b=set(D.objects);bpy.ops.import_scene.gltf(filepath=f);new=[o for o in D.objects if o not in b];ms=[o for o in new if o.type=='MESH'];bpy.context.view_layer.update()
    P=[o.matrix_world@v.co for o in ms for v in o.data.vertices];zmin=min(p.z for p in P);zmax=max(p.z for p in P);LG=max(p.y for p in P)-min(p.y for p in P);wheels=[]
    nose=[p.z for p in P if p.y>max(q.y for q in P)-LG*.06];ZG=sum(nose)/len(nose)-LG*.012
    bm=bmesh.new();cl=bm.loops.layers.float_color.new('Color')
    for o in ms:
        bo=bmesh.new();bo.from_mesh(o.data);bo.transform(o.matrix_world)
        if o.matrix_world.determinant()<0:bmesh.ops.reverse_faces(bo,faces=bo.faces)
        # 出しっぱなしの車輪と脚を外す
        seen=set();dead=[];L0=max(v.co.y for v in bo.verts)-min(v.co.y for v in bo.verts)
        for v in bo.verts:
            if v in seen:continue
            st=[v];isl=[]
            seen.add(v)
            while st:
                q=st.pop();isl.append(q)
                for e in q.link_edges:
                    w=e.other_vert(q)
                    if w not in seen:seen.add(w);st.append(w)
            zs=[q.co.z for q in isl];sz=max(max(q.co[i] for q in isl)-min(q.co[i] for q in isl) for i in range(3))
            if len(ms)>0 and max(zs)<ZG and sz<LG*.16:dead+=isl
        bmesh.ops.delete(bo,geom=dead,context='VERTS');wheels.append(len(dead))
        vs={v:bm.verts.new(v.co) for v in bo.verts}
        for fc in bo.faces:
            try:nf=bm.faces.new([vs[v] for v in fc.verts])
            except ValueError:continue
            nf.smooth=True;m=o.data.materials[fc.material_index] if o.data.materials else None
            n=m.node_tree.nodes.get('Principled BSDF') if m else None;c=list(n.inputs['Base Color'].default_value)[:3] if n else [.5]*3
            gl=1 if m and m.name.startswith('#233747') or m and m.name.startswith('#243e40') else 0
            for l in nf.loops:l[cl]=(1,0,1,1) if gl else (*c,1)
        bo.free()
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.002)
    lo=Vector([min(v.co[i] for v in bm.verts) for i in range(3)]);hi=Vector([max(v.co[i] for v in bm.verts) for i in range(3)]);s=1/(hi.y-lo.y);c=(lo+hi)/2
    for v in bm.verts:v.co=(v.co-c)*s
    for e in bm.edges:
        if len(e.link_faces)==2 and e.calc_face_angle(0)>.7:e.smooth=False
    me=D.meshes.new(N[k]);bm.to_mesh(me);me.color_attributes.active_color_index=0;ob=D.objects.new('j_'+N[k],me);keep.append(ob)
    mt=D.materials.get('jet') or D.materials.new('jet');me.materials.append(mt)
    print(N[k],'外した頂点',sum(wheels),len(me.polygons),'幅',round((hi.x-lo.x)*s,2))
    for o in new:D.objects.remove(o)
for o in keep:bpy.context.scene.collection.objects.link(o)
bpy.ops.export_scene.gltf(filepath='/home/claude/shooter/pub/m/jets.glb',export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE')
