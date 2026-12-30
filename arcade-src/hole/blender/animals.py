# 動物(Microsoft Rocketbox, MIT)と騎馬像(Poly Haven, CC0)を減らして1枚の絵にまとめる
import bpy,glob,json,numpy as np
from PIL import Image
D=bpy.data;C=bpy.context;Q='/home/claude/dl/q/rb/Assets/Animals/';AT=Image.new('RGB',(1024,1024));blob=b'';J={}
IT=[('goat','Goat_White_01',850,.85,.5,3),('sheep','Sheep_White_01',850,.85,.5,3),('dog','Dog_Beagle_01',700,.5,.42,2),('horse','Horse_Brown_Saddle_01',1300,1.75,.95,9)]
for k,(n,f,tri,h,r,p) in enumerate(IT+[('statue',None,1500,2.3,.9,10)]):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if f:bpy.ops.import_scene.fbx(filepath=f'{Q}{f}/Export/{f}.fbx',use_anim=False)
    else:bpy.ops.import_scene.gltf(filepath=glob.glob('/home/claude/dl/ph/m-decor-and-art/horse_statue_01/1k/*.gltf')[0])
    ms=[o for o in D.objects if o.type=='MESH'];print(n,[(o.name,len(o.data.polygons),[m.name for m in o.data.materials]) for o in ms]);ms.sort(key=lambda o:-len(o.data.polygons));o=ms[0];C.view_layer.objects.active=o;o.select_set(True)
    for m in list(o.modifiers):
        if m.type=='ARMATURE':bpy.ops.object.modifier_apply(modifier=m.name)
    if o.data.shape_keys:o.shape_key_clear()
    me=o.data;md=o.modifiers.new('d','DECIMATE');md.ratio=min(1,tri/sum(len(q.vertices)-2 for q in me.polygons));bpy.ops.object.modifier_apply(modifier='d');me=o.data;me.calc_loop_triangles();W=o.matrix_world;V=np.array([(W@v.co)[:] for v in me.vertices]);Nn=np.array([(W.to_3x3().normalized()@v.normal)[:] for v in me.vertices])
    V=np.stack([V[:,0],V[:,2],-V[:,1]],1);Nn=np.stack([Nn[:,0],Nn[:,2],-Nn[:,1]],1);lo,hi=V.min(0),V.max(0);print('  寸法',(hi-lo).round(2));s=h/(hi-lo)[1];V=(V-np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]))*s
    if f:tx=[t for t in glob.glob(f'{Q}{f}/Textures/*') if 'color' in t.lower() and 'opac' not in t.lower()][0]
    else:tx=[t for t in glob.glob('/home/claude/dl/ph/m-decor-and-art/horse_statue_01/1k/**/*diff*',recursive=True) if 'base' not in t][0]
    x,y,z=[(0,0,512),(512,0,512),(0,512,256),(512,512,512),(0,768,256)][k];AT.paste(Image.open(tx).convert('RGB').resize((z,z),1),(x,y));uv=me.uv_layers.active.data;P=[];mi=0
    for t in me.loop_triangles:
        for li,vi in zip(t.loops,t.vertices):
            u,v=uv[li].uv;u%=1.0;v%=1.0;P.append((*V[vi],*Nn[vi],(x+min(max(u,.004),.996)*z)/1024,1-(y+(1-min(max(v,.004),.996))*z)/1024))
    K=np.array(P,'<f4').round(4);u,ix=np.unique(K,axis=0,return_inverse=True);ix=ix.reshape(-1);v=len(u)
    b=u[:,:3].astype('<f4').tobytes()+np.concatenate([np.clip(u[:,3:6]*127,-127,127),np.zeros((v,1))],1).astype('i1').tobytes()+u[:,6:8].astype('<f4').tobytes()+np.full((v,4),255,'u1').tobytes()+ix.astype('<u2').tobytes();b+=b'\0'*(-len(b)%4)
    J[n]=dict(r=r,h=h,p=p,g=[dict(c='skin',v=v,i=len(ix),at=len(blob))],tri=len(ix)//3);blob+=b
AT.save('pub/t/ani.webp',quality=84);open('pub/m/ani.bin','wb').write(blob);json.dump(J,open('pub/m/ani.json','w'));print(len(blob)//1024,'KB',{k:v['tri'] for k,v in J.items()})
