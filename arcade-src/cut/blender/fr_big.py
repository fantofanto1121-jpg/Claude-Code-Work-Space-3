# 果物。丸ごと、上半分、下半分。切り口は下半分が上向き、上半分が下向き
import sys;sys.path.insert(0,'/home/claude/b')
from pro import *
from math import sin,cos,pi
from mathutils import noise as NZ
O='/home/claude/cut/b/big/';R=random.Random
def rs(s=40):base(int(os.environ.get('S',s)),.0,'Medium High Contrast');bpy.context.scene.cycles.max_bounces=5
def light(p='a'):
    if p=='c':world('#606870','#404858',.4);area((-4.5,-3.5,3.2),(0,0,0),330,1.4,'#fff4e4');area((4.5,-1,1),(0,0,0),130,2.2,'#bcd0ff');return
    if p=='b':world('#a8b4c8','#8088a0',.6);area((-3.5,-4,5.5),(0,0,0),420,1.6,'#fff4e4');area((-1,-6,-3.4),(0,0,0),360,2.6,'#fff8f0');area((4.5,-1,1),(0,0,0),180,2.2,'#bcd0ff');return
    world('#c8d4e8','#404858',.55);area((-3.5,-4,5.5),(0,0,0),560,1.6,'#fff4e4');area((4.5,-1,1),(0,0,0),260,2.2,'#bcd0ff');area((0,4,3),(0,0,0),300,2,'#ffffff');area((0,-7,-3),(0,0,0),60,5,'#ffe8d0')
def rad(k):
    """実の形: 縦の位置t(0下-1上) -> (半径, 高さ)"""
    f=dict(ball=lambda t:(sin(pi*t),-cos(pi*t)),
     apple=lambda t:(sin(pi*t)**.86*(1+.05*t),-cos(pi*t)*.90+(.16*max(0,(t-.86)/.14)**1.6*-1.6 if t>.86 else 0)+(.12*max(0,(.12-t)/.12)**1.5 if t<.12 else 0)),
     lemon=lambda t:(sin(pi*t)**1.25*.80,-cos(pi*t)*.98-(.22*(1-t/.14) if t<.14 else 0)+(.18*((t-.88)/.12) if t>.88 else 0)),
     straw=lambda t:((.82*sin(pi*t**1.45)**.78),-cos(pi*t)*1.0),
     pine=lambda t:(sin(pi*t)**.55*.74,-cos(pi*t)*.95),
     oval=lambda t:(sin(pi*t)*.80,-cos(pi*t)*1.0),
     peach=lambda t:(sin(pi*t)**.9*.98,-cos(pi*t)*.92+(-.10*((t-.88)/.12)**1.4 if t>.88 else 0)));return f[k]
def spin(P,m,disp_=None,n=96,cap=None):
    V=[];F=[]
    for r,z in P:
        for i in range(n):
            a=i/n*2*pi;v=Vector((cos(a)*r,sin(a)*r,z));V.append(disp_(v,a) if disp_ else v)
    k=len(P)
    for j in range(k-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me=D.meshes.new('f');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);o=D.objects.new('f',me);bpy.context.collection.objects.link(o);return o
def face(z,fn,up=1,n=110,na=180,R_=1.0,hf=None):
    """切り口の円盤。fn(r,a)->色 を頂点色で"""
    V=[];C=[];F=[]
    for j in range(n+1):
        for i in range(na):r=j/n;a=i/na*2*pi;V.append((cos(a)*r*R_,sin(a)*r*R_,z+up*(hf(r,a) if hf else 0)));C.append(fn(r,a))
    for j in range(n):
        for i in range(na):q=(j*na+i,j*na+(i+1)%na,(j+1)*na+(i+1)%na,(j+1)*na+i);F.append(q if up<0 else q[::-1])
    me=D.meshes.new('c');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));at=me.color_attributes.new('c','FLOAT_COLOR','POINT')
    for i,c in enumerate(C):at.data[i].color=(*c,1)
    m=D.materials.new('face');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];q=nt.nodes.new('ShaderNodeVertexColor');q.layer_name='c';nt.links.new(q.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.38;b.inputs['Coat Weight'].default_value=.22;b.inputs['Coat Roughness'].default_value=.1;b.inputs['Subsurface Weight'].default_value=.25;b.inputs['Subsurface Radius'].default_value=(.5,.25,.18);b.inputs['Subsurface Scale'].default_value=.15
    nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=26;tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Object'],nz.inputs['Vector']);bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.18;bp.inputs['Distance'].default_value=.05;nt.links.new(nz.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal'])
    me.materials.append(m);o=D.objects.new('c',me);bpy.context.collection.objects.link(o);return o
