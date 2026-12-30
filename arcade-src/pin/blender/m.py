import os;os.makedirs('pub/m',exist_ok=True)
f=open('/home/claude/snake/b/m.py').read();exec(f.split('# 食べ物(直径')[0])
from math import pi,sin,cos,tau
P0=P
def mt2(n,c,r,m,**k):
    x=mt(n,c,r,m);b=x.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return x
WD=mt('Wood','#ffffff',.6,0);WL=mt('WoodL','#ffffff',.6,0);BR=mt('Brass','#d9a84a',.24,1);IR=mt('Iron','#3c4248',.42,.9);RD=mt('Red','#c22a22',.35,.05);WH=mt('White','#f1ece0',.45,0);RU=mt('Rubber','#8a1712',.55,0);RO=mt('Rope','#c9a878',.9,0);GL=mt('Glow','#ffd48a',.3,0);TE=mt('Teal','#1f7a86',.35,.1);DK=mt('Dark','#16181c',.7,.2);GO=mt('Gold','#ffc24a',.2,1)
X=lambda x:x-5;Y=lambda y:y-10;CX=4.55;mir=lambda x:2*CX-x
def curve(P,r,m,cyc=False,res=3,bev=None):
    c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=cyc
    for i,p in enumerate(P):s.points[i].co=(p[0],p[1],p[2],1)
    if len(P[0])>3:
        for i,p in enumerate(P):s.points[i].radius=p[3]
    o=D.objects.new('c',c);C.scene.collection.objects.link(o);act(o);bpy.ops.object.convert(target='MESH');o=C.object;o.data.materials.clear();o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def band(P,t,z0,z1,m,side=1,b=.03,cyc=False):
    # 折れ線の片側に厚みをつけた壁
    n=len(P);Q=[]
    for i in range(n):
        a=Vector(P[i-1] if i or cyc else P[i]);c=Vector(P[(i+1)%n] if i<n-1 or cyc else P[i]);d=(c-a).normalized();Q.append((P[i][0]-d.y*t*side,P[i][1]+d.x*t*side))
    V=[(x,y,z) for z in(z0,z1) for x,y in P]+[(x,y,z) for z in(z0,z1) for x,y in Q];F=[]
    for i in range(n if cyc else n-1):j=(i+1)%n;F+=[(i,j,n+j,n+i),(2*n+j,2*n+i,3*n+i,3*n+j),(n+i,n+j,3*n+j,3*n+i),(j,i,2*n+i,2*n+j)]
    if not cyc:F+=[(0,n,3*n,2*n),(n-1,3*n-1,4*n-1,2*n-1)]
    o=new('b',V,F);act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');mod(o,'BEVEL',width=b,segments=2,limit_method='ANGLE');o.data.materials.append(m);bpy.ops.object.shade_smooth_by_angle(angle=.7);return o
def pole(x,y,h,r=.10,cap=1):
    L=[cy((X(x),Y(y),h/2),r,h,WL,b=.01,v=14)]
    if cap:L+=[cy((X(x),Y(y),h+.02),r*1.25,.06,BR,b=.015,v=16)]
    return L
