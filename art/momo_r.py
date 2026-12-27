import sys;sys.path.insert(0,'/home/claude/momo/art')
from momo import *
D='/home/claude/dl/'
COL={'base':A([.20,.098,.045]),'dark':A([.06,.03,.018]),'belly':A([.97,.90,.77])}
B2=lambda p:np.stack([p[...,0],-p[...,2],p[...,1]],-1)
def mat(n,mask):
  m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');a=t.nodes.new('ShaderNodeAttribute');a.attribute_name='mk' if mask else 'col'
  if mask:e=t.nodes.new('ShaderNodeEmission');t.links.new(a.outputs['Color'],e.inputs[0]);t.links.new(e.outputs[0],o.inputs[0])
  else:
    h=t.nodes.new('ShaderNodeBsdfHairPrincipled');h.parametrization='COLOR'
    try:h.model='CHIANG'
    except Exception:pass
    t.links.new(a.outputs['Color'],h.inputs['Color']);h.inputs['Roughness'].default_value=.42;h.inputs['Radial Roughness'].default_value=.62;h.inputs['Coat'].default_value=.04;t.links.new(h.outputs[0],o.inputs[0])
  return m
def pmat(n,c,r=.5,keep=True,mask=False,sss=0,coat=0):
  m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree
  if mask:t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(0,0,1 if keep else 0,1);t.links.new(e.outputs[0],o.inputs[0]);return m
  q=t.nodes['Principled BSDF'];q.inputs['Base Color'].default_value=(*c,1);q.inputs['Roughness'].default_value=r;q.inputs['Coat Weight'].default_value=coat;q.inputs['Coat Roughness'].default_value=.02
  if sss:q.inputs['Subsurface Weight'].default_value=sss;q.inputs['Subsurface Scale'].default_value=.06;q.inputs['Subsurface Radius'].default_value=(1,.35,.2)
  return m
