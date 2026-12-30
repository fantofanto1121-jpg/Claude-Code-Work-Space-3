# 夜行列車の窓辺と卓を、縦用と横用に描く。窓の外は透明にしておく
import bpy,math,sys
from mathutils import Vector
D=bpy.data;C=bpy.context;PH='/home/claude/dl/ph/wood/american_walnut_veneer/1k/';import glob
def scene(out,W,wz,TL,RX,RY,el=50,cur=1.15,smp=40,lamps=1):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=C.scene;sc.render.engine='CYCLES';sc.cycles.samples=smp;sc.cycles.use_denoising=True;sc.render.film_transparent=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.color_mode='RGBA'
    def mat(n,c,r,m=0,**k):
        x=D.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
        for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
        return x
    def wood(n,s,rot,br):
        x=mat(n,(1,1,1),.32,0,Coat_Weight=.55,Coat_Roughness=.12);nt=x.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(s,s,s);mp.inputs['Rotation'].default_value=rot;nt.links.new(tc.outputs['Object'],mp.inputs[0])
        t=nt.nodes.new('ShaderNodeTexImage');t.image=D.images.load(glob.glob(PH+'*diff_1k*')[0]);t.projection='BOX';t.projection_blend=.2;nt.links.new(mp.outputs[0],t.inputs[0]);h=nt.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=br;h.inputs['Saturation'].default_value=1.25;nt.links.new(t.outputs[0],h.inputs['Color']);nt.links.new(h.outputs[0],b.inputs['Base Color']);return x
    WD=wood('w',.16,(0,0,0),.95);WV=wood('v',.16,(0,math.pi/2,0),.72);WT=wood('t',.13,(0,0,0),.62);BR=mat('br',(.80,.52,.20),.22,1);VE=mat('ve',(.16,.012,.022),.75,0,Sheen_Weight=.7,Sheen_Roughness=.35)
    LE=mat('le',(.012,.062,.045),.46,0,Specular_IOR_Level=.25);nt=LE.node_tree;b=nt.nodes['Principled BSDF'];v=nt.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=26;v.feature='SMOOTH_F1';n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.1;n.inputs['Detail'].default_value=6;bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.10;bp.inputs['Distance'].default_value=.02;tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Object'],v.inputs['Vector']);nt.links.new(tc.outputs['Object'],n.inputs['Vector']);nt.links.new(v.outputs['Distance'],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal']);cr=nt.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.009,.050,.037,1);cr.color_ramp.elements[1].color=(.019,.092,.064,1);nt.links.new(n.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],b.inputs['Base Color'])
    SH=mat('sh',(1,.78,.5),.8);SH.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.62,.28,1);SH.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.3
    def box(c,d,m,b=.03,s=3):
        bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=C.object;o.scale=d;bpy.ops.object.transform_apply(location=False,scale=True);
        if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=s
        o.data.materials.append(m);bpy.ops.object.shade_smooth_by_angle(angle=.7);return o
    def cur_(P,r,m,cy=False,res=4):
        c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=cy
        for i,p in enumerate(P):s.points[i].co=(*p,1)
        o=D.objects.new('c',c);C.scene.collection.objects.link(o);c.materials.append(m);return o
    def rr(cx,cz,w,h,r,n=10):
        P=[]
        for sx,sz,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
            for i in range(n+1):a=math.radians(a0+i*90/n);P.append((cx+sx*(w/2-r)+math.cos(a)*r,cz+sz*(h/2-r)+math.sin(a)*r))
        return P
    H=W/2+.4;Z0=.55;ww,wh=RX,RY;zc=Z0+wh/2+.15;zt=wz+.6;R=min(.42,wh*.22)
    # 壁(窓の形に穴)
    bpy.ops.mesh.primitive_plane_add();o=C.object;me=o.data;import bmesh;bm=bmesh.new();outer=[(-H,-.6),(H,-.6),(H,zt),(-H,zt)];inn=rr(0,zc,ww,wh,R);ov=[bm.verts.new((x,0,z)) for x,z in outer];iv=[bm.verts.new((x,0,z)) for x,z in inn];E=[bm.edges.new((ov[i],ov[(i+1)%4])) for i in range(4)]+[bm.edges.new((iv[i],iv[(i+1)%len(iv)])) for i in range(len(iv))];bmesh.ops.triangle_fill(bm,edges=E,use_beauty=True);bm.to_mesh(me);bm.free();q=o.modifiers.new('s','SOLIDIFY');q.thickness=.35;q.offset=1;me.materials.append(WV)
    cur_([(x,-.05,z) for x,z in rr(0,zc,ww+.16,wh+.16,R+.08)],.095,WD,True);cur_([(x,-.12,z) for x,z in rr(0,zc,ww+.02,wh+.02,R)],.035,BR,True)
    # 窓の桟
    nb=1 if W<12 else 3
    if nb>1:
        for i in range(1,nb):x=-ww/2+ww*i/nb;box((x,.12,zc),(.16,.14,wh),WD,.03);cur_([(x,.03,zc-wh/2),(x,.03,zc+wh/2)],.022,BR)
    # 象嵌の線
    for s in(-1,1):
        x0=ww/2+.42;x1=H-.15
        if x1-x0>.5:cur_([(s*x,-.005,z) for x,z in rr((x0+x1)/2,zc,x1-x0,wh*.9,.1,4)],.018,BR,True)
    # 垂れ幕
    for s in(-1,1):
        N=90;M=16;V=[];F=[];cw=cur
        for j in range(M+1):
            t=j/M;z=zc+wh/2+.30-t*(wh+.42);k=1-.45*math.sin(min(1,t/.66)*math.pi*.5)**2+(max(0,t-.66)/.34)*.24
            for i in range(N+1):u=i/N;x=s*(ww/2+.30-cw*k*u);y=-.20-.085*math.sin(u*math.tau*6.5+math.sin(t*3)*.6)*(.55+.45*t)-.02*math.sin(u*41+t*9);V.append((x,y,z))
        for j in range(M):
            for i in range(N):a=j*(N+1)+i;F.append((a,a+1,a+N+2,a+N+1))
        me=D.meshes.new('v');me.from_pydata(V,[],F);o=D.objects.new('v',me);C.scene.collection.objects.link(o);me.materials.append(VE);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.02;[setattr(p,'use_smooth',True) for p in me.polygons]
        zt_=zc+wh/2+.30-.62*(wh+.42);cur_([(s*(ww/2+.36),-.33,zt_+.10),(s*(ww/2+.05),-.36,zt_),(s*(ww/2+.30-cw*.56),-.30,zt_+.05)],.04,BR)
    cur_([(-H,-.24,zc+wh/2+.30),(H,-.24,zc+wh/2+.30)],.045,BR)
    # 棚と卓
    box((0,-.30,.40),(2*H,.66,.16),WD,.05);cur_([(-H,-.60,.60),(H,-.60,.60)],.028,BR)
    for i in range(int(2*H/1.6)+1):x=-H+.5+i*1.6;cur_([(x,-.60,.46),(x,-.60,.60)],.02,BR)
    box((0,-TL/2-.55,-.10),(2*H,TL,.2),WT,.03);box((0,-.45,-.2),(2*H,.6,.1),WD,0);m=.16 if W<12 else .30;yb=-.55-.42;yf=-TL-.55+.3;box((0,(yb+yf)/2,.0),(W-m*2,yb-yf,.03),LE,.02);cur_([(x,y,.018) for x,y in rr(0,(yb+yf)/2,W-m*2-.24,yb-yf-.24,.22)],.016,BR,True)
    # 灯り
    def lamp(x,s):
        def lathe(P,m,n=40):
            V=[];F=[]
            for r,z in P:
                for k in range(n):a=k/n*math.tau;V.append((x+r*s*math.cos(a),-.30+r*s*math.sin(a),.48+z*s))
            for i in range(len(P)-1):
                for k in range(n):F.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
            me=D.meshes.new('l');me.from_pydata(V,[],F);o=D.objects.new('l',me);C.scene.collection.objects.link(o);me.materials.append(m);[setattr(p,'use_smooth',True) for p in me.polygons]
        lathe([(0,0),(.27,0),(.28,.05),(.20,.09),(.07,.14),(.05,.30),(.10,.38),(.05,.46),(.035,.80),(.035,1.0)],BR);n=48;P=[(.50,.82),(.24,1.42)];V=[];F=[]
        for r,z in P:
            for k in range(n*2):a=k/(n*2)*math.tau;q=r*(1+(.03 if k%2 else -.03));V.append((x+q*s*math.cos(a),-.30+q*s*math.sin(a),.48+z*s))
        for k in range(n*2):F.append((k,(k+1)%(n*2),n*2+(k+1)%(n*2),n*2+k))
        me=D.meshes.new('l');me.from_pydata(V,[],F);o=D.objects.new('l',me);C.scene.collection.objects.link(o);me.materials.append(SH);o.visible_shadow=False
        for r,z in P:cur_([(x+r*s*math.cos(a),-.30+r*s*math.sin(a),.48+z*s) for a in[k/40*math.tau for k in range(40)]],.016*s,BR,True)
        l=D.lights.new('p','POINT');l.energy=95*s*s;l.color=(1,.60,.28);l.shadow_soft_size=.14;o=D.objects.new('p',l);o.location=(x,-.45,.48+.75*s);C.scene.collection.objects.link(o)
    L=[-1,1] if lamps==2 else [-1]
    for s in L:lamp(s*(W/2-.62 if W<12 else W/2-1.0),1.12 if W<12 else 1.0)
    def area(p,t,e,z,c):
        l=D.lights.new('a','AREA');l.energy=e;l.size=z;l.color=c;o=D.objects.new('a',l);o.visible_glossy=False;o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();C.scene.collection.objects.link(o)
    area((0,-TL*.45,9),(0,-TL*.45,0),W*TL*3.4,W*.8,(1,.80,.58));area((0,2.2,zc+1.6),(0,-3,0),W*14,W*.6,(.42,.60,1));area((-W*.5,-3,5),(0,0,zc),W*10,3,(1,.72,.45))
    w=D.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.09,.10,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
    e=math.radians(el);px,py=out[1];cam=D.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=W*max(1,py/px);o=D.objects.new('c',cam);C.scene.collection.objects.link(o);sc.camera=o;d=Vector((0,math.cos(e),-math.sin(e)));up=Vector((0,math.sin(e),math.cos(e)));hv=W*py/px
    # 画面の上端が壁の wz の高さに来るように置く
    top=Vector((0,0,wz));ce=top-up*(hv/2);o.location=ce-d*30;o.rotation_euler=d.to_track_quat('-Z','Y').to_euler();sc.render.resolution_x=px;sc.render.resolution_y=py;sc.render.filepath=out[0];bpy.ops.render.render(write_still=True)
    # 窓の位置を画面の割合で返す
    f=lambda x,z:(.5+x/W,((top-Vector((0,0,z)))@up)/hv);print('WIN',out[0],f(-ww/2,zc+wh/2),f(ww/2,zc-wh/2),'卓',((top-Vector((0,yb,0)))@up)/W,'W',W)
k=sys.argv[1] if len(sys.argv)>1 else 'pl';q=float(sys.argv[2]) if len(sys.argv)>2 else 1
if 'p' in k:scene(('/home/claude/cards/art/bg-p.png',(int(1080*q),int(2340*q))),10,5.6,26,6.9,4.3)
if 'l' in k:scene(('/home/claude/cards/art/bg-l.png',(int(2400*q),int(1500*q))),22,3.25,22,16.6,2.15,cur=1.7,lamps=2)