S=[] # 動かない物
arc=[(5+5*cos(a),15+5*sin(a)) for a in[pi*k/40 for k in range(41)]]
out=[(X(10),Y(-1.2))]+[(X(x),Y(y)) for x,y in arc]+[(X(0),Y(-1.2))]
S+=[band(out,.42,0,.78,WD,-1,.05),band([(x,y) for x,y in out],.10,.78,.84,BR,-1,.01)]
S+=[band([(X(9.15),Y(-1.2)),(X(9.15),Y(15.2))],.14,0,.62,WD,-1,.03),cy((X(9.22),Y(15.2),.36),.13,.72,BR,b=.03,v=18)]
# 内道の壁と坂
for s in(0,1):
    q=(lambda x:x) if not s else mir;sd=1 if not s else -1
    S+=[band([(X(q(.92)),Y(5.7)),(X(q(.92)),Y(3.95)),(X(q(2.62)),Y(2.80))],.10,0,.50,TE,-sd,.02),cy((X(q(.92+.05)),Y(5.7),.28),.11,.56,BR,b=.02,v=14)]
    # はじく三角
    T=[(q(1.82),6.35),(q(1.82),4.55),(q(2.72),3.92)];cxx=sum(t[0] for t in T)/3;cyy=sum(t[1] for t in T)/3;I=[(X(cxx+(x-cxx)*.80),Y(cyy+(y-cyy)*.82)) for x,y in T]
    p=prism('p',I if not s else I[::-1],.46,0,.05);p.location.z=.25;p.data.materials.append(TE);S.append(p);S.append(curve([(x,y,.49) for x,y in I],.025,GO,True))
    for x,y in T:S+=[cy((X(cxx+(x-cxx)*.90),Y(cyy+(y-cyy)*.92),.28),.10,.56,BR,b=.02,v=14)]
    S.append(curve([(X(cxx+(x-cxx)*.97),Y(cyy+(y-cyy)*.98),.27) for x,y in T],.075,RU,True))
    # 坂の入口
    x0,x1=(2.55,3.65) if not s else (mir(3.65),mir(2.55));y=10.3
    for x in(x0,x1):S.append(band([(X(x)-.05,Y(y-.9)),(X(x)-.05,Y(y+1.7))],.10,0,.95,BR,-1,.02));S.append(sp((X(x),Y(y-.9),.98),.12,RD))
    n=8;V=[];F=[]
    for i in range(n+1):
        u=i/n;yy=y-.75+u*2.3;z=.02+.62*u*u
        V+=[(X(x0)+.04,Y(yy),z),(X(x1)-.04,Y(yy),z)]
    F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)];o=new('r',V,F);mod(o,'SOLIDIFY',thickness=.05);o.data.materials.append(RD);S.append(o)
    # 針金の道
    P=[(3.1,10.3,0),(3.0,11.6,.5),(2.7,13.2,1.25),(2.0,14.6,1.6),(1.0,14.2,1.6),(.72,12.4,1.45),(.72,9.8,1.15),(.9,7.4,.75),(1.36,6.2,.25)];R=[]
    for i in range(1,len(P)):
        a,b=P[i-1],P[i];z=P[i-2] if i>1 else a;e=P[i+1] if i+1<len(P) else b
        for k in range(8):u=k/8;R.append(tuple(.5*(2*a[j]+(b[j]-z[j])*u+(2*z[j]-5*a[j]+4*b[j]-e[j])*u*u+(3*a[j]-z[j]-3*b[j]+e[j])*u**3) for j in range(3)))
    R.append(P[-1]);R=[(q(x),y,z) for x,y,z in R if y>11.2 or x<2.4];W=[[],[],[],[]];rg=[]
    for i in range(len(R)):
        a=Vector(R[max(0,i-1)]);b=Vector(R[min(len(R)-1,i+1)]);d=(b-a).normalized();sx=Vector((d.y,-d.x,0)).normalized();c=Vector((X(R[i][0]),Y(R[i][1]),R[i][2]+.27))
        for k,(u,v) in enumerate(((-.17,-.27),(.17,-.27),(-.33,.05),(.33,.05))):W[k].append(tuple(c+sx*u+Vector((0,0,v))))
        if i%6==3:rg.append([tuple(c+sx*(.36*cos(t))+Vector((0,0,.36*sin(t)))) for t in[pi+pi*j/10 for j in range(11)]])
    S+=[curve(w,.035,BR) for w in W]+[curve(r,.03,BR) for r in rg]
    for i in(14,26,38):
        if i<len(R):
            x,yy,z=R[i];xo=X(x)+(-.42 if x<CX else .42)*1;S.append(curve([(xo if 0 else X(x),Y(yy),z-.08),(X(x),Y(yy),.0)],.05,IR))
# 上の道の柱
for x,y in((2.95,16.9),(4.02,17.2),(5.08,17.2),(6.15,16.9)):S+=[band([(X(x)-.07,Y(y-.55)),(X(x)-.07,Y(y+.35))],.14,0,.42,RD,-1,.05),cy((X(x),Y(y+.35),.28),.13,.56,BR,b=.03,v=16),cy((X(x),Y(y-.55),.28),.13,.56,BR,b=.03,v=16)]
# 手前の前掛け
for s in(-1,1):
    c=X(CX);p=[(c+s*.75,Y(-1.2)),(c+s*(CX-.0),Y(-1.2)),(c+s*(CX),Y(1.35)),(c+s*(CX-.95),Y(1.55)),(c+s*1.05,Y(.15))];p=p if s>0 else p[::-1];o=prism('p',p,.40,0,.04);o.location.z=.2;o.data.materials.append(WD);S.append(o);S.append(curve([(x,y,.41) for x,y in p],.03,BR,True))
