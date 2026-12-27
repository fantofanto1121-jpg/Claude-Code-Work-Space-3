import bpy,sys,math,numpy as np
from mathutils import Vector
A='/home/claude/nice/art/';which=sys.argv[1];out=sys.argv[2];W,H,SP=int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SP;sc.cycles.use_denoising=True;sc.render.resolution_x=W;sc.render.resolution_y=H
sc.view_settings.view_transform='AgX'
try:sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e:print(e)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree
bg=nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground');en=nt.nodes.new('ShaderNodeTexEnvironment');en.image=bpy.data.images.load('/home/claude/dl/hdri/'+('rooitou_park_1k' if which=='golf' else 'lebombo_1k')+'.hdr')
nt.links.new(en.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.55 if which!='golf' else .6
ow=nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld');nt.links.new(bg.outputs[0],ow.inputs[0])
def hexc(h):
  c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return tuple((x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(name,col='#ffffff',rough=.5,img=None,scale=1,nor=None,ns=1,metal=0,coat=0,uv=False,sheen=0,mix=1,rot=0):
  m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED')
  b.inputs['Base Color'].default_value=hexc(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
  b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.03;b.inputs['Sheen Weight'].default_value=sheen
  if img or nor:
    c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale,)*3;mp.inputs['Rotation'].default_value=(0,0,rot);t.links.new(c.outputs['UV' if uv else 'Object'],mp.inputs[0])
    def T(p,cs):
      n=t.nodes.new('ShaderNodeTexImage');n.image=bpy.data.images.load(A+p,check_existing=True)
      if cs:n.image.colorspace_settings.name='Non-Color'
      if not uv:n.projection='BOX';n.projection_blend=.2
      t.links.new(mp.outputs[0],n.inputs[0]);return n
    if img:
      i=T(img,False);x=t.nodes.new('ShaderNodeVectorMath');x.operation='MULTIPLY';x.inputs[1].default_value=[v*mix for v in hexc(col)[:3]];t.links.new(i.outputs[0],x.inputs[0]);t.links.new(x.outputs[0],b.inputs['Base Color'])
    if nor:
      i=T(nor,True);n=t.nodes.new('ShaderNodeNormalMap');n.inputs[0].default_value=ns
      if uv:t.links.new(i.outputs[0],n.inputs[1]);t.links.new(n.outputs[0],b.inputs['Normal'])
      else:
        bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=ns;bu.inputs['Distance'].default_value=.004;t.links.new(i.outputs[0],bu.inputs['Height']);t.links.new(bu.outputs[0],b.inputs['Normal'])
  return m
def add(o,m,smooth=True):
  o.data.materials.clear();o.data.materials.append(m)
  if smooth:
    for p in o.data.polygons:p.use_smooth=True
  return o
def box(x,y,z,sx,sy,sz,m,bev=.01,rz=0):
  bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,0,rz));o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(scale=True,location=False,rotation=False)
  if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=5
  return add(o,m)
def sph(x,y,z,r,m,rot=(0,0,0)):
  bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=r,location=(x,y,z),rotation=rot);return add(bpy.context.object,m)
def lathe(pts,x,y,z,m,n=96):
  v=[];f=[]
  for i in range(n):
    a=2*math.pi*i/n
    for r,h in pts:v.append((r*math.cos(a),r*math.sin(a),h))
  k=len(pts)
  for i in range(n):
    for j in range(k-1):f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
  me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);o=bpy.data.objects.new('l',me);o.location=(x,y,z);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');add(o,m);return o
def rnd(p,r=.02,n=6): # 角を丸めた回転体の断面
  o=[p[0]]
  for a,b,c in zip(p,p[1:],p[2:]):
    a,b,c=map(lambda q:np.array(q,float),(a,b,c));u=(a-b);v=(c-b);lu,lv=np.linalg.norm(u),np.linalg.norm(v);k=min(r,lu*.45,lv*.45);s=b+u/lu*k;e=b+v/lv*k
    for t in np.linspace(0,1,n):o.append(tuple((1-t)**2*s+2*t*(1-t)*b+t*t*e))
  return o+[p[-1]]