L=lambda h:hexc(h)[:3];mx=lambda a,b,t:tuple(p+(q-p)*max(0,min(1,t)) for p,q in zip(a,b));st=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
nf=lambda r,a,k,s=0:NZ.noise(Vector((cos(a)*r*k,sin(a)*r*k,s*3.7)))
def citrus(fl,pith,rind,n=10):
    f,p,rd=L(fl),L(pith),L(rind);f2=tuple(min(1,c*1.35+.05) for c in f)
    def g(r,a):
        q=(a/(2*pi)*n)%1;d=abs(q-.5)*2;w=.10/max(.14,r)*.55;seg=st(1-w*1.5,1-w*.5,d);c=mx(f,f2,.5+.9*nf(r*1.0,a,16,1)+.4*sin(a*n*7+r*30)*.3);c=mx(c,p,max(seg,1-st(.06,.10,r),st(.82,.86,r)));return mx(c,rd,st(.945,.965,r))
    return g
def seeds(P,s,c,rot=0,up=1,z=0,flat=.35):
    m=mat(c,.2,coat=.9)
    for x,y,a in P:o=ball((x,y,z+up*.01),(s*1.5,s*.85,s*flat),m,(0,0,a),seg=16)
FR={}
def fruit(k,shape,skin,fc,sc=(1,1,1),disp_=None,ex=None,sd=None,hf=None,full=None):FR[k]=dict(shape=shape,skin=skin,fc=fc,sc=sc,disp=disp_,ex=ex,sd=sd,hf=hf,full=full)
def wm_skin():
    m=mat('#2f7a34',.28,coat=.6);m=m.copy();nt=m.node_tree;n=nt.nodes;l=nt.links;b=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');w=n.new('ShaderNodeTexWave');w.wave_type='BANDS';sp=n.new('ShaderNodeSeparateXYZ');at=n.new('ShaderNodeMath');at.operation='ARCTAN2';l.new(tc.outputs['Object'],sp.inputs[0]);l.new(sp.outputs[1],at.inputs[0]);l.new(sp.outputs[0],at.inputs[1]);nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=5;l.new(tc.outputs['Object'],nz.inputs['Vector']);ad=n.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';l.new(nz.outputs[0],ad.inputs[0]);ad.inputs[1].default_value=.55;l.new(at.outputs[0],ad.inputs[2]);sn=n.new('ShaderNodeMath');sn.operation='MULTIPLY';l.new(ad.outputs[0],sn.inputs[0]);sn.inputs[1].default_value=11;s2=n.new('ShaderNodeMath');s2.operation='SINE';l.new(sn.outputs[0],s2.inputs[0]);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.42;r.color_ramp.elements[1].position=.62;r.color_ramp.elements[0].color=hexc('#12401c');r.color_ramp.elements[1].color=hexc('#5aa04a');mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;l.new(s2.outputs[0],mr.inputs[0]);l.new(mr.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);return m
def ring_s(n,r0,r1,seed):
    r=R(seed);return[(cos(a)*q,sin(a)*q,a) for a,q in[(i/n*2*pi+r.uniform(-.1,.1),r.uniform(r0,r1)) for i in range(n)]]