S.append(bx((X(9.62),Y(-.35),.12),(.62,1.6,.24),IR,.03))
join(S,'table')
# 甲板の外まわり: 船べり、手すり、灯り、樽
E=[];H=[(-6.1,-12.2),(-6.25,-4),(-6.3,3),(-6.0,8),(-4.6,12),(-2.2,14.6),(0,15.6),(2.2,14.6),(4.6,12),(6.0,8),(6.3,3),(6.25,-4),(6.1,-12.2)]
def sm(P,n=6):
    R=[]
    for i in range(len(P)-1):
        a,b=P[i],P[i+1];z=P[i-1] if i else a;e=P[i+2] if i+2<len(P) else b
        for k in range(n):u=k/n;R.append(tuple(.5*(2*a[j]+(b[j]-z[j])*u+(2*z[j]-5*a[j]+4*b[j]-e[j])*u*u+(3*a[j]-z[j]-3*b[j]+e[j])*u**3) for j in range(2)))
    return R+[P[-1]]
HP=sm(H);E+=[band(HP,.22,-.6,.95,WD,1,.03),band(HP,.42,.95,1.10,WL,1,.04),band([(x*1.045,y*1.03) for x,y in HP],.16,-1.6,-.15,RD,1,.02),band([(x*1.05,y*1.034) for x,y in HP],.06,-.15,.0,GO,1,.01)]
for i in range(3,len(HP)-3,5):x,y=HP[i];E+=[cy((x,y,1.25),.12,.62,WL,b=.02,v=12),sp((x,y,1.62),.15,BR)]
rp=[]
for i in range(3,len(HP)-3,1):x,y=HP[i];rp.append((x,y,1.5-.16*sin(((i-3)%5)/5*pi)))
E.append(curve(rp,.05,RO))
join(E,'hull')
bpy.ops.mesh.primitive_cylinder_add();D.objects.remove(C.object)
L=[cy((0,0,.9),.07,1.8,IR,v=10),cy((0,0,1.86),.26,.08,BR,b=.02,v=16),cy((0,0,2.42),.20,.16,BR,r2=.05,v=16),tor((0,0,2.55),.08,.02,BR,(pi/2,0,0))]+[cy((cos(a)*.21,sin(a)*.21,2.12),.018,.46,BR,v=6) for a in(0,tau/6,tau/3,pi,tau*2/3,tau*5/6)];join(L,'lant');join([cy((0,0,2.12),.17,.42,GL,v=14)],'lantg')
# ブイ
L=[cy((0,0,.10),.72,.20,RD,b=.06,v=32),cy((0,0,.30),.60,.22,WH,r2=.52,b=.03,v=32),cy((0,0,.50),.53,.20,RD,r2=.42,b=.03,v=32),tor((0,0,.17),.70,.075,RU),cy((0,0,.64),.44,.07,BR,b=.02,v=28)]+[cy((cos(a)*.34,sin(a)*.34,.84),.025,.36,BR,v=8) for a in[k*tau/6 for k in range(6)]]+[tor((0,0,1.0),.34,.03,BR)];join(L,'buoy')
bpy.ops.mesh.primitive_uv_sphere_add(segments=22,ring_count=12,radius=.29,location=(0,0,.82));o=C.object;o.data.materials.append(GL);bpy.ops.object.shade_smooth();o.name=o.data.name='buoyg'
# かじ棒(フリッパー): 櫂の形。回る中心が原点、+X に伸びる
V=[];F=[];N=18;FLN=1.54
for i in range(N+1):
    u=i/N;x=-.02+u*(FLN+.02);w=.25+(.155-.25)*u
    V+=[(x,-w,.12),(x,w,.12),(x,w*.92,.44),(x,-w*.92,.44)]
for i in range(N):
    a=i*4;F+=[(a+1,a,a+4,a+5),(a+3,a+2,a+6,a+7),(a,a+3,a+7,a+4),(a+2,a+1,a+5,a+6)]