def area(x,y,z,s,e,tx=0,ty=0,tz=0,col=(1,.93,.84)):
  l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=col;o=bpy.data.objects.new('a',l);o.location=(x,y,z);o.rotation_euler=(Vector((tx,ty,tz))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def cam(p,t,lens=60,f=None,roll=0):
  c=bpy.data.cameras.new('c');c.lens=lens;c.sensor_fit='VERTICAL' if H>=W else 'HORIZONTAL';o=bpy.data.objects.new('c',c);o.location=p;q=(Vector(t)-Vector(p)).to_track_quat('-Z','Y');o.rotation_euler=q.to_euler();sc.collection.objects.link(o);sc.camera=o
  if f:c.dof.use_dof=True;c.dof.focus_distance=(Vector(f[0])-Vector(p)).length;c.dof.aperture_fstop=f[1]
def face(o,to,roll=0):
  from mathutils import Matrix
  me=o.data;uv=me.uv_layers[0].data;b=min(range(len(uv)),key=lambda i:(uv[i].uv[0]-.25)**2+(uv[i].uv[1]-.5)**2);d=me.vertices[me.loops[b].vertex_index].co.normalized()
  z=Vector(to).normalized();up=Vector((0,0,1)) if abs(z.z)<.95 else Vector((0,1,0));x=up.cross(z).normalized();y=z.cross(x)
  a=Vector((0,0,1)).cross(d).normalized();B=Matrix((a,Vector((0,0,1)),d)).transposed();T=Matrix((x,y,z)).transposed()@Matrix.Rotation(roll,3,'Z')
  o.rotation_euler=(T@B.transposed()).to_euler();return o
def bball(n,x,y,rot):
  o=sph(x,y,.0286*S,.0286*S,mat('b%d'%n,'#ffffff',.12,f'b{n}.png',1,uv=True,coat=1));return face(o,*rot) if len(rot)==2 else o
def _b(n,x,y,rot):return sph(x,y,.0286*S,.0286*S,mat('b%d'%n,'#ffffff',.12,f'b{n}.png',1,uv=True,coat=1),rot)
S=10.
def dimple(r):
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7,radius=1);o=bpy.context.object;me=o.data;n=len(me.vertices);v=np.empty(n*3);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)
  N=330;i=np.arange(N)+.5;ph=np.arccos(1-2*i/N);th=math.pi*(1+5**.5)*i;c=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1)
  d=np.arccos(np.clip(v@c.T,-1,1)).min(1);R=.088;k=np.where(d<R,1-(d/R)**2,0);v=v*(1-.022*np.sqrt(k)[:,None]*np.clip(k*3,0,1)[:,None])*r;me.vertices.foreach_set('co',v.ravel());me.update();return o
GREEN='#0f6a45'
def felt(c):return mat('felt',c,.92,'wool.png',.55,'wool.png',.22,sheen=.35,mix=1.25)
WOOD=lambda c='#c98a5c',r=.28:mat('wood',c,r,'wall.walnut_0_diff.png',.35,coat=.5,mix=1.25)
def billiards():
  box(0,0,-.1,30,40,.2,felt(GREEN),0)
def paddle(x,y,z,rx,ry,rz,red=True):
  bpy.ops.object.empty_add(location=(x,y,z),rotation=(rx,ry,rz));e=bpy.context.object
  rub=mat('rub','#b3201c' if red else '#17181b',.42,nor='velvet.png',scale=.6,ns=.15);wo=mat('ply','#e9c795',.45,'wall.oak_0_diff.png',.5,mix=2.2);hd=mat('hd','#e2b27a',.35,'wall.oak_0_diff.png',.8,mix=1.9,coat=.3)
  def disc(r,z0,z1,m,sx=.95):
    o=lathe(rnd([(0,z0),(r,z0),(r,z1),(0,z1)],.02),0,0,0,m,128);o.scale=(sx,1,1);o.parent=e
    # 持ち手側をまっすぐ切る
    return o
  disc(.78,-.035,.035,wo);disc(.765,.035,.075,rub);disc(.765,-.075,-.035,mat('rub2','#17181b' if red else '#b3201c',.42))
  for z0,h in((0,.07),):
    b=box(0,0,0,.24,1.0,.07,wo,.02);b.parent=e;b.location=(0,-.95,0)
  for s in(1,-1):
    b=box(0,0,0,.26,.92,.09,hd,.043);b.parent=e;b.location=(0,-1.17,s*.065)
  c=box(0,0,0,.6,.035,.17,hd,.015);c.parent=e;c.location=(0,-.70,0)
  return e
