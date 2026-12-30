# 作業員: 頂点を減らし、4人の絵を1枚にまとめ、骨の動きを数値の表に焼く
import bpy,json,struct,numpy as np,os
from mathutils import Matrix
from PIL import Image
D=bpy.data;C=bpy.context;N=['Construction_Male_05','Construction_Male_07','Construction_Female_01','Construction_Male_03']
CL=[('mine',20,0,.93),('push',10,0,2.7),('walk',20,0,1.37),('idle',10,0,4.63),('cheer',15,0,3.0)]
AT=Image.new('RGB',(2048,1024));blob=b'';meta=dict(men=[],clips={});os.makedirs('/tmp/tx',exist_ok=True)
for ai,n in enumerate(N):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'pub/m/{n}.glb');sc=C.scene;sc.render.fps=30
    arm=[o for o in D.objects if o.type=='ARMATURE'][0];ms=[o for o in D.objects if o.type=='MESH' and o.vertex_groups]
    C.view_layer.objects.active=ms[0]
    for o in ms:o.select_set(True)
    if len(ms)>1:bpy.ops.object.join()
    o=ms[0];o=C.view_layer.objects.active;me=o.data
    # 材質ごとの置き場所: 体は左512、頭と帽子は右の256
    print(n,[(m.name) for m in me.materials]);slot={};sm=[(512,0,256),(512,256,256),(768,0,256),(768,256,256)];k=0;drop=[]
    for mi,m in enumerate(me.materials):
        ks=m.name.lower()
        if 'opac' in ks:drop.append(mi);continue
        im=[q.image for q in m.node_tree.nodes if q.type=='TEX_IMAGE' and q.image and 'normal' not in q.image.name.lower()]
        if 'body' in ks:x,y,s=0,0,512
        else:x,y,s=sm[k];k+=1
        slot[mi]=(x,y,s)
        if im:
            p=f'/tmp/tx/{ai}_{mi}.png';w,h=im[0].size;px=np.array(im[0].pixels[:]).reshape(h,w,4)[::-1,:,:3];
            Image.fromarray((np.clip(px,0,1)*255).astype('uint8')).resize((s,s),1).save(p);AT.paste(Image.open(p),((ai%2)*1024+x,(ai//2)*512+y))
    import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.delete(b,geom=[f for f in b.faces if f.material_index in drop],context='FACES');uv=b.loops.layers.uv.active
    for f in b.faces:
        x,y,s=slot[f.material_index]
        for l in f.loops:
            u,v=l[uv].uv;u-=np.floor(u) if u<0 or u>1 else 0;v-=np.floor(v) if v<0 or v>1 else 0;l[uv].uv=(((ai%2)*1024+x+min(max(u,.004),.996)*s)/2048,1-((ai//2)*512+y+(1-min(max(v,.004),.996))*s)/1024)
        f.material_index=0
    b.to_mesh(me);b.free()
    md=o.modifiers.new('d','DECIMATE');md.ratio=2300/len(me.polygons);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o;bpy.ops.object.modifier_move_to_index(modifier='d',index=0);bpy.ops.object.modifier_apply(modifier='d');me=o.data;me.calc_loop_triangles()
    bones=[g.name for g in o.vertex_groups];Tm=arm.matrix_world;G=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1))) # z上 → y上
    V={};P=[];Nn=[];U=[];J=[];We=[];I=[];uvl=me.uv_layers.active.data;mw=o.matrix_world;nm=mw.to_3x3().normalized()
    for t in me.loop_triangles:
        for li in t.loops:
            l=me.loops[li];key=(l.vertex_index,round(uvl[li].uv[0],5),round(uvl[li].uv[1],5))
            if key not in V:
                V[key]=len(P);v=me.vertices[l.vertex_index];P.append((G@(mw@v.co).to_4d())[:3]);Nn.append((G.to_3x3()@(nm@v.normal))[:]);U.append(uvl[li].uv[:]);g=sorted(((q.weight,q.group) for q in v.groups if bones[q.group] in arm.pose.bones),reverse=True)[:4];g+=[(0,0)]*(4-len(g));s=sum(q[0] for q in g) or 1;J.append([q[1] for q in g]);We.append([q[0]/s for q in g])
            I.append(V[key])
    # 骨の表
    ad=arm.animation_data
    for tr in ad.nla_tracks:tr.mute=True
    F=[];off={}
    for cn,fps,a0,a1 in CL:
        a=[x for x in D.actions if x.name.split('.')[0].split('_')[0]==cn][0];ad.action=a
        if a.slots:ad.action_slot=a.slots[0]
        c=int(round((a1-a0)*fps));off[cn]=(len(F),c,fps);f0=a.frame_range[0]
        for i in range(c):
            sc.frame_set(int(f0+i/fps*30),subframe=(i/fps*30)%1);row=[]
            for bn in bones:
                pb=arm.pose.bones.get(bn);M=G@Tm@(pb.matrix@pb.bone.matrix_local.inverted() if pb else Matrix.Identity(4))@Tm.inverted()@G.inverted();row+=[*M[0],*M[1],*M[2]]
            F.append(row)
    F=np.array(F,'<f2');P=np.array(P,'<f4');print('  頂点',len(P),'三角',len(I)//3,'骨',len(bones),'こま',F.shape,'背',P[:,1].min().round(2),P[:,1].max().round(2))
    hand=[i for i,x in enumerate(bones) if x.endswith('R Hand')][0]
    hb=arm.data.bones[bones[hand]];H=(G@Tm@hb.matrix_local);e=dict(bones=len(bones),hand=hand,rest=[x for r in H for x in r],n=len(P),ni=len(I),frames=len(F),at=len(blob));blob+=P.tobytes()+np.array(Nn,'<f4').tobytes()+np.array(U,'<f4').tobytes()+np.array(We,'<f4').tobytes()+np.array(J,'<u2').tobytes()+np.array(I,'<u2').tobytes();blob+=b'\0'*(-len(blob)%4);e['fa']=len(blob);blob+=F.tobytes();blob+=b'\0'*(-len(blob)%4);meta['men'].append(e);meta['clips']=off
open('pub/m/men.bin','wb').write(blob);json.dump(meta,open('pub/m/men.json','w'));AT.save('pub/t/men.webp',quality=86);AT.resize((1200,600)).save('/home/claude/shots/k.png');print(len(blob)//1024,'KB',meta['clips'])