F+=[(0,1,2,3),(N*4+3,N*4+2,N*4+1,N*4)];o=new('f',V,F);mod(o,'BEVEL',width=.03,segments=2,limit_method='ANGLE');o.data.materials.append(WL)
act(o);bpy.ops.object.shade_smooth_by_angle(angle=.7)
L=[o,cy((0,0,.30),.25,.42,BR,b=.05,v=26),cy((FLN,0,.28),.155,.34,WL,b=.03,v=20),cy((0,0,.53),.13,.06,IR,b=.02,v=16)]+[bx((x,0,.28),(.09,2*(.25-.095*x/FLN)+.03,.37),BR,.012) for x in(.55,1.15)]
V=[];F=[]
join(L,'flip');g=curve([(x,s*(.25-.095*max(0,min(1,x/FLN))+.015),.28) for s,xs in((1,[0,FLN]),(-1,[FLN,0])) for x in xs],.05,RU,True);g.name=g.data.name='flipr'
# 大砲。口は -X
L=[]
for i,(x,r) in enumerate(((.75,.30),(.35,.34),(-.1,.30),(-.55,.26),(-.95,.24))):L.append(cy((x-.2,0,.95),r,.46,IR,(0,pi/2,0),v=24,b=.01))
L+=[tor((x,0,.95),r,.045,BR,(0,pi/2,0)) for x,r in((.75,.31),(.12,.33),(-.38,.29),(-1.16,.27))]+[sp((.88,0,.95),.16,IR),cy((-1.19,0,.95),.15,.05,DK,(0,pi/2,0)),bx((.25,.38,.55),(1.3,.12,.62),WL,.03),bx((.25,-.38,.55),(1.3,.12,.62),WL,.03),bx((.25,0,.36),(1.2,.7,.12),WL,.02)]+[cy((x,s*.52,.24),.24,.12,WL,(pi/2,0,0),v=18,b=.02) for x in(-.2,.7) for s in(-1,1)];join(L,'cannon')
# 宝箱: 本体とふた
L=[bx((0,0,.28),(1.2,.8,.56),WL,.03)]+[bx((x,0,.28),(.10,.84,.60),BR,.015) for x in(-.48,0,.48)]+[bx((0,0,.56),(1.24,.84,.05),BR,.01)]+[sp((R_x,R_y,.60),.13,GO,(1,1,.5)) for R_x,R_y in((-.35,.1),(-.1,-.15),(.15,.15),(.38,-.1),(0,.2),(-.4,-.2),(.3,.2))];join(L,'chest')
c=cy((0,0,0),.40,1.2,WL,(0,pi/2,0),v=24)
for v in c.data.vertices:
    if v.co.x>0 if 0 else False:pass
act(c);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
for v in c.data.vertices:v.co.z=max(0,v.co.z)
L=[c]+[curve([(x,.42*cos(a),.42*sin(a)) for a in[pi*k/12 for k in range(13)]],.045,BR) for x in(-.48,0,.48)]+[bx((0,-.42,.04),(.24,.06,.24),GO,.02)];o=join(L,'lid')
for v in o.data.vertices:v.co.y-=.40
# ---- 大だこ: 頂点に色をつける
def paint(o,fn):
    m=mt('Skin','#ffffff',.38,0);o.data.materials.clear();o.data.materials.append(m);a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT')
    for i,v in enumerate(o.data.vertices):a.data[i].color=(*fn(v.co,v.normal),1)
    nt=m.node_tree;n=nt.nodes.new('ShaderNodeVertexColor');n.layer_name='Col';nt.links.new(n.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
mx=lambda a,b,t:tuple(a[i]+(b[i]-a[i])*max(0,min(1,t)) for i in range(3))
A_,B_,C_=(.085,.004,.022),(.26,.014,.022),(.62,.23,.10)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=1);o=C.object
for v in o.data.vertices:
    p=v.co.copy();z=p.z;r=1.0+.18*max(0,z)-.16*max(0,.25-abs(z+.2))*3;b=noise.noise(p*2.3)*.09+noise.noise(p*6)*.03;v.co=Vector((p.x*r*(1+b)*.98,p.y*r*(1+b)*1.05+max(0,z)*.38,(z*1.45 if z>0 else z*.75)*(1+b)+.55))
act(o);bpy.ops.object.shade_smooth();paint(o,lambda c,n:mx(mx(A_,B_,.5+noise.noise(c*2.2)*1.1),C_,max(0,noise.noise(c*5+Vector((3,1,2)))*2.4-.7)));body=o
EY=[]
for s in(-1,1):EY+=[sp((s*.56,-.80,.72),.30,mt('EyeW','#ffb21c',.12,0)),sp((s*.61,-1.045,.70),.17,DK,(.42,.42,1.25))]
for s in(-1,1):
    b=sp((s*.55,-.74,.88),.34,mt('Skin2','#3a0812',.35,0),(1.05,.95,.62));EY.append(b)