def mallet(x,y,col,z=0):
  m=mat('mal'+col,col,.18,coat=.8)
  lathe(rnd([(0,.02),(.44,.02),(.5,.06),(.5,.2),(.44,.27),(.36,.27),(.33,.15),(.17,.13),(.15,.42),(.16,.5),(.13,.58),(0,.6)],.05,8),x,y,z,m)
def puck(x,y,col,z=0):
  m=mat('pk',col,.2,coat=.6);lathe(rnd([(0,.01),(.33,.01),(.35,.03),(.35,.1),(.32,.12),(.26,.12),(.25,.1),(0,.1)],.015),x,y,z,m)
def golfcup(x,y,flag=True):
  pass
if which=='billiards':
  billiards();r=.0286*S
  p=[(8,0,0),(1,-1,1),(11,1,1),(3,-2,2),(14,0,2),(6,2,2)]
  rots={8:((.03,-.8,.75),.05),1:((-.45,-.8,.6),.35),11:((.45,-.7,.75),-.3),3:((-.5,-.55,.8),-.4),14:((.05,-.3,1),.2),6:((.6,-.6,.6),.3)}
  for n,i,j in p:
    bball(n,i*r*1.003,j*r*1.74+.55,rots[n])
  bball(0,-.38,-1.2,(0,0,0))
  box(0,4.1,.12,14,1.0,.62,WOOD(),.09);box(0,3.45,.12,14,.5,.5,felt('#12653f'),.12)
  for x in(-1.8,0,1.8):sph(x,4.1,.425,.05,mat('mop','#efe7d2',.15,coat=1)).scale=(1,1,.2)
  # キュー
  d=Vector((.24,.97,0)).normalized();c=Vector((-.38,-1.2,.30))-d*.42
  prof=[(0,0),(.055,.0),(.062,.05),(.062,.11)];
  def cyl(a,b,r1,r2,m):
    L=(b-a).length;o=lathe([(0,0),(r1,0),(r2,L),(0,L)],*a,m,48);o.rotation_mode='QUATERNION';o.rotation_quaternion=(b-a).to_track_quat('Z','Y')
  up=Vector((0,0,.055))
  P=lambda t:c-d*t+up*t
  cyl(P(0),P(.07),.055,.06,mat('tip','#2f6f9c',.9));cyl(P(.07),P(.32),.06,.063,mat('fer','#f3ecdc',.25,coat=.5));cyl(P(.32),P(9),.063,.13,mat('sh','#ecd0a0',.3,'wall.oak_0_diff.png',.6,mix=2,coat=.6))
  area(-3,2,6,3,520,0,0,0);area(5,-3,5,2,160,0,0,0,(.85,.92,1))
  cam((.35,-6.2,5.0),(-.02,.35,.05),62,((0,.3,.35),2.2))
if which=='golf':
  t=felt('#3f8a35');box(0,0,-.5,40,40,1,t,0)
  b=mat('brk','#ffffff',.85,'wall.brick-red_0_diff.png',.55,mix=1.1)
  R=.62;g=bpy.ops.mesh.primitive_cylinder_add
  # カップを実際にくり抜く
  fl=bpy.context.scene.objects[0];g(vertices=96,radius=R,depth=3,location=(.35,.75,0));cu=bpy.context.object;m=fl.modifiers.new('h','BOOLEAN');m.object=cu;m.operation='DIFFERENCE';cu.hide_render=True;cu.hide_viewport=True
  lathe([(R,-.02),(R*.985,-.02),(R*.985,-.8),(0,-.8)],.35,.75,0,mat('cup','#e9e6dc',.4));lathe(rnd([(R+.03,-.03),(R+.03,.015),(R-.03,.015),(R-.03,-.12)],.012),.35,.75,0,mat('rim','#f3f1ea',.35))
  lathe([(0,-.8),(.045,-.8),(.045,3.55),(0,3.6)],.35,.95,0,mat('pole','#f1efe8',.3,coat=.4))
  # 旗
  n=40;v=[];f=[]
  for i in range(n+1):
    u=i/n
    for s in(0,1):v.append((.4+u*1.75,.95+.13*math.sin(u*6.5)*u**.6,2.95+(s-.5)*1.05*(1-u)+.05*math.sin(u*4)))
  for i in range(n):f.append((2*i,2*i+2,2*i+3,2*i+1))
  me=bpy.data.meshes.new('f');me.from_pydata(v,[],f);o=bpy.data.objects.new('f',me);sc.collection.objects.link(o);add(o,mat('flag','#c8322a',.7,sheen=.3))
  o=dimple(.42);o.location=(-.72,-.75,.42);o.rotation_euler=(.4,.3,.2);add(o,mat('gb','#f6f5f0',.22,coat=.7))
  box(-3.6,0,.2,.9,30,1,b,.03)
  box(0,6.2,.25,30,.9,1.1,b,.03)
  l=bpy.data.lights.new('s','SUN');l.energy=2.7;l.angle=.03;l.color=(1,.93,.82);o=bpy.data.objects.new('s',l);o.rotation_euler=(.75,-.55,.3);sc.collection.objects.link(o)
  cam((-.3,-8.4,6.2),(.1,.45,1.25),46,((-.6,-.3,.4),2.8))