class Scene:
  def __init__(self,px,spp,size):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=self.s=bpy.context.scene;s.render.engine='CYCLES';s.render.film_transparent=True;s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.max_bounces=7;s.cycles.transmission_bounces=6;s.cycles.transparent_max_bounces=8;s.render.resolution_x=s.render.resolution_y=px;s.view_settings.view_transform='Standard';s.render.image_settings.color_mode='RGBA';s.render.filter_size=1.2;s.cycles_curves.shape='RIBBONS'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');self.bg=bg
    N=w.node_tree.nodes;L=w.node_tree.links;o=N.get('World Output') or N.new('ShaderNodeOutputWorld');L.new(bg.outputs[0],o.inputs[0]);tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sp.inputs[0]);cr=N.new('ShaderNodeValToRGB');L.new(sp.outputs[2],cr.inputs[0]);mr=cr.color_ramp;mr.elements[0].color=(.46,.38,.27,1);mr.elements[1].color=(.80,.92,1,1);mr.elements[0].position=0;L.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.85
    self.lights=[]
    for loc,e,sz,c in(((3.2,-4.2,5),560,1.6,(1,.92,.8)),((-3.5,2.5,4),420,1.5,(.9,.96,1)),((.5,-7,.5),330,5,(1,.88,.70))):
      l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;l.color=c;ob=bpy.data.objects.new('l',l);s.collection.objects.link(ob);ob.location=loc
      from mathutils import Vector;ob.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler();self.lights.append(ob)
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=size;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=(0,-20,0);o.rotation_euler=(math.pi/2,0,0);s.camera=o;self.objs=[];self.M={k:(mat('h',0),mat('hm',1)) for k in'h'}
  def clear(self):
    for o in self.objs:
      d=o.data;bpy.data.objects.remove(o)
      try:(bpy.data.meshes if isinstance(d,bpy.types.Mesh) else bpy.data.hair_curves).remove(d)
      except Exception:pass
    self.objs=[]
  def mesh(self,v,f,m,mm):
    me=bpy.data.meshes.new('m');me.from_pydata(B2(v).tolist(),[],f.tolist());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new('m',me);self.s.collection.objects.link(o);me.materials.append(m);o['m']=(0);o['pair']=(m.name,mm.name);self.objs.append(o);return o
  def hair(self,q,col,mk,r0=.0075,r1=.0015):
    n,K,_=q.shape;c=bpy.data.hair_curves.new('h');c.add_curves([K]*n);c.attributes['position'].data.foreach_set('vector',B2(q).astype('f4').ravel());rd=c.attributes.get('radius') or c.attributes.new('radius','FLOAT','POINT');rd.data.foreach_set('value',np.tile(r0+(r1-r0)*np.linspace(0,1,K)**1.5,n).astype('f4'))
    for nm,v in(('col',col),('mk',mk)):a=c.attributes.new(nm,'FLOAT_COLOR','CURVE');a.data.foreach_set('color',np.concatenate([v,np.ones((n,1))],1).astype('f4').ravel())
    o=bpy.data.objects.new('h',c);self.s.collection.objects.link(o);m,mm=self.M['h'];c.materials.append(m);o['pair']=(m.name,mm.name);self.objs.append(o)
  def ball(self,c,r,m,mm,R=np.eye(3),sc=(1,1,1),seg=40):
    u,w=np.meshgrid(np.linspace(0,math.pi,seg),np.linspace(0,2*math.pi,seg*2,endpoint=False),indexing='ij');v=np.stack([np.sin(u)*np.cos(w),np.cos(u),np.sin(u)*np.sin(w)],-1).reshape(-1,3)*A(sc)*r;f=[]
    n=seg*2
    for i in range(seg-1):
      a=np.arange(n)+i*n;b=np.roll(np.arange(n),-1)+i*n;f.append(np.stack([a,b,b+n,a+n],1))
    self.mesh(v@R.T+A(c),np.concatenate(f),m,mm)
  def render(self,path,mask=False):
    s=self.s
    for o in self.objs:o.data.materials[0]=bpy.data.materials[o['pair'][1 if mask else 0]]
    k=(s.cycles.samples,s.cycles.use_denoising,s.render.resolution_percentage)
    if mask:s.cycles.samples=24;s.cycles.use_denoising=False;s.view_settings.view_transform='Raw'
    s.render.filepath=path;bpy.ops.render.render(write_still=True);s.cycles.samples,s.cycles.use_denoising,s.render.resolution_percentage=k;s.view_settings.view_transform='Standard'
