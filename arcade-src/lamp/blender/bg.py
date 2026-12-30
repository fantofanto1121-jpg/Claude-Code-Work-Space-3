# 夏祭りの夜の川
import sys,os,glob;sys.path.insert(0,'/home/claude/b');sys.path.insert(0,'/home/claude/nile/b')
from pro import *
from math import sin,cos,pi
O='/home/claude/lamp/b/o/'
def bx(p,s,m,r=(0,0,0),b=0):return box(p,s,m,b,r) if b else box(p,s,m,0,r)
def win(c='#ffb050',e=2.6):return mat(c,.6,emit=e)
def machiya(x,y,w,h,R,M):
    """町家"""
    wd,wl,tl,sh=M;d=2.2;bx((x,y,h/2),(w,d,h),wd);f=y-d/2
    n=max(2,int(w/.62))
    for fl in range(2):
        z0=.15+fl*h*.52;hh=h*.36
        for i in range(n):
            X=x-w/2+w*(i+.5)/n;lit=R.random()<.78;bx((X,f-.02,z0+hh/2),(w/n*.84,.04,hh),win(R.choice(['#ffb050','#ff9a3a','#ffc878']),R.uniform(1.6,3.2)) if lit else sh)
            for k in range(-2,3):bx((X+k*w/n*.16,f-.05,z0+hh/2),(.022,.03,hh),wd)
            for k in(1,2,3):bx((X,f-.05,z0+hh*k/4),(w/n*.84,.03,.018),wd)
        # ひさし
        z=z0+hh+.10;o=bx((x,f-.32,z+.06),(w+.3,.85,.06),tl,(.32,0,0))
        for k in range(int((w+.3)/.16)):cyl((x-(w+.3)/2+k*.16+.08,f-.32,z+.10),.042,.86,tl,.0,(pi/2+.32,0,0),v=8)
    # 大屋根
    for s in(-1,1):
        o=bx((x,y+s*.72,h+.42),(w+.5,1.75,.09),tl,(-s*.50,0,0))
        if s<0:
            for k in range(int((w+.5)/.17)):cyl((x-(w+.5)/2+k*.17+.08,y-.76,h+.49),.045,1.76,tl,.0,(pi/2+.50,0,0),v=8)
    cyl((x,y,h+.90),.12,w+.6,tl,.03,(0,pi/2,0),v=12)
def strand(a,b,n,cs,sag=.7,r=.15):
    P=[]
    for i in range(25):t=i/24;P.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-sag*4*t*(1-t)))
    tube(P,.015,mat('#1a1410',.9))
    for i in range(n):
        t=(i+.5)/n;x=a[0]+(b[0]-a[0])*t;y=a[1]+(b[1]-a[1])*t;z=a[2]+(b[2]-a[2])*t-sag*4*t*(1-t)-r*1.2;ball((x,y,z),(r,r,r*1.05),mat(cs[i%len(cs)],.7,emit=1.7),seg=16);[cyl((x,y,z+s*r),r*.45,.04,mat('#141010',.4),.0,v=12) for s in(-1,1)]