if which=='hockey':
  sf=mat('sf','#eef2f3',.16,coat=.5);box(0,0,-.1,7,40,.2,sf,0)
  red=mat('ln','#c4342b',.2,coat=.5);blu=mat('lb','#1f55a0',.2,coat=.5)
  box(0,1.15,.001,7,.12,.004,red,0)
  lathe([(1.45,.002),(1.45,.004),(1.33,.004),(1.33,.002)],0,1.15,0,red,160);lathe([(0,.0045),(.13,.0045)],0,1.15,0,red)
  box(0,-3.4,.001,7,.12,.004,blu,0)
  # 空気穴
  hm=mat('hol','#5c676c',.6)
  bpy.ops.mesh.primitive_circle_add(vertices=14,radius=.018,fill_type='NGON',location=(0,0,.006));h=bpy.context.object;add(h,hm)
  a=h.modifiers.new('a','ARRAY');a.count=24;a.use_relative_offset=False;a.use_constant_offset=True;a.constant_offset_displace=(.28,0,0);c=h.modifiers.new('c','ARRAY');c.count=50;c.use_relative_offset=False;c.use_constant_offset=True;c.constant_offset_displace=(0,.28,0);h.location=(-3.22,-5.45,.006)
  al=mat('al','#cfd6d8',.25,metal=1);
  for s in(1,-1):box(s*3.75,0,.2,.5,40,.75,mat('rail','#20272b',.35,coat=.3),.06);box(s*3.52,0,.18,.06,40,.5,al,.02)
  mallet(-.55,-1.55,'#c8322a');mallet(.95,3.3,'#1e58a8');puck(.72,.15,'#e39a17')
  area(-4,3,6,2.5,520,0,0,0);area(4,-5,6,2,200,0,0,0,(.88,.94,1))
  cam((.5,-7.4,6.4),(.05,.55,.0),58,((0,-.6,.3),2.8))
if which=='pong':
  tb=mat('tb','#1b4f86',.42,'velvet.png',.5,mix=1.45);box(0,0,-.12,9,14,.24,tb,.01)
  wl=mat('wl','#f2f3f0',.5);box(0,-2,.002,.075,10,.004,wl,0);box(0,-5.2,.002,9,.16,.004,wl,0)
  # ネット
  nm=mat('net','#e8ebe8',.7)
  for i in range(-60,61):box(i*.075,2.15,.5,.008,.008,1.0,nm,0)
  for k in range(1,14):box(0,2.15,k*.075,9,.008,.008,nm,0)
  box(0,2.15,1.05,9,.05,.13,wl,.01)
  paddle(.12,-.35,.13,math.radians(3),0,math.radians(33))
  o=sph(-.62,-1.72,.21,.21,mat('pb','#ee7f1e',.42,coat=.15))
  area(-4,1,6,2.5,560,0,0,0);area(5,-4,6,3,190,0,0,0,(.88,.94,1))
  cam((-.2,-7.2,6.2),(-.02,-.15,.1),62,((-.2,-1.1,.2),2.8))
