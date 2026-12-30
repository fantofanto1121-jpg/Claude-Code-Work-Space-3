# 人物(Microsoft Rocketbox, MIT)に、Universal Animation Library(CC0)の動きを移植して GLB にする
import bpy,sys,glob,os,math
from mathutils import Matrix,Vector,Quaternion
D=bpy.data;Q='/home/claude/dl/q/';name,out=sys.argv[1:3];MODE=sys.argv[3] if len(sys.argv)>3 else 'both'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.fps=30
def imp_ual(p):
    a0=set(D.actions);o0=set(D.objects);bpy.ops.import_scene.gltf(filepath=p);n=set(D.objects)-o0;return [o for o in n if o.type=='ARMATURE'][0],{a.name.split('.')[0].replace('_Armature',''):a for a in set(D.actions)-a0},n
U=Q+'tilakverse-assets/quaternius/universal-animation-library'
S1,A1,n1=imp_ual(U+'/Unreal-Godot/UAL1.glb');S2,A2,n2=imp_ual(U+'-2/Unreal-Godot/UAL2.glb')
o0=set(D.objects);f=glob.glob(f'{Q}rb/Assets/Avatars/*/{name}/Export/{name}.fbx')[0];bpy.ops.import_scene.fbx(filepath=f,use_anim=False,automatic_bone_orientation=False);new=set(D.objects)-o0
T=[o for o in new if o.type=='ARMATURE'][0];bpy.context.view_layer.update()
print('T scale',T.matrix_world.to_scale(),[(o.name,len(o.data.polygons)) for o in new if o.type=='MESH']);B=T.data.bones;P=[b.name for b in B][:80];print(P)
MAP={'Pelvis':'pelvis','Spine':'spine_01','Spine1':'spine_02','Spine2':'spine_03','Neck':'neck_01','Head':'Head'}
for s,t in(('L','l'),('R','r')):MAP.update({f'{s} Clavicle':f'clavicle_{t}',f'{s} UpperArm':f'upperarm_{t}',f'{s} Forearm':f'lowerarm_{t}',f'{s} Hand':f'hand_{t}',f'{s} Thigh':f'thigh_{t}',f'{s} Calf':f'calf_{t}',f'{s} Foot':f'foot_{t}',f'{s} Toe0':f'ball_{t}'})
for s,t in(('L','l'),('R','r')):
    for i,fn in enumerate(('thumb','index','middle','ring','pinky')):
        for k,sf in enumerate(('','1','2')):MAP[f'{s} Finger{i}{sf}']=f'{fn}_0{k+1}_{t}'
MAP={next((b for b in P if b.split('Bip01 ')[-1]==k),None):v for k,v in MAP.items()};MAP.pop(None,None);print(len(MAP),'mapped')
order=[b.name for b in B if b.name in MAP]
CH={'upperarm':'lowerarm','lowerarm':'hand','hand':'middle_01','thigh':'calf','calf':'foot','clavicle':'upperarm'}
Tw=T.matrix_world.copy();Tr=Tw.to_3x3().normalized()
def rest(o,b):return(o.matrix_world.to_3x3().normalized()@o.data.bones[b].matrix_local.to_3x3()).normalized()
def pos(o,b):return o.matrix_world@o.data.bones[b].head_local
inv={v:k for k,v in MAP.items()}
def setup(S):
    al={}
    for t in order:
        s=MAP[t];stem=s.rsplit('_',1);q=Quaternion()
        k=stem[0] if len(stem)>1 and stem[1] in'lr' else None
        if k in CH:
            c=CH[k]+'_'+stem[1]
            if c in inv and c in S.data.bones:
                a=(pos(T,inv[c])-pos(T,t)).normalized();b=(pos(S,c)-pos(S,s)).normalized();q=a.rotation_difference(b)
        al[t]=q.to_matrix()
    # 手足の先は親の向きを引き継ぐ
    for t in order:
        s=MAP[t]
        if any(x in s for x in('thumb','index','middle','ring','pinky')):al[t]=al[next(k for k,v in MAP.items() if v=='hand_'+s[-1])]
    return al
leg=lambda o,h,f:(pos(o,h)-pos(o,f)).length
CL={'idle':(1,'Idle_Loop'),'run':(1,'Sprint_Loop'),'jump':(1,'Jump_Start'),'air':(1,'Jump_Loop'),'land':(1,'Jump_Land'),'roll':(1,'Roll'),'slide':(0,'Slide_Loop'),'wallL':(0,'WallRun_L_Loop'),'wallR':(0,'WallRun_R_Loop'),'flip':(1,'BackFlip'),'knock':(0,'Hit_Knockback'),'death':(1,'Death01'),'cheer':(1,'Celebration'),'fly':(0,'LiftAir_Idle_Loop'),'board':(1,'Crouch_Idle_Loop'),'swim':(1,'Swim_Fwd_Loop'),'ninja':(0,'NinjaJump_Start'),'dodgeL':(1,'Dodge_Left'),'dodgeR':(1,'Dodge_Right'),'talk':(1,'Idle_Talking_Loop'),'dance':(1,'Dance_Loop')}
T.animation_data_create()
for pb in T.pose.bones:pb.rotation_mode='QUATERNION'
def find(k,n):
    for d,S in(((A1,S1),(A2,S2)) if k else((A2,S2),(A1,S1))):
        if n in d:return d[n],S
    return None,None