def setup():
    fruit('wm','ball',wm_skin,lambda r,a:mx(mx(mx(L('#e02a30'),L('#f04a4a'),.5+nf(r,a,9)),L('#f8e8d0'),st(.84,.89,r)),L('#3f8a3a'),st(.945,.965,r)),(1.12,1.12,1.0),sd=lambda up,z:seeds(ring_s(16,.55,.66,1)+ring_s(8,.28,.36,2),.036,'#1c1010',up=up,z=z))
    fruit('or','ball',lambda:mat('#f08a18',.38,coat=.4,bump=.32,scale=46),citrus('#f58a14','#fbe6b8','#f08a18',10),ex=lambda:(cyl((0,0,.985),.07,.03,mat('#5a7a34',.7),.01)))
    fruit('le','lemon',lambda:mat('#f2cc1c',.34,coat=.5,bump=.28,scale=40),citrus('#f6e070','#fdf6d8','#f2cc1c',9))
    fruit('li','lemon',lambda:mat('#4f9a2c',.34,coat=.5,bump=.25,scale=40,col2='#6ab03a'),citrus('#b4d860','#eef6d0','#4f9a2c',9),(.92,.92,.88))
    fruit('ap','apple',lambda:mat('#c81e22',.22,coat=.9,col2='#e0503a',noise=2.2),lambda r,a:mx(mx(L('#fbf0d4'),L('#e8d8a8'),st(.0,.24,r+.08*sin(a*5))*(1-st(.24,.34,r+.08*sin(a*5)))),L('#c81e22'),st(.955,.97,r)),ex=lambda:(tube([(0,0,.62),(.02,.0,.85),(.10,0,1.08)],.035,mat('#5a3a20',.8)),leafy_()),sd=lambda up,z:seeds([(cos(a)*.15,sin(a)*.15,a) for a in[i*2*pi/5+.3 for i in range(5)]],.035,'#3a1c10',up=up,z=z))
    fruit('ki','oval',lambda:mat('#7a5a30',.95,bump=.7,scale=70,col2='#8a6a3c',sheen=.7),lambda r,a:mx(mx(mx(L('#f0f0d0'),L('#7ab82c'),st(.16,.34,r+.05*sin(a*22))),L('#5a9a20'),st(.5,.9,r)*.7+.25*sin(a*34)*st(.25,.4,r)*(1-st(.7,.9,r))),L('#7a5a30'),st(.95,.97,r)),(1,1,.92),sd=lambda up,z:seeds(ring_s(30,.30,.36,3)+ring_s(24,.40,.46,4),.018,'#14100c',up=up,z=z))
    fruit('st','straw',lambda:mat('#d81c24',.2,coat=1,sss=.15),lambda r,a:mx(mx(mx(L('#fbe0d8'),L('#f08a88'),st(.0,.45,r)),L('#e03038'),st(.45,.88,r)+.12*sin(a*26)),L('#d81c24'),st(.95,.97,r)),(1,1,1.02),ex=lambda:strawx())
    fruit('pe','peach',lambda:mat('#f29a5a',.8,sheen=.8,bump=.1,scale=60,col2='#e85a4a',noise=1.6),lambda r,a:mx(mx(L('#c83a34'),L('#f8c060'),st(.26,.52,r+.05*sin(a*14))),L('#f0a050'),st(.92,.97,r)),disp_=lambda v,a:Vector((v.x*(1-.06*math.exp(-((a-pi*1.5)/.18)**2)),v.y*(1-.10*math.exp(-((a-pi*1.5)/.18)**2)),v.z)),ex=lambda:leafy_(.78),sd=lambda up,z:(ball((0,0,z-.02*up),(.24,.20,.16),mat('#7a3a1c',.8,bump=1,scale=12)) if up>0 else ball((0,0,z+.10),(.25,.21,.12),mat('#a83a28',.7))))
    fruit('co','ball',lambda:mat('#6a4426',.95,bump=1.0,scale=26,col2='#4a2c18',noise=9),lambda r,a:mx(mx(L('#e8f0ee'),L('#fdfcf4'),st(.55,.62,r)),L('#4a2c18'),st(.885,.90,r)),hf=lambda r,a:-.34*(1-st(.0,.66,r)) if r<.66 else 0)
    fruit('pi','pine',lambda:mat('#d89a24',.5,bump=.2,scale=20,col2='#b0701c',noise=3),lambda r,a:mx(mx(mx(L('#f8e08a'),L('#f2c22c'),st(.10,.30,r)),L('#e8a818'),.5*sin(a*30+r*8)*st(.2,.9,r)*.5),L('#a8681c'),st(.93,.96,r)),(1.06,1.06,1.05),disp_=pined,ex=lambda:crown())
    fruit('dr','oval',lambda:mat('#e0286a',.4,coat=.3,col2='#f04a80',noise=2),lambda r,a:mx(mx(L('#fdfaf6'),L('#f4ece8'),.5+nf(r,a,8)),L('#e0286a'),st(.89,.92,r)),(1.05,1.05,.98),ex=lambda:scales(),sd=lambda up,z:seeds([(cos(a)*q,sin(a)*q,a*3) for a,q in[(i*2.39996,.84*math.sqrt((i+.5)/150)) for i in range(150)]],.012,'#141010',up=up,z=z,flat=.6))
    fruit('po','ball',lambda:mat('#b8203a',.32,coat=.5,col2='#d0503a',noise=2,bump=.06,scale=20),lambda r,a:mx(L('#f4dcb0'),L('#b8203a'),st(.94,.965,r)),ex=lambda:lathe([(.10,.92),(.16,1.02),(.24,1.22),(.20,1.20),(.12,1.06),(.05,1.0)],mat('#a83a34',.6)),sd=lambda up,z:pom(up,z))