def animal(S,kind,Rw,bend=0,s=0,den=1.,look=(.55,.12,.83)):
  J=pose(kind,s,bend);inv=Rw.T
  # 顔の向き: 世界座標で決めて体の座標へ戻す
  fw=nz(A(look,float));up=nz(A([0,1,0])*1.+Rw@A([0,1,0])*.25+(Rw@A([1,0,0]))*(.25 if kind=='hang' else 0));z=nz(np.cross(fw,up));HR=inv@np.stack([fw,np.cross(z,fw),z],1)
  body,feet,head,ears,tail,L=shapes(J,kind,HR);W=lambda p:p@Rw.T
  P=S.P if hasattr(S,'P') else None
  if not P:
    f=lambda k,c,r=.5,**o:(pmat(k,c,r,**o),pmat(k+'m',c,r,mask=True));P=S.P=dict(skin=(pmat('sk',(.42,.31,.22),.9),pmat('skm',(0,0,0),mask=True,keep=False)),pink=f('pk',(.62,.29,.22),.5,sss=.25),eye=f('ey',(.006,.004,.004),.34),nose=f('ns',(.20,.075,.07),.32,coat=.3),lid=f('ld',(.035,.02,.015),.6),glint=f('gl',(1,1,1),.3))
    gm=P['glint'][0].node_tree;gm.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1);gm.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1
  gw=inv@A([0,-1,0]);bx=lambda *a:(np.min(a,0)-.6,np.max(a,0)+.6);allp=[J[k] for k in J if k!='tail' and np.shape(J[k])==(3,) and k[:2] not in('fa','ta')]
  def furry(v,f,n,N,flow,ln,lift,be,dk,r=.0075,cl=.25,g=.12,inner=True):
    if inner:S.mesh(W(v),f,*P['skin'])
    p,m,ar=scatter(v,f,n,int(N*den));q=strands(p,m,flow(p),ln(p),lift(p) if callable(lift) else lift,clump=cl,grav=gw*g);b=np.clip(be(p,m),0,1)[:,None];d=np.clip(dk(p,m),0,1)[:,None];jit=(1+rng.normal(size=(len(p),1))*.13)*(1+noise3(p,3,20)[:,:1]*.1);c=COL['base']*(1-d)+COL['dark']*d;c=(c*(1-b)+COL['belly']*b)*jit;S.hair(W(q),np.clip(c,.004,.97),np.concatenate([b,d*(1-b),0*b],1),r)
  lo,hi=bx(*allp);v,f,n=mc(body,lo,hi,.03);ax=nz(J['ch']-J['hip'])
  # 毛の流れ: 胴は尾のほう、手足は先のほう
  segs=[(J['nk'],J['ch']),(J['ch'],J['mid']),(J['mid'],J['hip'])]+[x for q in'LR' for x in((J['sh'+q],J['el'+q]),(J['el'+q],J['wr'+q]),(J['th'+q],J['kn'+q]),(J['kn'+q],J['an'+q]))]
  def flow(p):
    ds=np.stack([cone(p,a,b,0,0) for a,b in segs],1);w=np.exp(-ds*14);d=np.stack([nz(b-a) for a,b in segs]);return (w[:,:,None]*d[None]).sum(1)/w.sum(1,keepdims=True)
  tips=lambda p:np.min([np.linalg.norm(p-J[k+q],axis=1) for q in'LR' for k in('wr','an')],0)
  limb=lambda p:sm(.24,.42,np.min([cone(p,J['hip'],J['mid'],0,0),cone(p,J['mid'],J['nk'],0,0)],0))
  ln=lambda p:.155*(1-.55*limb(p))*(.35+.65*sm(.03,.3,tips(p)))
  bl=lambda p,m:sm(.12,-.22,m[:,1]+noise3(p,7,40)[:,0]*.14)
  furry(v,f,n,70000,flow,ln,.5,bl,lambda p,m:.75*sm(.45,.95,m[:,1])*(1-limb(p))+.35*limb(p)*sm(-.1,.5,m[:,1]))
  v,f,n=mc(feet,lo,hi,.0145);S.mesh(W(v),f,*P['pink'])
  # 頭
  h=J['hd'];v,f,n=mc(head,h-.75,h+.75,.028);loc=lambda p:(p-h)@HR;eyeL=[A([.225,.05,.3*z]) for z in(1,-1)]
  def hf(p):l=loc(p);return (l*A([.25,1,1])+A([-.55,.0,0]))@HR.T
  def hl(p):l=loc(p);nd=np.linalg.norm(l-A([.47,-.11,0]),axis=1);e=np.min([np.linalg.norm(l-c,axis=1) for c in eyeL],0);return .135*(.34+.66*sm(.06,.42,nd))*(.42+.58*sm(.13,.25,e))
  def hb(p,m):l=loc(p);return np.maximum(sm(.02,-.13,l[:,1]-.12*l[:,0]+noise3(p,8,50)[:,0]*.03)*sm(-.32,-.05,l[:,0]),.55*np.exp(-((l[:,1]-.22)**2+(np.abs(l[:,2])-.17)**2)/.006)*sm(.05,.2,l[:,0]))
  def hd(p,m):l=loc(p);e=np.min([np.linalg.norm((l-c-A([-.02,.03,0]))*A([1,1.05,1]),axis=1) for c in eyeL],0);return np.maximum(sm(.235,.15,e),.45*np.exp(-(l[:,2]/.1)**2)*sm(.05,.3,l[:,1]))
  furry(v,f,n,92000,hf,hl,lambda p:.36+.12*sm(-.1,-.3,loc(p)[:,0]),lambda p,m:hb(p,m)*(1-hd(p,m)*.95),hd,r=.0062,cl=.18,g=.05)
  v,f,n=mc(ears,h-.8,h+.8,.0165);S.mesh(W(v),f,*P['pink'])
  p,m,_=scatter(v,f,n,int(9000*den));l=loc(p);out=(m@HR)[:,0]<.25;p,m,l=p[out],m[out],l[out];q=strands(p,m,(HR@A([-.2,1,0]))[None].repeat(len(p),0),np.full(len(p),.05),.35,clump=.1);d=np.full((len(p),1),.55);c=(COL['base']*(1-d)+COL['dark']*d)*(1+rng.normal(size=(len(p),1))*.12);S.hair(W(q),np.clip(c,.004,1),np.concatenate([0*d,d,0*d],1),.005)
  for i,z in enumerate((1,-1)):
    c=eyeL[i];S.ball(W(L(*c)),.12,*P['eye']);S.ball(W(L(*(c-A([.012,0,.012*z])))),.134,*P['lid'],R=Rw@HR,sc=(.86,1,.98))
    g=fw@Rw@HR if False else None;v0=nz(A([0,0,1.]));e=W(L(*c));S.ball(e+nz(A([.42,.52,.9]))*.114,.022,*P['glint'],seg=16);S.ball(e+nz(A([-.35,-.42,.9]))*.115,.008,*P['glint'],seg=12)
  S.ball(W(L(.478,-.1,0)),.052,*P['nose'],R=Rw@HR,sc=(.7,.72,1.15),seg=24)
  # ひげと口もと
  k=34;a0=np.array([[.38+rng.random()*.04,-.16-rng.random()*.05,(.09+rng.random()*.05)*z] for z in(1,-1) for _ in range(k//2)]);dr=np.array([nz(A([.25-rng.random()*.6,rng.random()*.5-.3,1.*z])) for z in(1,-1) for _ in range(k//2)]);t=np.linspace(0,1,6)[None,:,None];q=a0[:,None]+dr[:,None]*t*(.34+.16*rng.random((k,1,1)))+A([-.1,-.06,0])[None,None]*t*t;S.hair(W(h+q@HR.T),np.full((k,3),.035),np.tile([0,0,1.],(k,1)),.0042,.001)
  t=np.linspace(-1,1,14);q=np.stack([.452-.07*np.abs(t),-.2-.035*np.sin(np.abs(t)*3.14)+.0*t,t*.085],-1)[None];S.hair(W(h+q@HR.T),np.full((1,3),.03),A([[0,0,1.]]),.006,.006)
  # しっぽ: 横へ広がる平たい毛
  T=J['tail'];lo=np.min(T,0)-.3;hi=np.max(T,0)+.3;v,f,n=mc(tail,lo,hi,.026);ts=[(T[i],T[i+1]) for i in range(3)]
  def tp(p):
    b=np.full(len(p),1e9);u=np.zeros(len(p));c=np.zeros_like(p);dd=np.zeros_like(p)
    for i,(a,e) in enumerate(ts):
      d=e-a;t=np.clip((p-a)@d/(d@d),0,1);x=a+t[:,None]*d;r=np.linalg.norm(p-x,axis=1);m=r<b;b[m]=r[m];u[m]=(i+t[m])/3;c[m]=x[m];dd[m]=nz(d)
    return u,c,dd
  def tf(p):u,c,d=tp(p);s=nz(p-c);return d*1.0+s*A([.3,.3,1.])*.75
  def tl(p):u,c,d=tp(p);s=nz(p-c);return (.14+.30*sm(0,.22,u)*sm(1.12,.75,u))*(.5+.5*np.abs(s[:,2]))+.05
  furry(v,f,n,42000,tf,tl,.42,lambda p,m:.34*sm(.1,-.6,m[:,1])*sm(1,.5,tp(p)[0]),lambda p,m:.25+.55*sm(.7,1,tp(p)[0])+.2*sm(.2,.8,m[:,1]),r=.0068,cl=.3,g=.06)
  # 飛膜
  for z,q in((1,'L'),(-1,'R')):
    a=1 if kind=='fly' else .0;n1,n2=26,14;V=np.zeros((n1,n2,3))
    for i in range(n1):
      u=i/(n1-1);wr=J['wr'+q];el=J['el'+q];an=J['an'+q];kn=J['kn'+q];top=wr*(1-u)+an*u;mid=el*(1-u)+kn*u
      if kind=='fly':e=top+A([0,.06*math.sin(u*3.14),-z*.2*math.sin(u*3.14)])
      else:e=mid*.75+top*.25+A([0,-.05,z*.06])*math.sin(u*3.14)
      x=J['ch']*(1-u)+J['hip']*u+A([.05*(1-u),-.03,.2*z]);w=np.linspace(0,1,n2)[:,None]
      if u<.08 or u>.92:
        k=(el if u<.08 else kn);e=top
      V[i]=x*(1-w)+e*w+A([0,1,0])*(np.sin(w*3.0)*math.sin(u*3.14)*(.17 if kind=='fly' else .03))
    I=lambda i,j:i*n2+j;F=np.array([[I(i,j),I(i+1,j),I(i+1,j+1)] for i in range(n1-1) for j in range(n2-1)]+[[I(i,j),I(i+1,j+1),I(i,j+1)] for i in range(n1-1) for j in range(n2-1)]);gx=np.gradient(V,axis=0);gy=np.gradient(V,axis=1);nn=nz(np.cross(gx,gy));nn*=np.sign(nn[...,1:2]+1e-9);v=V.reshape(-1,3);nn=nn.reshape(-1,3)
    ob=S.mesh(W(v),F,*P['skin']);we=np.tile(np.linspace(0,1,n2),n1)
    for sd,N in((-1,15000),(1,9000)):
      a_,b_,c_=v[F[:,0]],v[F[:,1]],v[F[:,2]];ar=np.linalg.norm(np.cross(b_-a_,c_-a_),axis=1);i=rng.choice(len(F),int(N*den),p=ar/ar.sum());u=rng.random((len(i),2));mm=u.sum(1)>1;u[mm]=1-u[mm];w=np.stack([1-u.sum(1),u[:,0],u[:,1]],1);t=F[i];p=(v[t]*w[...,None]).sum(1);m=nz((nn[t]*w[...,None]).sum(1))*sd;e=(we[t]*w).sum(1)
      fl=np.tile(A([-.75,0,.65*z]),(len(p),1));q=strands(p,m,fl,.075+.05*sm(.8,1,e),.3,clump=.2);b=(sm(1.02,.55,e)*.8 if sd<0 else 0*e)[:,None];d=(.15+.75*sm(.72,1,e))[:,None];c=COL['base']*(1-d)+COL['dark']*d;c=(c*(1-b)+COL['belly']*b)*(1+rng.normal(size=(len(p),1))*.13);S.hair(W(q),np.clip(c,.004,.97),np.concatenate([b,d*(1-b),0*b],1),.0062)
  return J,W
if __name__=='__main__':
  S=Scene(620,40,4.0);t=time.time()
  Rw=rot('z',rad(12))@rot('x',rad(-68));animal(S,'fly',Rw,bend=.4);S.render('/home/claude/momo/hair/a.png');print('@@ fly',time.time()-t);S.clear();t=time.time()
  Rw=rot('z',rad(70))@rot('x',rad(-38));animal(S,'hang',Rw,bend=.4,s=1,look=(.62,-.1,.78));S.render('/home/claude/momo/hair/b.png');print('@@ hang',time.time()-t)
  from PIL import Image
  o=Image.new('RGB',(1240,620),'#7f9a86')
  for i,k in enumerate('ab'):m=Image.open(f'/home/claude/momo/hair/{k}.png');o.paste(m,(i*620,0),m)
  o.save('/home/claude/momo/hair/ab.jpg',quality=92)
