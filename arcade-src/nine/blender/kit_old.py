# 船、やぐら、木、家。1つの大きな入れ物(bin)に書き出す
import bpy,bmesh,math,random,json,sys,os
import numpy as np
from math import pi,sin,cos,tau,hypot
from mathutils import Vector,Matrix,noise
C=bpy.context;D=bpy.data;bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context;D=bpy.data
MT={}
def m(c,t=0,k=1):
    """c 色, t 種類 0木 1金属 2布 3石 4光 5葉 6かい 7旗"""
    n=f'{c}_{t}';
    if n not in MT:q=D.materials.new(n);MT[n]=q
    return MT[n]
def add(V,F,mt,cols=None,smooth=0):
    me=D.meshes.new('x');me.from_pydata([tuple(v) for v in V],[],F);o=D.objects.new('x',me);C.scene.collection.objects.link(o)
    if isinstance(mt,list):
        for q in mt:me.materials.append(q)
        for p,i in zip(me.polygons,cols):p.material_index=i
    else:me.materials.append(mt)
    for p in me.polygons:p.use_smooth=bool(smooth)
    return o
def act(o):bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o
def mod(o,t,**k):
    q=o.modifiers.new('m',t)
    for a,v in k.items():setattr(q,a,v)
    act(o);bpy.ops.object.modifier_apply(modifier=q.name);return o
def fix(o):act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');return o
def bx(p,s,mt,r=(0,0,0),b=0,tp=1):
    x,y,z=[q/2 for q in s];V=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x*tp,-y*tp,z),(x*tp,-y*tp,z),(x*tp,y*tp,z),(-x*tp,y*tp,z)];o=add(V,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mt)
    if b:mod(o,'BEVEL',width=b,segments=1)
    o.location=p;o.rotation_euler=r;return o
def lathe(P,mt,p=(0,0,0),n=16,r=(0,0,0),sm=1,jag=0):
    V=[];F=[]
    for j,(R,z) in enumerate(P):V+=[(cos(tau*i/n)*R,sin(tau*i/n)*R,z) for i in range(n)]
    for j in range(len(P)-1):F+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    F+=[tuple(range(n))[::-1],tuple(range((len(P)-1)*n,len(P)*n))];o=add(V,F,mt,smooth=sm);o.location=p;o.rotation_euler=r
    if sm:mod(o,'EDGE_SPLIT',split_angle=.7)
    return o
def cy(p,r,h,mt,r2=None,n=12,rot=(0,0,0)):return lathe([(r,-h/2),(r if r2 is None else r2,h/2)],mt,p,n,rot)
def tube(P,R,mt,n=7,cap=1):
    V=[];F=[];P=[Vector(p) for p in P];up=Vector((0,0,1))
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized();a=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized();b=d.cross(a);r=R[i] if isinstance(R,(list,tuple)) else R;V+=[p+a*cos(tau*k/n)*r+b*sin(tau*k/n)*r for k in range(n)]
    for i in range(len(P)-1):F+=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for k in range(n)]
    F+=[tuple(range(n))[::-1],tuple(range((len(P)-1)*n,len(P)*n))];return fix(add(V,F,mt,smooth=1))
def ball(p,s,mt,n=2):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n,radius=1);o=C.object;o.scale=s if isinstance(s,tuple) else (s,)*3;o.location=p;o.data.materials.append(mt);bpy.ops.object.shade_smooth();return o
OUT={}
def done(name,L,ao=True,sc=1,merge=1,dist=.5):
    for o in L:act(o);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in L];C.view_layer.objects.active=L[0];bpy.ops.object.join();o=C.object;o.name=name;me=o.data
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(me);bm.free();n=len(me.polygons);lo=np.zeros(n*3,int);me.loops.foreach_get('vertex_index',lo);co=np.zeros(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);nr=np.zeros(n*9,np.float32);me.corner_normals.foreach_get('vector',nr);nr=nr.reshape(-1,3);mi=np.zeros(n,int);me.polygons.foreach_get('material_index',mi);A=np.ones(n*3)
    if ao:
        s=C.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.world=s.world or D.worlds.new('w');s.world.light_settings.distance=dist;at=me.color_attributes.new('ao','FLOAT_COLOR','CORNER');me.color_attributes.active_color=at
        fl=add([(-20,-20,-.02),(20,-20,-.02),(20,20,-.02),(-20,20,-.02)],[(0,1,2,3)],m('#ffffff',3)) if ao!=2 else None;act(o);bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        if fl:D.objects.remove(fl)
        c=np.zeros(n*12,np.float32);at.data.foreach_get('color',c);A=np.clip(c.reshape(-1,4)[:,0],0,1);A=.30+.70*A**.8
    cs=[];ts=[]
    for q in me.materials:h,t=q.name.split('_');cs.append([int(h[i:i+2],16)/255 for i in(1,3,5)]);ts.append(int(t[0]))
    cs=np.array(cs);ts=np.array(ts);mm=np.repeat(mi,3);col=(cs[mm]**2.2)*A[:,None];col=np.clip(col,0,1)**(1/2.2);X=np.concatenate([np.round(co[lo]*sc,4),np.round(nr,2),np.round(col*255),ts[mm][:,None]],1);u,ix=np.unique(X,axis=0,return_inverse=True);OUT[name]=(u,ix.reshape(-1));print(name,'三角',n,'点',len(u),flush=True)
    for q in list(D.objects):D.objects.remove(q)
def save(p):
    J={};B=b''
    for k,(u,ix) in OUT.items():
        # three.js の向き: x,y,z -> x,z,-y
        P=np.stack([u[:,0],u[:,2],-u[:,1]],1).astype('<f4');N=np.clip(np.stack([u[:,3],u[:,5],-u[:,4]],1)*127,-127,127).astype('i1');N=np.concatenate([N,np.zeros((len(N),1),'i1')],1);K=u[:,6:10].astype('u1');I=ix.astype('<u2') if len(u)<65536 else ix.astype('<u4');J[k]=[len(B),len(u),len(ix)];B+=P.tobytes()+N.tobytes()+K.tobytes()+I.tobytes();B+=b'\0'*(-len(B)%4)
    open(p+'.bin','wb').write(B);json.dump(J,open(p+'.json','w'));print(len(B)//1024,'KB')