def scene(k):
    P=k=='p';fin_='f' in sys.argv[1];s=base(72 if fin_ else 20,.55,'Medium High Contrast');R=random.Random(7)
    # 空
    w=D.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;bg=n['Background'];tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');rp=n.new('ShaderNodeValToRGB');l.new(tc.outputs['Generated'],sp.inputs[0]);l.new(sp.outputs['Z'],rp.inputs[0]);e=rp.color_ramp.elements;e[0].position=0;e[0].color=hexc('#41356a');e[1].position=.75;e[1].color=hexc('#060a1e');q=e.new(.16);q.color=hexc('#28306a');q=e.new(.36);q.color=hexc('#101a44');vo=n.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=150;l.new(tc.outputs['Generated'],vo.inputs['Vector']);lt=n.new('ShaderNodeMath');lt.operation='LESS_THAN';lt.inputs[1].default_value=.030;l.new(vo.outputs['Distance'],lt.inputs[0]);ad=n.new('ShaderNodeMix');ad.data_type='RGBA';ad.blend_type='ADD';ad.inputs[0].default_value=1;l.new(rp.outputs[0],ad.inputs[6]);l.new(lt.outputs[0],ad.inputs[7]);l.new(ad.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=.75
    wd=mat('#3a241a',.7,bump=.3,scale=16,col2='#24160f');wl=mat('#cbb99a',.9);tl=mat('#2b303a',.42,bump=.2,scale=12);sh=mat('#6a5a48',.9);M=(wd,wl,tl,sh);st=mat('#5a5a62',.85,bump=.7,scale=3,col2='#3e4048')
    # 水
    m=D.materials.new('w');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=hexc('#060d1c');b.inputs['Roughness'].default_value=.045;b.inputs['Specular IOR Level'].default_value=.9;nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.0;nz.inputs['Detail'].default_value=4;mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.3,4.2,1);tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],nz.inputs['Vector']);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.22;bp.inputs['Distance'].default_value=.12;l.new(nz.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal']);o=box((0,0,-.5),(120,120,1),m,0)
    # 山
    for i,(y,h,c) in enumerate(((46,7.5,'#141c3c'),(34,5.0,'#0f1630'))):
        V=[(-60+j*1.5,y,max(.3,h*(.55+.30*sin(j*.21+i*2)+.18*sin(j*.53+i)+.08*sin(j*1.3)))) for j in range(81)];me=D.meshes.new('m');v=V+[(a,b_,-1) for a,b_,_ in V];me.from_pydata(v,[],[(j,j+1,82+j,81+j) for j in range(80)]);o=D.objects.new('m',me);bpy.context.collection.objects.link(o);me.materials.append(mat(c,1,emit=.25))
    ball((3.0 if P else 9.5,60,21 if P else 14.5),(1.9,1.9,1.9),mat('#e8d8b0',1,emit=1.6,col2='#b8a888',scale=1.2))
    # 岸の町
    X=-14
    while X<14:
        w_=R.uniform(2.2,3.4);machiya(X+w_/2,8.6+R.uniform(-.2,.2),w_,R.uniform(2.3,3.1),R,M);X+=w_+R.uniform(.12,.4)
    bx((0,6.6,.12),(40,2.4,.5),st);
    for i in range(70):bx((-14+i*.4,5.38,.02+.18*(i%2)),(.38,.10,.30),st,(0,0,0),.03)
    for i in range(29):x=-14+i;bx((x,5.6,.72),(.07,.07,.75),wd);
    bx((0,5.6,1.05),(40,.06,.06),wd);bx((0,5.6,.78),(40,.05,.05),wd)
    cs=['#ff3a22','#ffa02a','#fff0d0'];
    for i in range(7):strand((-13+i*3.8,5.5,2.9),(-13+(i+1)*3.8,5.5,2.9),7,cs,.45,.13)
    for i in range(8):cyl((-13+i*3.8,5.5,1.6),.05,2.8,wd,.0,v=10)
    # 赤い橋
    if not P:
        for s_ in(-1,1):
            Q=[(-13+26*t,1.6+s_*.0+(-.0),0) for t in(0,1)]
    # 舟と灯ろう流し
    for i in range(34 if not P else 22):
        x,y=R.uniform(-13,13) if not P else R.uniform(-4.6,4.6),R.uniform(-6.5,4.4);c=R.choice(['#ffb050','#ff8a3a','#ffd9a0']);bx((x,y,.13),(.17,.17,.22),mat(c,.8,emit=1.9),(0,0,R.uniform(0,1)));bx((x,y,.02),(.27,.27,.05),wd,(0,0,R.uniform(0,1)))
    def boat(x,y,s,rz):
        e=empty((x,y,0),(0,0,rz),s);n=20;V=[];F=[]
        for i in range(n+1):
            t=-1+2*i/n;w=.62*(1-abs(t)**3.2);z=.34+.34*abs(t)**3
            for yy,zz in((-w,z),(-w*.72,.02+.25*abs(t)**4),(w*.72,.02+.25*abs(t)**4),(w,z)):V.append((t*2.3,yy,zz))
        for i in range(n):
            for q in range(3):F.append((i*4+q,i*4+q+1,i*4+q+5,i*4+q+4))
        me=D.meshes.new('b');me.from_pydata(V,[],F);o=D.objects.new('b',me);bpy.context.collection.objects.link(o);me.materials.append(wd);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.06;o.parent=e
        L=[box((x_,y_,.95),(.06,.06,1.25),wd,0,parent=e) for x_ in(-1.15,1.05) for y_ in(-.42,.42)]+[box((-.05,s_*.36,1.62),(2.7,.85,.07),tl,.0,rot=(-s_*.36,0,0),parent=e) for s_ in(-1,1)]+[cyl((-.05,0,1.80),.07,2.8,tl,.0,(0,pi/2,0),parent=e,v=10)]
        for i in range(6):
            for s_ in(-1,1):ball((-1.05+i*.42,s_*.62,1.30),(.13,.13,.15),mat(cs[i%3],.7,emit=1.8),parent=e,seg=14)
        box((-.05,0,.55),(2.0,.7,.05),mat('#b3301e',.8),0,parent=e);return e
    if P:boat(-2.2,1.6,.95,.18);boat(2.6,3.4,.75,-.12)
    else:boat(-8.2,1.4,1.15,.15);boat(7.6,2.6,1.0,-.12);boat(1.6,4.0,.7,.05)
    # 手前の柳と花
    area((0,-9,9),(0,6,1),240,8,'#6f86d8');area((0,2,6),(0,8,1),260,6,'#ff9a4a')
    if P:cam((0,-13,2.6),(0,8,4.6),36*21.6/15.2)
    else:cam((0,-13,2.5),(0,8,3.35),36*21.6/11.2)
    w_,h_=(1000,2000) if P else(1800,832);k_=1 if fin_ else .42;shot(O+f'bg{k}{"f" if fin_ else "t"}.png',int(w_*k_),int(h_*k_),False)
for k in sys.argv[2]:scene(k)