if which=='icon':
  # 4つの台を2x2に。真上に近い視点
  g=.05;q=3.0;k=.5
  def pad(cx,cy,m):return box(cx*1.6,cy*1.6,-.2,q*1.6-g,q*1.6-g,.4,m,.03)
  c=q/2
  box(0,0,-.5,7,7,.2,WOOD('#8a5a3a'),0)
  pad(-c,c,felt(GREEN));pad(c,c,felt('#4a9a3a'));pad(-c,-c,mat('sf','#f1f4f4',.16,coat=.5));pad(c,-c,mat('tb','#1b5a9c',.42,'velvet.png',.5,mix=1.45))
  face(sph(-c,c,.92,.92,mat('b8','#ffffff',.1,'b8.png',1,uv=True,coat=1)),(.12,-.36,1),.12)
  o=dimple(.92);o.location=(c,c,.92);o.rotation_euler=(.4,.3,.2);add(o,mat('gb','#f8f7f2',.22,coat=.7))
  box(-c*2.04,-c,.001,q*2-.06,.13,.004,mat('ln','#c4342b',.2,coat=.5),0)
  m=mat('mal','#c8322a',.15,coat=.9);lathe(rnd([(0,.02),(.86,.02),(.98,.1),(.98,.36),(.88,.48),(.72,.48),(.66,.28),(.36,.26),(.31,.78),(.33,.92),(.27,1.05),(0,1.08)],.09,8),-c,-c,0,m)
  box(c,-c*2.04,.001,.11,q*2-.06,.004,mat('wl','#f2f3f0',.5),0)
  sph(c,-c,.92,.92,mat('pb','#f08a1c',.38,coat=.25))
  area(-5,5,8,2.4,1150,0,0,0);area(6,-2,7,4,220,0,0,0,(.88,.94,1))
  cam((0,-3.0,14),(0,.0,.12),58)
if which.startswith('ic_'):
  g=which[3:];floor=lambda m:box(0,0,-.2,30,30,.4,m,0)
  if g=='billiards':
    floor(felt(GREEN));face(sph(-.12,.1,1.5,1.5,mat('b8','#ffffff',.1,'b8.png',1,uv=True,coat=1)),(.1,-.3,1),.1)
    face(sph(2.15,1.98,1.5,1.5,mat('b1','#ffffff',.1,'b1.png',1,uv=True,coat=1)),(-.35,-.3,1),-.2);face(sph(-2.5,1.95,1.5,1.5,mat('b11','#ffffff',.1,'b11.png',1,uv=True,coat=1)),(.3,-.2,1),.35)
  if g=='golf':
    R=1.25;x,y=.95,.95;floor(felt('#4a9a3a'));fl=bpy.context.object
    bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=R,depth=3,location=(x,y,0));cu=bpy.context.object;m=fl.modifiers.new('h','BOOLEAN');m.object=cu;m.operation='DIFFERENCE';cu.hide_render=True
    lathe([(R,-.02),(R*.985,-.02),(R*.985,-1.3),(0,-1.3)],x,y,0,mat('cup','#87837a',.6));lathe(rnd([(R+.05,-.03),(R+.05,.02),(R-.04,.02),(R-.04,-.15)],.015),x,y,0,mat('rim','#f7f5ee',.35))
    o=dimple(1.32);o.location=(-.72,-.72,1.32);o.rotation_euler=(.4,.3,.2);add(o,mat('gb','#f8f7f2',.22,coat=.7))
  if g=='hockey':
    floor(mat('sf','#dbe3e6',.2,coat=.4));box(0,1.35,.001,30,.2,.004,mat('ln','#c4342b',.2,coat=.5),0)
    m=mat('mal','#c8322a',.15,coat=.9);k=1.55;lathe(rnd([(r*k,h*k) for r,h in[(0,.02),(.86,.02),(.98,.1),(.98,.36),(.88,.48),(.72,.48),(.66,.28),(.36,.26),(.31,.78),(.33,.92),(.27,1.05),(0,1.08)]],.13,8),-.5,-.5,0,m)
    k=2.7;lathe(rnd([(r*k,h*k) for r,h in[(0,.01),(.33,.01),(.35,.03),(.35,.1),(.32,.12),(.26,.12),(.25,.1),(0,.1)]],.04),1.62,1.62,0,mat('pk','#1e58a8',.2,coat=.6))
  if g=='pong':
    floor(mat('tb','#1b5a9c',.42,'velvet.png',.5,mix=1.45));box(1.75,0,.001,.17,30,.004,mat('wl','#f2f3f0',.5),0)
    e=paddle(-.35,.42,.25,0,0,math.radians(38));e.scale=(2.15,)*3
    sph(1.35,1.45,.62,.62,mat('pb','#f08a1c',.38,coat=.25))
  area(-5,5,8,2.4,1150,0,0,0);area(6,-2,7,4,220,0,0,0,(.88,.94,1))
  cam((0,-3.0,14),(0,.0,.12),66)
sc.render.image_settings.file_format='PNG';sc.render.filepath=out;bpy.ops.render.render(write_still=True)