def leafy_(z=.92):
    V=[];F=[];m=mat('#4a8a34',.4,coat=.4)
    for i in range(11):
        t=i/10;w=.17*sin(pi*min(1,t*.95+.03))
        for j in range(5):u=(j/4-.5)*2;V.append((.06+t*.62,u*w-.08*t,z+.14*sin(t*2.6)+abs(u)*w*.35))
    for i in range(10):
        for j in range(4):q=i*5+j;F.append((q,q+5,q+6,q+1))
    me=D.meshes.new('l');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);o=D.objects.new('l',me);bpy.context.collection.objects.link(o);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.02
def strawx():
    g=mat('#4a9a34',.5,coat=.2)
    for i in range(9):a=i*2*pi/9;ball((cos(a)*.34,sin(a)*.34,.92-.03*(i%2)),(.36,.12,.035),g,(0,.42,a),seg=20)
    tube([(0,0,.92),(.02,0,1.18)],.045,g);f=rad('straw');m=mat('#f2c84a',.4)
    for i in range(110):
        t=.10+.76*i/110;a=i*2.39996;r,z=f(t);ball((cos(a)*r*.995,sin(a)*r*.995,z*1.02),(.018,.022,.034),m,(0,0,a),seg=8)
def pined(v,a):
    z=v.z;k=8;u=a/(2*pi)*k;w=z*3.4;q=abs(sin((u+w)*pi))*abs(sin((u-w)*pi));return Vector((v.x*(1+.10*q**.6),v.y*(1+.10*q**.6),z))
def crown():
    m=[mat(c,.5,coat=.2) for c in('#3f7a3a','#5a9448')]
    for i in range(30):
        a=i*2.39996;s=.22*(1-i/36);h=.55+.55*i/30;V=[];F=[]
        for j in range(8):t=j/7;w=.085*(1-t)**.7;d=s+t*(.42*(1-i/34));z=.86+t*h;V+=[(cos(a)*d-sin(a)*w,sin(a)*d+cos(a)*w,z),(cos(a)*(d-.03),sin(a)*(d-.03),z),(cos(a)*d+sin(a)*w,sin(a)*d-cos(a)*w,z)]
        for j in range(7):F+=[(j*3,j*3+1,j*3+4,j*3+3),(j*3+1,j*3+2,j*3+5,j*3+4)]
        me=D.meshes.new('l');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m[i%2]);bpy.context.collection.objects.link(D.objects.new('l',me))
def scales():
    f=rad('oval');m=mat('#7ab84a',.45,coat=.3,col2='#e0406a',noise=2)
    for i in range(20):
        t=.16+.76*i/20;a=i*2.39996;r,z=f(t);r*=1.05;V=[];F=[]
        for j in range(6):q=j/5;w=.15*(1-q)**.8;d=r+.02+q*.20;h=z+q*(.30 if t>.3 else .2);V+=[(cos(a)*d-sin(a)*w,sin(a)*d+cos(a)*w,h),(cos(a)*(d+.03),sin(a)*(d+.03),h),(cos(a)*d+sin(a)*w,sin(a)*d-cos(a)*w,h)]
        for j in range(5):F+=[(j*3,j*3+1,j*3+4,j*3+3),(j*3+1,j*3+2,j*3+5,j*3+4)]
        me=D.meshes.new('l');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);o=D.objects.new('l',me);bpy.context.collection.objects.link(o);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.03
def pom(up,z):
    r=R(5);m=[mat(c,.08,coat=1,trans=.25,sss=.3) for c in('#c01830','#e02c44','#a01028')]
    for i in range(170):
        a=i*2.39996;q=.86*math.sqrt((i+.5)/170);s=(a/(2*pi)*6)%1
        if min(s,1-s)<.045+.02/max(.2,q):continue
        ball((cos(a)*q,sin(a)*q,z+up*.015),(.062,.050,.055),r.choice(m),(r.random(),r.random(),a),seg=14)
def make(k,part):
    rs();setup();f=FR[k];g=rad(f['shape']);sx,sy,sz=f['sc'];n=64;P=[(lambda r,z:(r*sx,z*sz))(*g(i/n)) for i in range(n+1)];sk=f['skin']();mid=0
    if part=='a':spin(P,sk,f['disp']);(f['ex']() if f['ex'] else None);el=.12
    else:
        up=1 if part=='c' else -1;Q=[p for p in P if (p[1]<=0 if up>0 else p[1]>=0)];r0=max(p[0] for p in P if abs(p[1])<.06);Q=Q+[(r0,0)] if up>0 else [(r0,0)]+Q;spin(Q,sk,f['disp']);face(.0,f['fc'],up,R_=r0*.995,hf=f['hf'])
        if f['sd']:f['sd'](up,0.0)
        if up<0 and f['ex'] and k not in('st','dr'):f['ex']()
        if up<0 and k=='st':
            strawx();[D.objects.remove(o) for o in list(D.objects) if o.type=='MESH' and o.name.startswith('Sphere') and o.location.z<.02]
        el=.62*up
    light(part);S=2.5;c=Vector((0,0,0));d=Vector((0,-20*cos(el),20*sin(el)));S=3.6 if k=='pi' else 2.5;cam(c+d,c,ortho=S);shot(O+f'{k}_{part}.png',round(400*S),round(400*S),True)