join([body]+EY,'kraken')
SUK=mt('Suck','#e8b79a',.45,0)
def tent(name,P,r0,suck=1,seg=14):
    # P: 芯の点。根元 r0 から細く
    n=len(P);V=[];F=[];Cn=[];S_=[]
    fr=None
    for i in range(n):
        a=Vector(P[max(0,i-1)]);b=Vector(P[min(n-1,i+1)]);d=(b-a).normalized()
        if fr is None:fr=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized()
        fr=(fr-d*fr.dot(d)).normalized();q=d.cross(fr);u=i/(n-1);r=r0*(1-u)**.75+.025
        for k in range(seg):t=k/seg*tau;w=1-.14*max(0,cos(t));V.append(tuple(Vector(P[i])+(fr*cos(t)+q*sin(t))*r*w*(1+.05*noise.noise(Vector(P[i])*3+fr*cos(t)*2))));Cn.append((u,cos(t)))
        if suck and i%2==0 and r>.05:
            for s in(-1,1):c=Vector(P[i])+fr*r*.86+q*s*r*.42;S_.append((c,r*.27,fr))
    for i in range(n-1):
        for k in range(seg):F.append((i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k))
    F.append(tuple(range(seg))[::-1]);F.append(tuple((n-1)*seg+k for k in range(seg)));o=new(name,V,F);act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.shade_smooth()
    Cn2=Cn;paint(o,lambda c,n_:(0,0,0));a=o.data.color_attributes['Col']
    for i,v in enumerate(o.data.vertices):u,c=Cn2[i];q=mx(mx(A_,B_,.5+noise.noise(Vector(v.co)*2.4)*1.1),C_,max(0,noise.noise(Vector(v.co)*6)*2.2-.8));a.data[i].color=(*mx(q,(.62,.27,.18),(c-.35)*2.2),1)
    L=[o]
    for c,r,fr_ in S_:
        s=tor(tuple(c),r,r*.42,SUK,fr_.to_track_quat('Z','Y').to_euler());L.append(s)
    return join(L,name)
# 的の触手: 根元が原点、+X へ巻く
tent('tent',[(.0+.42*sin(u*2.6)*1.0-.05,0,-.4+u*1.75-max(0,u-.62)*1.5) for u in[i/16 for i in range(17)]],.26)
def big(name,f,r,n=44):tent(name,[f(i/(n-1)) for i in range(n)],r,1,16)
# 船べりを越えて甲板に巻きつく大きな触手
big('arm0',lambda u:(-2.6+u*2.9+.5*sin(u*5),(u-.5)*2.6+.8*sin(u*7),-2.4+4.4*sin(min(1,u*1.55)*pi*.62)-max(0,u-.62)*2.0),.55)
big('arm1',lambda u:(.9*sin(u*4.2),.5*u,-2.5+6.2*u-max(0,u-.72)*9*(u-.72)+0),.50)
def curl(u):
    a=u*7.6;r=1.5*(1-u)**1.0+.10;return (cos(a)*r-1.5*(1 if u<0 else 0),sin(a)*r*.55,-1.8+u*3.6 if u<.42 else -.29+ (u-.42)*1.0)
big('arm2',lambda u:(.2+.35*sin(u*9)*u,-.3+.6*u,-2.5+u*5.2) if u<.6 else (.2+.35*sin(5.4)*.6+cos((u-.6)*15-pi/2)*.62*(1-(u-.6)*2.1)+0,.06,.62+.62*0+.0+.62+sin((u-.6)*15-pi/2)*.62*(1-(u-.6)*2.1)),.46)
Q='m-containers-and-storage/';big_=globals().get('big_')
P=P0
def ph(f_,name,tri,size,t=256):
    ck(f_);o=imp(f_,name,tri,None,0,size,0);tx(o,t);return o
ph(Q+'wine_barrel_01','barrel',900,1.0);ph(Q+'wooden_crate_01','crate',700,.95)
for o in list(D.objects):
    if o.type!='MESH':D.objects.remove(o);continue
    if any(m and m.name.startswith('Wood') for m in o.data.materials):boxuv(o,.30)
bpy.ops.export_scene.gltf(filepath='pub/m/pin.glb',export_format='GLB',export_yup=True,export_animations=False,export_image_format='AUTO',export_vertex_color='ACTIVE',export_all_vertex_colors=True)
print({o.name:len(o.data.polygons) for o in D.objects})