bake=[]
for cn,(k,an) in (CL.items() if MODE!='mesh' else []):
    a,S=find(k,an)
    if not a:print('missing',an);continue
    S.animation_data_create() if not S.animation_data else None
    for t in S.animation_data.nla_tracks:t.mute=True
    S.animation_data.action=a
    if hasattr(S.animation_data,'action_slot') and a.slots:S.animation_data.action_slot=a.slots[0]
    al=setup(S);r=leg(T,inv['thigh_l'],inv['foot_l'])/leg(S,'thigh_l','foot_l');f0,f1=map(int,a.frame_range);act=D.actions.new(cn);T.animation_data.action=act;n=0
    TR={t:rest(T,t) for t in order};SR={t:rest(S,MAP[t]) for t in order};sw=S.matrix_world;sr=sw.to_3x3().normalized();h0=pos(S,'pelvis');th=pos(T,inv['pelvis'])
    st=1 if f1-f0<60 else 2
    for fr in range(f0,f1+1,st):
        sc.frame_set(fr);W={}
        for t in order:
            sp=(sr@S.pose.bones[MAP[t]].matrix.to_3x3().normalized());dl=sp@SR[t].inverted();W[t]=(dl@al[t]@TR[t]).normalized()
        for t in order:
            if n==0 and t==order[0]:last={}
            pb=T.pose.bones[t];b=pb.bone;pa=b.parent
            while pa and pa.name not in W:pa=pa.parent
            # 親からの相対回転を、静止姿勢からの差に直す
            if pa:
                rl=(TR[pa.name].inverted()@TR[t]);q=(rl.inverted()@W[pa.name].inverted()@W[t]).to_quaternion()
            else:q=(TR[t].inverted()@W[t]).to_quaternion()
            if MAP[t][:5] in('thumb','index','middl','ring_','pinky') and n%12 and fr+st<=f1:continue
            if n and q.dot(last[t])<0:q.negate()
            if n==0 and t==order[0]:last={}
            last[t]=q.copy();pb.rotation_quaternion=q;pb.keyframe_insert('rotation_quaternion',frame=n+1)
            if MAP[t]=='pelvis':
                d=(sw@S.pose.bones['pelvis'].matrix.translation-h0)*r;d.x=d.y=0 if cn not in('knock','death') else 0
                if cn in('slide','roll','wallL','wallR','flip','knock','death','swim','fly'):s2=sw@S.pose.bones['pelvis'].matrix.translation;d=Vector((0,(s2.y-h0.y)*r if cn in('wallL','wallR') else 0,(s2.z-h0.z)*r))
                v=(Tw.inverted().to_3x3()@d);pb.location=b.matrix_local.to_3x3().inverted()@v;pb.keyframe_insert('location',frame=n+1)
        n+=st
    act.use_fake_user=True;bake.append(act);print(cn,an,n)
    for pb in T.pose.bones:pb.rotation_quaternion=(1,0,0,0);pb.location=(0,0,0)
T.animation_data.action=None
for a in bake:
    t=T.animation_data.nla_tracks.new();t.name=a.name;st=t.strips.new(a.name,1,a);st.name=a.name
for o in list(n1|n2):D.objects.remove(o,do_unlink=True)
for a in list(D.actions):
    if a not in bake:D.actions.remove(a)
# テクスチャを縮めて材質を整理
for m in {s.material for o in new if o.type=='MESH' for s in o.material_slots if s.material}:
    m.use_nodes=True;nt=m.node_tree;
    TD=os.path.dirname(os.path.dirname(f))+'/Textures/';key=m.name.split('.')[0];L=lambda k:(lambda p:D.images.load(p[0]) if p else None)([p for p in glob.glob(TD+'*') if os.path.basename(p).lower().startswith((key+'_'+k).lower())]);col=L('color');nm=L('normal');print(m.name,col and tuple(col.size),nm and tuple(nm.size))
    nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');b=nt.nodes.new('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=.68;b.inputs['Metallic'].default_value=0;nt.links.new(b.outputs[0],o.inputs[0])
    if col:
        z=512 if 'head' in key or 'opac' in key else 1024;col.scale(z,z)
        t=nt.nodes.new('ShaderNodeTexImage');t.image=col;nt.links.new(t.outputs[0],b.inputs['Base Color'])
        if 'opacity' in m.name.lower():nt.links.new(t.outputs[1],b.inputs['Alpha']);m.blend_method='CLIP'
    if nm:
        nm.scale(512,512);nm.colorspace_settings.name='Non-Color';t=nt.nodes.new('ShaderNodeTexImage');t.image=nm;q=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(t.outputs[0],q.inputs['Color']);nt.links.new(q.outputs[0],b.inputs['Normal'])
if MODE=='anim':
    for o in [o for o in new if o.type=='MESH']:new.discard(o);D.objects.remove(o,do_unlink=True)
bpy.ops.object.select_all(action='DESELECT')
for o in new:
    if o.name in D.objects:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_nla_strips=True,export_force_sampling=False,export_optimize_animation_size=True,export_image_format='JPEG',export_jpeg_quality=82,export_yup=True,export_skins=True,export_def_bones=False,export_morph=False)
print('SIZE',os.path.getsize(out)//1024,'KB')