def vase():
    rs();w=mat('#f4f4f0',.10,coat=1);b=mat('#1f3f9a',.12,coat=1);lathe([(.34,-1.0),(.36,-.96),(.30,-.90),(.50,-.60),(.72,-.10),(.70,.25),(.44,.60),(.26,.74),(.25,.90),(.38,1.04),(.35,1.05),(.22,.92)],w)
    for z,r in((-.90,.31),(-.62,.49),(.62,.43),(.80,.262),(1.02,.37)):ring((0,0,z),r+.004,.016,b)
    for i in range(6):
        a=i*pi/3-pi/2;x,y=cos(a)*.715,sin(a)*.715
        for q in range(6):t=q*pi/3;ball((x*(1)+(-sin(a))*cos(t)*.13,y+cos(a)*cos(t)*.13,.06+sin(t)*.13),(.075,.075,.045),b,(0,-t,a+pi/2),seg=12) if 0 else ball((x-sin(a)*cos(t)*.13,y+cos(a)*cos(t)*.13,.06+sin(t)*.13),.062,b,seg=12)
        ball((x*1.01,y*1.01,.06),.045,b,seg=12)
        tube([(cos(a+.52)*.66,sin(a+.52)*.66,-.34),(cos(a+.40)*.735,sin(a+.40)*.735,-.12),(cos(a+.52)*.735,sin(a+.52)*.735,.06),(cos(a+.62)*.71,sin(a+.62)*.71,.22)],.018,b)
    light();c=cam(Vector((0,-20*cos(.12),20*sin(.12))),(0,0,0),ortho=2.5);shot(O+'vase.png',400,400,True)
    rs();r=R(3);w=mat('#f4f4f0',.10,coat=1);b=mat('#1f3f9a',.12,coat=1)
    for i in range(6):
        x,y=(i%3-1)*1.0,(i//3-.5)*1.1;P=[(cos(a)*r.uniform(.22,.42),sin(a)*r.uniform(.22,.42)) for a in sorted(r.uniform(0,6.28) for _ in range(6))];extrude(P,.05,w,(x,y,0),.012,(r.uniform(-.4,.4),r.uniform(-.4,.4),0));tube([(x-.16,y-.05,.05),(x,y+.05,.06),(x+.16,y,.05)],.02,b)
    light();c=cam((0,0,20),(0,0,0),ortho=2.2);shot(O+'shard.png',600,440,True)
def bg(k):
    rs(30)
    if k==0:box((0,0,-1),(20,20,.3),mat('#1c1e22',.55,bump=.5,scale=3.2,col2='#26292e',noise=2,coat=.15),0);area((-5,7,6),(0,0,0),520,3,'#dfe8ff');world('#3a4456','#101216',.35)
    if k==1:[box((0,(i-4.5)*1.5,-1),(20,1.47,.3),mat('#5a3a24',.45,wood=True,col2='#38200f',coat=.4,noise=1.2+i*.2),.03) for i in range(10)];area((-5,7,6),(0,0,0),620,3,'#ffe8cc');world('#4a4038','#1c1410',.4)
    if k==2:box((0,0,-1),(20,20,.3),mat('#dcd8d0',.18,coat=.8,col2='#a8a49c',noise=1.3,bump=.02),0);area((-5,7,6),(0,0,0),420,3,'#ffffff');world('#c8d0dc','#8a8680',.5)
    if k==3:box((0,0,-1),(20,20,.3),mat('#1f4a44',.75,bump=.35,scale=26,col2='#19403a',noise=5),0);area((-5,7,6),(0,0,0),620,3,'#eaffe8');world('#2a4a44','#0c1c1a',.4)
    c=cam((0,0,20),(0,0,0),ortho=11);shot(O+f'bg{k}.png',900,1100,False)
def go(a):
    if a=='all':
        setup();ks=list(FR)
        for p in('c','a','b'):[make(k,p) for k in ks]
        vase();[bg(k) for k in range(4)]
    elif '_' in a:make(*a.split('_'))
    elif a=='vase':vase()
    else:bg(int(a[2:]))
for a in(sys.argv[1:] or['all']):go(a)
