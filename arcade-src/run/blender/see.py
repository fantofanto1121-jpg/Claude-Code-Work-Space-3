import sys;sys.path.insert(0,'/home/claude/b')
from pro import *
base(28,.25);world('#bcd0ea','#8a7a66',1);sun((.8,.15,.6),4.5,.02)
f=sys.argv[1];P=[('idle',10),('run',4),('run',11),('air',20),('slide',20),('roll',14),('wallL',8),('flip',24),('knock',14),('fly',10),('board',10),('cheer',50)]
for i,(c,fr) in enumerate(P):
    o0=set(D.objects);a0=set(D.actions);bpy.ops.import_scene.gltf(filepath=f);n=set(D.objects)-o0;arm=[o for o in n if o.type=='ARMATURE'][0]
    e=empty((i*1.25,0,0));
    for o in n:
        if o.parent is None:o.parent=e
    ac=[a for a in set(D.actions)-a0 if a.name.split('.')[0].split('_')[0]==c][0]
    for t in arm.animation_data.nla_tracks:t.mute=True
    arm.animation_data.action=ac;arm.animation_data.action_slot=ac.slots[0];bpy.context.scene.frame_set(fr);bpy.context.view_layer.update()
    # その姿勢で固める
    dg=bpy.context.evaluated_depsgraph_get()
    for o in n:
        if o.type=='MESH' and not o.name.startswith('Ico'):me=D.meshes.new_from_object(o.evaluated_get(dg));q=D.objects.new('q',me);q.matrix_world=o.matrix_world.copy();bpy.context.collection.objects.link(q)
    for o in list(n):D.objects.remove(o,do_unlink=True)
box((7,3,-.05),(40,20,.1),mat('#777c86',.7),0);cam((6.9,-26,3.0),(6.9,0,.95),330 if 0 else 290);shot('/home/claude/b/out/see.png',2000,440,False)
