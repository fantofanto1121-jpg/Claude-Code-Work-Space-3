# Blenderで描き起こすための道具箱
import bpy,math,random,sys,os
from mathutils import Vector,Euler,Matrix
D=bpy.data;pi=math.pi
def hexc(h,a=1):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4) for c in v)+(a,)
def reset(samples=40):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=samples;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.transmission_bounces=6;c.transparent_max_bounces=12
    s.render.threads_mode='AUTO';s.view_settings.view_transform='Khronos PBR Neutral'
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';M.clear();return s
M={}
def mat(col,rough=.45,sss=0,coat=0,metal=0,bump=0,scale=8,emit=0,trans=0,ior=1.45,col2=None,sheen=0,noise=4,wood=False,alpha=1):
    k=(col,rough,sss,coat,metal,bump,scale,emit,trans,col2,sheen,noise,wood,alpha)
    if k in M:return M[k]
    m=D.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    def I(a,v):
        if a in b.inputs:b.inputs[a].default_value=v
    I('Base Color',hexc(col));I('Roughness',rough);I('Metallic',metal);I('Coat Weight',coat);I('Coat Roughness',.12);I('IOR',ior);I('Transmission Weight',trans);I('Alpha',alpha)
    if sss:I('Subsurface Weight',sss);I('Subsurface Radius',(.5,.25,.18));I('Subsurface Scale',.25)
    if sheen:I('Sheen Weight',sheen);I('Sheen Roughness',.4)
    if emit:I('Emission Color',hexc(col));I('Emission Strength',emit)
    tc=None
    if col2 or bump or wood:
        tc=n.new('ShaderNodeTexCoord')
    if wood:
        mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,9,9);l.new(tc.outputs['Object'],mp.inputs[0]);nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=noise;nz.inputs['Detail'].default_value=6;nz.inputs['Distortion'].default_value=.6;l.new(mp.outputs[0],nz.inputs['Vector'])
        r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.68;r.color_ramp.elements[0].color=hexc(col);r.color_ramp.elements[1].color=hexc(col2 or col);l.new(nz.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
        bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.12;l.new(nz.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    else:
        if col2:
            nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=noise;nz.inputs['Detail'].default_value=5;l.new(tc.outputs['Object'],nz.inputs['Vector']);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.38;r.color_ramp.elements[1].position=.62;r.color_ramp.elements[0].color=hexc(col);r.color_ramp.elements[1].color=hexc(col2);l.new(nz.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
        if bump:
            nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=5;l.new(tc.outputs['Object'],nz.inputs['Vector']);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.1;l.new(nz.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    M[k]=m;return m
# ---- 形
def fin(m,smooth=True,parent=None):
    o=bpy.context.object
    if m:o.data.materials.clear();o.data.materials.append(m if not isinstance(m,str) else mat(m))
    if smooth and o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    if parent:o.parent=parent
    return o
def ball(p,s,m=None,rot=(0,0,0),parent=None,seg=48):
    if not hasattr(s,'__len__'):s=(s,)*3
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=p,rotation=rot);bpy.context.object.scale=s;return fin(m,True,parent)
def box(p,s,m=None,b=.08,rot=(0,0,0),parent=None,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if b:x=o.modifiers.new('b','BEVEL');x.width=min(b,min(s)*.49);x.segments=seg
    return fin(m,True,parent)
def cyl(p,r,h,m=None,b=.04,rot=(0,0,0),parent=None,r2=None,v=64):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=p,rotation=rot,vertices=v)
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=p,rotation=rot,vertices=v)
    o=bpy.context.object
    if b:x=o.modifiers.new('b','BEVEL');x.width=b;x.segments=4;x.limit_method='ANGLE'
    return fin(m,True,parent)
def ring(p,R,r,m=None,rot=(0,0,0),parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=rot,major_segments=96,minor_segments=32);return fin(m,True,parent)
def tube(pts,r,m=None,parent=None,cyclic=False,taper=None):
    c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.use_fill_caps=True;s=c.splines.new('NURBS' if len(pts)>2 else 'POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1);s.points[i].radius=taper[i] if taper else 1
    if len(pts)>2:s.use_endpoint_u=True;s.order_u=min(4,len(pts));s.resolution_u=12
    s.use_cyclic_u=cyclic;o=D.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(mat(m) if isinstance(m,str) else m)
    if parent:o.parent=parent
    return o
def lathe(prof,m,p=(0,0,0),parent=None,rot=(0,0,0),n=72):
    v=[];f=[]
    for r,z in prof:
        for i in range(n):a=i/n*2*pi;v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(n):k=(i+1)%n;f.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
    f.append(tuple(range(n))[::-1]);f.append(tuple((len(prof)-1)*n+i for i in range(n)))
    me=D.meshes.new('l');me.from_pydata(v,[],f);o=D.objects.new('l',me);o.location=p;o.rotation_euler=rot;bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    b=o.modifiers.new('b','BEVEL');b.width=.03;b.segments=3;b.limit_method='ANGLE';b.angle_limit=.6;return fin(m,True,parent)
def extrude(poly,h,m,p=(0,0,0),b=.05,rot=(0,0,0),parent=None):
    c=D.curves.new('e','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=h/2;c.bevel_depth=b;c.bevel_resolution=4;s=c.splines.new('POLY');s.points.add(len(poly)-1)
    for i,q in enumerate(poly):s.points[i].co=(*q,0,1)
    s.use_cyclic_u=True;o=D.objects.new('e',c);o.location=p;o.rotation_euler=rot;bpy.context.collection.objects.link(o);c.materials.append(mat(m) if isinstance(m,str) else m)
    if parent:o.parent=parent
    return o
def star(n=5,R=1,r=.5,a0=pi/2):return[((R if i%2==0 else r)*math.cos(a0+i*pi/n),(R if i%2==0 else r)*math.sin(a0+i*pi/n)) for i in range(2*n)]
def fuse(objs,m,vox=.04,smooth=12,parent=None):
    """粘土のように1つにつなぐ"""
    bpy.context.view_layer.update();bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.convert(target='MESH')
    if len(objs)>1:bpy.ops.object.join()
    o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;r.use_smooth_shade=True;s=o.modifiers.new('s','SMOOTH');s.iterations=smooth;s.factor=.6;bpy.ops.object.convert(target='MESH');return fin(m,True,parent)
def fur(o,length=.12,n=9000,child=12,col=None,rad=.9,m=None,comb=(0,0,-.4)):
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.particle_system_add();ps=o.particle_systems[-1];s=ps.settings;s.type='HAIR';s.count=n;s.hair_length=length;s.hair_step=3;s.child_type='INTERPOLATED';s.child_percent=1;s.rendered_child_count=child;s.clump_factor=.25;s.roughness_2=.02;s.roughness_endpoint=.012;s.child_length=1;s.use_advanced_hair=True;s.normal_factor=length*.25;s.object_align_factor=[c*length*.3 for c in comb];s.brownian_factor=length*.05
    s.root_radius=rad;s.tip_radius=.15;s.radius_scale=.008
    if m:o.data.materials.append(m);s.material=len(o.data.materials)
    return ps
def empty(p=(0,0,0),rot=(0,0,0),s=1,parent=None):
    o=D.objects.new('e',None);o.location=p;o.rotation_euler=rot;o.scale=(s,)*3;bpy.context.collection.objects.link(o);o.parent=parent;return o
def kids(o):
    r=[]
    for c in o.children:r+=[c]+kids(c)
    return r
def show(o,v=True):
    for x in[o]+kids(o):x.hide_render=not v
def copy(o,p,rot=None,s=None):
    n=o.copy();bpy.context.collection.objects.link(n);n.location=p
    if rot:n.rotation_euler=rot
    if s:n.scale=(s,)*3 if not hasattr(s,'__len__') else s
    for c in o.children:
        k=copy(c,c.location);k.parent=n;k.matrix_parent_inverse=c.matrix_parent_inverse
    return n
# ---- 光とカメラ
def area(p,to,e,size=3,col='#ffffff'):
    l=D.lights.new('a','AREA');l.energy=e;l.size=size;l.color=hexc(col)[:3];o=D.objects.new('a',l);o.location=p;o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);return o
def sun(rot,e=4,ang=.05,col='#fff1d6'):
    l=D.lights.new('s','SUN');l.energy=e;l.angle=ang;l.color=hexc(col)[:3];o=D.objects.new('s',l);o.rotation_euler=rot;bpy.context.collection.objects.link(o);return o
def world(top='#8ec5f0',bottom='#f3ead8',e=1,seen=None):
    w=D.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;bg=n['Background'];tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');mp=n.new('ShaderNodeMapRange');mp.inputs[1].default_value=-.25;mp.inputs[2].default_value=.7;r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=hexc(bottom);r.color_ramp.elements[1].color=hexc(top);l.new(tc.outputs['Generated'],sp.inputs[0]);l.new(sp.outputs[2],mp.inputs[0]);l.new(mp.outputs[0],r.inputs[0]);l.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=e
def studio(e=1,warm='#fff0da',cool='#cfe2ff'):
    world('#dfeaf8','#e9dccb',.55*e);area((-4,-5,7),(0,0,.5),620*e,4,warm);area((6,-3,3),(0,0,.5),160*e,5,cool);area((2,6,5),(0,0,.8),520*e,3,'#ffffff')
def cam(p,to,lens=70,ortho=None,shift=(0,0)):
    c=D.cameras.new('c');c.lens=lens;c.sensor_fit='VERTICAL';c.sensor_height=36
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    c.shift_x,c.shift_y=shift;o=D.objects.new('c',c);o.location=p;o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);bpy.context.scene.camera=o;return o
def dof(c,to,f=2.8):c.data.dof.use_dof=True;c.data.dof.focus_distance=(Vector(to)-c.location).length;c.data.dof.aperture_fstop=f
Q=float(os.environ.get('Q','1'))
def shot(path,w,h,clear=True,samples=None):
    from PIL import Image
    s=bpy.context.scene;big=not clear and w*h>250000;q=Q*(.72 if big and Q>=1 else 1);W,H=round(w*q),round(h*q)
    if Q>=1 and os.path.exists(path) and Image.open(path).width>=W and not os.environ.get('F'):return
    s.render.resolution_x=W;s.render.resolution_y=H;s.render.resolution_percentage=100;s.render.film_transparent=clear;s.cycles.adaptive_threshold=.05
    n=samples or s.cycles.samples;s.cycles.samples=max(8,int(n*(.6 if big else 1)*(1 if Q>=1 else .6)))
    os.makedirs(os.path.dirname(path) or '.',exist_ok=True);s.render.filepath=os.path.abspath(path);bpy.ops.render.render(write_still=True)
# ---- 顔
def eye(p,r,parent=None,look=(0,0),out=None,col='#1d1a22',tall=1.15,shut=False):
    """つやのある黒目+白い光。outは顔の外向き"""
    out=Vector(out or (0,-1,0)).normalized();q=out.to_track_quat('-Y','Z').to_euler();e=empty(p,q,1,parent)
    if shut:
        tube([(-r,-.1*r,0),(-r*.5,-.35*r,r*.55),(r*.5,-.35*r,r*.55),(r,-.1*r,0)],r*.2,mat(col,.3),e);return e
    ball((0,0,0),(r,r*.55,r*tall),mat(col,.06,coat=1),parent=e);w=mat('#ffffff',.3,emit=1.2);ball((-r*.32+look[0],-r*.48,r*.45+look[1]),(r*.3,r*.16,r*.34),w,parent=e);ball((r*.36,-r*.47,-r*.35),(r*.13,r*.1,r*.13),w,parent=e);return e
def title(g,txt,face,side,back='#ffffff',w=6,path=None,bend=.5,rough=.25,lines=None,px=1100,metal=0,tilt=.12,step=0,sz=1):
    """立体の題字。裏に太い縁を敷く"""
    f=D.fonts.load(os.path.abspath(f'f/{g}.ttf'));root=empty();lines=lines or[txt];y=0
    for ln in lines:
        x=0;L=[]
        for i,ch in enumerate(ln):
            obs=[]
            for k,(off,ex,bev,m) in enumerate(((.015,.13,.04,mat(face[i%len(face)] if isinstance(face,(list,tuple)) else face,rough,coat=.8,metal=metal)),(.015,.2,.03,mat(side,.35,coat=.4)))):
                c=D.curves.new('T','FONT');c.body=ch;c.font=f;c.size=1;dn=ch in'登衛線飛房防';c.extrude=ex;c.bevel_depth=bev*(.45 if dn else 1);c.bevel_resolution=4;c.offset=-.004 if dn else 0;c.align_x='CENTER';c.materials.append(m);o=D.objects.new('T',c);o.location=(0,0,(.2,-.12)[k]);bpy.context.collection.objects.link(o);obs.append(o)
            bpy.context.view_layer.update();wd=max(.45,obs[0].dimensions.x)*.98+.03;e=empty((x+wd/2,0,0),parent=root)
            for o in obs:o.parent=e
            x+=wd;L.append(e)
        for i,e in enumerate(L):
            u=(e.location.x-x/2)/max(1,x/2);e.location.x-=x/2;e.location.y=y-bend*u*u*.35+(.05 if i%2 else -.04)*(1 if step==0 else step);e.rotation_euler=(0,0,(-.06 if i%2 else .05)*(1 if step==0 else step)-bend*u*.18)
        y-=1.12
    root.rotation_euler=(pi/2-tilt,0,0);root.scale=(sz,)*3;return root
