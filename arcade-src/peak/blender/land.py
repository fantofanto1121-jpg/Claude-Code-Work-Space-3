# 遠景、中景、道の帯、道ばたの物。横に無限につながる
import sys;sys.path.insert(0,'/home/claude/b')
from pro import *
from mathutils import noise as NZ
from math import sin,cos,pi
import numpy as np
O='/home/claude/peak/b/o/'
W_=[dict(n='high',haze='#c4dcea',far='#6f8a78',far2='#9aa8a8',cap='#f4f6f8',mid='#5f8a3c',mid2='#7da048',soil='#6e4a2e',soil2='#8a6440',road='#a08058',gr=('#5c8a30','#86a83e'),leaf=('#3f6a24','#5f8a30','#7fa23c'),sun=('#fff0d0',4.0),amb=('#a8d0f0','#8a8a60',.9)),
dict(n='red',haze='#f2cfa4',far='#b0562e',far2='#d08850',cap='#c86a3a',mid='#c07040',mid2='#d89858',soil='#96432a',soil2='#b8603a',road='#d09060',gr=('#a89048','#c0a860'),leaf=('#5a7a3a','#6e8a44','#88984c'),sun=('#ffe0a8',4.6),amb=('#e8d0b0','#b07040',.8)),
dict(n='autumn',haze='#dfd6c0',far='#8a6a48',far2='#a08860',cap='#c07a30',mid='#9a6a2c',mid2='#b88a3a',soil='#5c3c26',soil2='#7a5436',road='#a07a50',gr=('#a08a38','#c0a048'),leaf=('#c0461c','#dc7a20','#e8a830'),sun=('#ffdca0',4.2),amb=('#c8d4d8','#8a6a40',.8)),
dict(n='snow',haze='#d2e0ee',far='#8096ac',far2='#b8c8d8',cap='#ffffff',mid='#e4ecf4',mid2='#f6f9fc',soil='#5a6068',soil2='#7c848e',road='#eef3f8',gr=('#dfe8f0','#f4f8fc'),leaf=('#24483a','#30584a','#3c6654'),sun=('#ffe8d0',3.4),amb=('#a8c8ee','#c0ccdc',.9)),
dict(n='sea',haze='#d6e8e6',far='#7a9a90',far2='#c8ccba',cap='#e8e6da',mid='#7fa060',mid2='#a4b46c',soil='#c8bda0',soil2='#ded6be',road='#c0a880',gr=('#6f9a48','#a0b45c'),leaf=('#4a7040','#6a8a48','#8aa058'),sun=('#fff0d4',4.2),amb=('#a0d4e6','#a0a080',.95)),
dict(n='fire',haze='#8a3420',far='#2c2024',far2='#4a2c28',cap='#5a3a34',mid='#2a2024',mid2='#3c2a2a',soil='#2a2226',soil2='#443436',road='#4a3c3c',gr=('#3a2a28','#5a3a2c'),leaf=('#241a1a','#30201e','#3c2622'),sun=('#ff9a58',3.0),amb=('#7a3a4a','#ff6a2a',.55))]
def lin(h):return[(v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4) for v in(int(h[i:i+2],16)/255 for i in(1,3,5))]
def rs(s=40):base(int(os.environ.get('S',s)),.1,'Medium High Contrast')
def lights(c):world(c['amb'][0],c['amb'][1],c['amb'][2]);sun((.75,-.45,0),c['sun'][1],.03,c['sun'][0])
def vmat(rough=.9,bump=0):
    """頂点の色。アルファはかすみの濃さ"""
    m=D.materials.new('v');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=rough;a=n.new('ShaderNodeVertexColor');a.layer_name='c';h=n.new('ShaderNodeVertexColor');h.layer_name='h';l.new(a.outputs[0],b.inputs['Base Color']);e=n.new('ShaderNodeEmission');l.new(h.outputs[0],e.inputs[0]);x=n.new('ShaderNodeMixShader');l.new(h.outputs[1],x.inputs[0]);l.new(b.outputs[0],x.inputs[1]);l.new(e.outputs[0],x.inputs[2]);l.new(x.outputs[0],n['Material Output'].inputs[0])
    if bump:nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=bump;nz.inputs['Detail'].default_value=8;q=n.new('ShaderNodeBump');q.inputs['Strength'].default_value=.6;l.new(nz.outputs[0],q.inputs['Height']);l.new(q.outputs[0],b.inputs['Normal'])
    return m
def field(L,y0,y1,nx,ny,hf,cf,m):
    """周期Lの地面。hf(x,y)->z cf(x,y,z,sl)->(色,かすみ,かすみ色)"""
    X=[-L/2+L*i/nx for i in range(nx+1)];Y=[y0+(y1-y0)*j/ny for j in range(ny+1)];Z=[[hf(x,y) for x in X] for y in Y];V=[(x,y,Z[j][i]) for j,y in enumerate(Y) for i,x in enumerate(X)];n=nx+1;F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(ny) for i in range(nx)]
    me=D.meshes.new('f');me.from_pydata(V,[],F);c=me.color_attributes.new('c','FLOAT_COLOR','POINT');h=me.color_attributes.new('h','FLOAT_COLOR','POINT');dx=L/nx
    for j,y in enumerate(Y):
        for i,x in enumerate(X):
            sl=math.hypot(Z[j][(i+1)%nx]-Z[j][i-1 if i else nx-1],(Z[min(j+1,ny)][i]-Z[max(j-1,0)][i]))/(2*dx);a,f,hz=cf(x,y,Z[j][i],sl);k=j*n+i;c.data[k].color=(*a,1);h.data[k].color=(*hz,f)
    me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);r=[]
    for s in(-1,0,1):o=D.objects.new('f',me);o.location.x=s*L;bpy.context.collection.objects.link(o);r.append(o)
    return Z
def pn(x,y,L,k,s,o=6,ridge=False):
    a=x/L*2*pi;r=L/(2*pi);p=Vector((cos(a)*r*k+s*3.7,sin(a)*r*k+s,y*k));return NZ.ridged_multi_fractal(p,1.0,2.1,o,1.0,2.0) if ridge else NZ.fractal(p,1.0,2.1,o)
mixc=lambda a,b,t:[p*(1-t)+q*t for p,q in zip(a,b)];cl=lambda v,a=0,b=1:max(a,min(b,v))
def leaftree(cols,s=1,seed=0,kind='b',n=3200,lf=.075):
    """葉を1枚ずつ付けた木。1つのメッシュにまとめる"""
    R=random.Random(seed);V=[];F=[];I=[]
    def limb(a,b,r0,r1,k=6):
        a,b=Vector(a),Vector(b);d=(b-a).normalized();u=d.orthogonal().normalized();w=d.cross(u);i0=len(V)
        for p,r in((a,r0),(b,r1)):V.extend([tuple(p+(u*cos(q/k*2*pi)+w*sin(q/k*2*pi))*r) for q in range(k)])
        for q in range(k):F.append((i0+q,i0+(q+1)%k,i0+k+(q+1)%k,i0+k+q));I.append(0)
    def leaf(p,c,sz):
        d=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,.8))).normalized();u=d.orthogonal().normalized()*sz;w=d.cross(u).normalized()*sz*.55;i=len(V);V.extend([tuple(p-u),tuple(p+w),tuple(p+u),tuple(p-w)]);F.append((i,i+1,i+2,i+3));I.append(1+c)
    if kind=='b':
        P=[(0,0,0),(.05,0,.7),(-.02,.02,1.3)];limb(P[0],P[1],.13,.10);limb(P[1],P[2],.10,.07);C=[]
        for i in range(9):a=i*2.4+R.random();h=1.25+i*.17+R.random()*.15;r=(.72 if 1<i<7 else .42)*R.uniform(.8,1.15);q=(cos(a)*r,sin(a)*r*.8,h+.25);limb((0,0,h-.35),q,.05,.02,5);C.append((q,R.uniform(.42,.62)))
        C.append(((0,0,2.75),.5));C.append(((0,0,2.1),.75))
        for i in range(n):q,r=R.choice(C);d=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized();p=Vector(q)+Vector((d.x,d.y,d.z*.78))*r*(R.random()**.35);k=0 if d.z<-.15 else(2 if d.z>.45 and R.random()<.7 else 1);leaf(p,k if R.random()<.8 else R.randrange(3),lf*R.uniform(.7,1.3))
    else:
        limb((0,0,0),(0,0,3.1),.10,.02);T=13
        for t in range(T):
            z=.45+t*.205;r=(1.0-t/T)**.85*.95+.05;m=max(5,int(15*r+4))
            for i in range(m):
                a=i/m*2*pi+t*.7+R.random()*.3;e=Vector((cos(a)*r,sin(a)*r,z-.20*r));b=Vector((0,0,z+.14*r));limb(b,e,.014,.004,3)
                for k in range(int(n/T/m*1.3)):u=R.random()**.7;p=b.lerp(e,u)+Vector((R.gauss(0,.05),R.gauss(0,.05),R.gauss(-.02,.03)));leaf(p,(2 if kind=='s' and R.random()<.62 else 1) if p.z>b.z*(1-u)+e.z*u-.01 else 0,lf*R.uniform(.7,1.2))
    me=D.meshes.new('t');me.from_pydata([(x*s,y*s,z*s) for x,y,z in V],[],F)
    for m in[mat('#4a3626' if kind!='s' else '#3a2e28',.9)]+[mat(c,.6,sss=0) for c in cols]:me.materials.append(m)
    for p,i in zip(me.polygons,I):p.material_index=i
    o=D.objects.new('t',me);bpy.context.collection.objects.link(o);return o
def inst(o,p,s=1,r=0):q=D.objects.new('i',o.data);q.location=p;q.scale=(s,)*3;q.rotation_euler=(0,0,r);bpy.context.collection.objects.link(q);return q
def rk(p,s,c,seed=0,c2=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,location=p);o=bpy.context.object;R=random.Random(seed);of=Vector((seed*7.1,seed*3.3,0));o.scale=(s*R.uniform(.9,1.3),s*R.uniform(.8,1.1),s*R.uniform(.6,.95))
    for v in o.data.vertices:q=v.co.copy();k=1+.34*NZ.noise(q*1.2+of)+.12*NZ.noise(q*3.1+of);cr=NZ.cell(q*2.2+of);v.co=q*(k+.10*cr)
    o.data.materials.append(mat(c,.9,bump=.6,scale=5,col2=c2 or c))
    for q in o.data.polygons:q.use_smooth=False
    return o
H_={0:lambda x,y,L:max(-.2,(pn(x,y,L,.16,1,7,True)-.75)*2.3*cl((y+1)/7,0.12,1)),1:None,2:lambda x,y,L:max(-.2,1.6+pn(x,y,L,.17,5,6)*1.8*cl((y+1)/6,.2,1)),3:lambda x,y,L:max(-.2,(pn(x,y,L,.19,9,7,True)-.62)*3.0*cl((y+1)/7,.12,1)),4:None,5:None}
def mesa(x,y,L):
    v=pn(x,y,L,.17,21,5)*1.2+.25;s=0
    for t,h in((.12,.9),(.42,1.3),(.78,1.1)):s+=h*cl((v-t)/.06)
    return s*cl((y+2)/4,.3,1)+pn(x,y,L,.7,3,5)*.16+pn(x,y,L,2.2,3,3)*.05
def far(i):
    c=W_[i];rs(36);L=24.;hz=lin(c['haze']);A,B,K=lin(c['far']),lin(c['far2']),lin(c['cap']);m=vmat(.95,5 if i!=5 else 3)
    if i==1:hf=lambda x,y:mesa(x,y,L)
    elif i==4:hf=lambda x,y:(lambda v:(3.2*cl((v-.30)/.10)+.5*cl((v-.42)/.2)-.3)*cl((y+3)/5,.4,1)+pn(x,y,L,1.1,3,4)*.10)(pn(x,y*.8,L,.21,33,5)*1.25)
    elif i==5:
        def hf(x,y):
            z=(pn(x,y,L,.2,41,7,True)-.8)*1.0*cl((y+1)/6,.15,1)
            for X,Y,r,h in((-4.5,8,4.6,5.2),(7.5,9,3.4,3.6)):
                d=min(math.hypot(x-X+k*L,(y-Y)) for k in(-1,0,1));z+=h*max(0,1-d/r)**1.35*(1 if d>r*.13 else .0)+ (h*max(0,1-.13)**1.35*.93 if d<=r*.13 else 0)
            return z
    else:hf=lambda x,y:H_[i](x,y,L)
    def cf(x,y,z,sl):
        n=pn(x,y,L,1.3,7,4);f=cl(.10+(y+1)/15*.50-z*.035,.03,.8)
        if i==1:k=cl(.5+.5*sin(z*11+n*1.5));a=mixc(A,B,k*.7+(.3 if sl<.5 else 0))
        elif i in(0,3):sn=cl((z-(1.55 if i==0 else .6)+n*.9)/.5)*cl(1.7-sl*(.75 if i==0 else .55));a=mixc(mixc(A,B,cl(z/3+n*.4)),K,sn)
        elif i==2:a=mixc(mixc(A,B,cl(.5+n)),K,cl(.35+pn(x,y,L,2.6,17,3)*1.4))
        elif i==4:
            a=mixc(K,B,cl(.4+.5*sin(z*9+n))) if sl>.9 else mixc(A,lin('#8fae6a'),cl(.5+n))
            if z<.0:a=lin('#2f7f8e')
        else:
            a=mixc(A,B,cl(.4+n));v=abs(pn(x,y,L,.55,51,3));g=cl((.045-v)/.03)*cl((z-.8)/1.5)
            if g>.02:return mixc(a,lin('#ff8a30'),g),max(f*.5,g*.95),mixc(hz,[2.6,.55,.08],g)
            f*=.8
        return a,f,hz
    field(L,-2.,13.,520,190,hf,cf,m);lights(c)
    if i==4:
        w=mat('#1f6f86',.12,bump=.35,scale=2.2);box((0,5,-.06),(L*3.2,18,.1),w,0)
    e=math.radians(7);ce=Vector((0,0,2.35));cam(ce+Vector((0,-40*cos(e),40*sin(e))),ce,ortho=L*760/2600);bpy.context.scene.camera.data.sensor_fit='HORIZONTAL';bpy.context.scene.camera.data.ortho_scale=L;shot(O+f'far{i}.png',2600,760,True)
def mid(i):
    c=W_[i];rs(36);L=22.;hz=lin(c['haze']);A,B=lin(c['mid']),lin(c['mid2']);m=vmat(.95,9);R=random.Random(i*7+3)
    def hf(x,y):return (.95+pn(x,y,L,.16,61+i,3)*1.5)*cl((y+2.2)/5,.25,1)*(1 if i not in(5,) else .9)+pn(x,y,L,1.2,5,4)*(.05 if i!=5 else .22)
    def cf(x,y,z,sl):
        n=pn(x,y,L,.9,7,4);f=cl(.06+(y+2)/9*.26,0,.5);a=mixc(A,B,cl(.5+n*1.1))
        if i==5:
            v=abs(pn(x,y,L,.45,71,3));g=cl((.03-v)/.02)
            if g>.02:return mixc(a,lin('#ff8a30'),g),max(f,g*.95),mixc(hz,[2.4,.5,.07],g)
        return a,f,hz
    field(L,-2.2,7.,360,130,hf,cf,m);lights(c)
    kinds={0:('b','p'),1:(),2:('b','b'),3:('s','s'),4:('b',),5:('d',)}[i];T=[]
    for k,q in enumerate(kinds):
        if q!='d':o=leaftree(c['leaf'] if q!='s' else (c['leaf'][0],c['leaf'][1],'#f4f8fc'),1,k+1,q if q!='p' else 'p',1500,.10);o.hide_render=True;T.append(o)
        else:o=leaftree(c['leaf'],1,2,'p',160,.03);o.hide_render=True;T.append(o)
    N={0:70,1:0,2:170,3:120,4:26,5:34}[i];k=0
    while k<N:
        x,y=R.uniform(-L/2,L/2),R.uniform(-1.6,6.6)
        if i in(0,4) and pn(x,y,L,.3,81,2)<.02:
            if R.random()<.9:continue
        k+=1;z=hf(x,y)-.04;s=R.uniform(.26,.42)*(1 if i!=3 else .95);o=R.choice(T);r=R.random()*6
        for d in(-1,0,1):q=inst(o,(x+d*L,y,z),s,r);q.hide_render=False
    if i in(1,5,4):
        for k in range(26):
            x,y=R.uniform(-L/2,L/2),R.uniform(-1.8,6);z=hf(x,y);s=R.uniform(.08,.30);o=rk((x,y,z),s,c['mid'] if i!=4 else c['soil2'],k,c['mid2'])
            for d in(-1,1):q=D.objects.new('r',o.data);q.location=(x+d*L,y,z);q.scale=o.scale;bpy.context.collection.objects.link(q)
    if i==1:
        g=mat('#5f7a40',.7,bump=.4,scale=20)
        for k in range(26):
            x,y=R.uniform(-L/2,L/2),R.uniform(-1.6,5);z=hf(x,y);s=R.uniform(.5,1.)
            for d in(-1,0,1):
                X=x+d*L;tube([(X,y,z-.1),(X,y,z+.62*s)],.05*s,g)
                if k%3:tube([(X,y,z+.28*s),(X+.15*s,y,z+.30*s),(X+.16*s,y,z+.5*s)],.035*s,g);tube([(X,y,z+.36*s),(X-.13*s,y,z+.38*s),(X-.14*s,y,z+.54*s)],.032*s,g)
    if i in(0,2,3,4):
        for k in range(3):
            x=-L/2+L*(k+.5)/3+R.uniform(-2,2);y=R.uniform(.2,3);z=hf(x,y);w=mat('#e8dcc4',.8);r=mat('#8a3a28' if i!=3 else '#f4f8fc',.7);g=mat('#ffc870',.5,emit=1.4)
            for d in(-1,0,1):X=x+d*L;box((X,y,z+.10),(.46,.32,.34),w,.01);[box((X,y+s*.10,z+.34),(.54,.26,.03),r,.005,(-s*.72,0,0)) for s in(-1,1)];[box((X+q,y-.165,z+.12),(.07,.01,.09),g,0) for q in(-.12,.12)];box((X+.15,y+.05,z+.42),(.05,.05,.16),mat('#7a6a60',.9),0)
    e=math.radians(9);ce=Vector((0,0,1.35));cam(ce+Vector((0,-40*cos(e),40*sin(e))),ce,ortho=5);q=bpy.context.scene.camera.data;q.sensor_fit='HORIZONTAL';q.ortho_scale=L;shot(O+f'mid{i}.png',2600,620,True)
def strip(i):
    """道の帯 12m。奥の草、わだち、手前の土の切り口"""
    c=W_[i];rs(48);L=12.;R=random.Random(i+5);G1,G2=lin(c['gr'][0]),lin(c['gr'][1]);RD=lin(c['road']);S1,S2=lin(c['soil']),lin(c['soil2']);m=vmat(.95,26)
    def hf(x,y):
        t=pn(x,y,L,.9,3,4)*.05;rut=-.045*(math.exp(-((y+.32)/.10)**2)+math.exp(-((y-.42)/.10)**2));e=cl((abs(y-.05)-.62)/.35);return t*(.35+e)+rut+e*.05-(.10*cl((-y-.80)/.12)**2)
    def cf(x,y,z,sl):
        n=pn(x,y,L,1.6,9,4);e=cl((abs(y-.05)-.60+n*.35)/.22);a=mixc(mixc(RD,S1,.18+.3*cl(n+.3)),RD,.4);a=mixc(a,mixc(S1,RD,.5),.6*(math.exp(-((y+.32)/.10)**2)+math.exp(-((y-.42)/.10)**2)));return mixc(a,mixc(G1,G2,cl(.5+n)),e),0,[0,0,0]
    field(L,-.95,1.7,400,90,hf,cf,m)
    # 切り口
    n=300;k=40;V=[];F=[];X=[-L/2+L*q/n for q in range(n+1)]
    for j in range(k+1):
        z=-.06-1.75*j/k
        for x in X:V.append((x,(-.90 if j==0 else -.95)-.10*cl(j/6)+pn(x,z,L,1.1,13,5)*.16*cl(j/4)-.05*sin(j/k*pi),z+(hf(x,-.90)+.045 if j==0 else 0)))
    for j in range(k):
        for q in range(n):a=j*(n+1)+q;F.append((a,a+n+1,a+n+2,a+1))
    me=D.meshes.new('s');me.from_pydata(V,[],F);C=me.color_attributes.new('c','FLOAT_COLOR','POINT');h=me.color_attributes.new('h','FLOAT_COLOR','POINT')
    for q,v in enumerate(V):t=pn(v[0],v[2],L,2.0,23,4);C.data[q].color=(*mixc(S1,S2,cl(.45+t+.18*sin(v[2]*14+pn(v[0],0,L,.6,2,2)*3))),1);h.data[q].color=(0,0,0,0)
    me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m)
    for d in(-1,0,1):o=D.objects.new('s',me);o.location.x=d*L;bpy.context.collection.objects.link(o)
    def rep(o):
        for d in(-1,1):q=D.objects.new('r',o.data);q.location=(o.location.x+d*L,o.location.y,o.location.z);q.scale=o.scale;q.rotation_euler=o.rotation_euler;bpy.context.collection.objects.link(q)
    for q in range(34):rep(rk((R.uniform(-L/2,L/2),-1.06,R.uniform(-1.6,-.22)),R.uniform(.05,.17),c['soil2'],q+i*40,c['soil']))
    for q in range(12):rep(rk((R.uniform(-L/2,L/2),R.choice([-.86,1.0,1.25]),.03),R.uniform(.04,.10),c['soil2'],q+300,c['road']))
    # 草
    V=[];F=[];I=[];dn={0:5200,1:900,2:3800,3:900,4:4600,5:500}[i];ln={0:.17,1:.15,2:.16,3:.10,4:.20,5:.12}[i]
    for q in range(dn):
        x=R.uniform(-L/2,L/2);y=R.uniform(-1.0,-.66) if R.random()<.5 else R.uniform(.80,1.65);cn=pn(x,y,L,1.3,31,2)
        if cn<-.12 and R.random()<.8:continue
        z=hf(x,max(y,-.95));l=ln*R.uniform(.5,1.35)*(1+cn);a=R.gauss(0,.5);b=R.gauss(-.1 if y<0 else 0,.3);w=.008*(1.4 if i==3 else 1)
        for d in((-1,0,1) if abs(x)>L/2-.5 else(0,)):
            X=x+d*L;s=len(V);V+=[(X-w,y,z),(X+w,y,z),(X+w*.8+a*l*.4,y+b*l*.4,z+l*.6),(X-w*.8+a*l*.4,y+b*l*.4,z+l*.6),(X+a*l,y+b*l,z+l*.95)];F+=[(s,s+1,s+2,s+3),(s+3,s+2,s+4)];k=R.randrange(3);I+=[k,k]
    me=D.meshes.new('g');me.from_pydata(V,[],F);cs=(c['gr'][0],c['gr'][1],c['gr'][1] if i!=0 else '#a4b84a')
    for q in cs:me.materials.append(mat(q,.7))
    for p,k in zip(me.polygons,I):p.material_index=k
    bpy.context.collection.objects.link(D.objects.new('g',me))
    if i==5:
        for q in range(16):x=R.uniform(-L/2,L/2);o=rk((x,-1.03,R.uniform(-1.5,-.3)),R.uniform(.03,.07),'#ff7a20',q+90);o.data.materials[0]=mat('#ff7a28',.5,emit=5);rep(o)
    lights(c);area((0,-9,1),(0,0,-.6),260,9,c['sun'][0]);e=math.radians(13);ce=Vector((0,0,-.45));cam(ce+Vector((0,-30*cos(e),30*sin(e))),ce,ortho=3);q=bpy.context.scene.camera.data;q.sensor_fit='HORIZONTAL';q.ortho_scale=L;shot(O+f'strip{i}.png',1920,480,True)
def props(i):
    c=W_[i]
    def go(n,f,w,h,cz,pp=130):rs(48);f();lights(c);area((-3,-8,5),(0,0,1),240,4,'#fff0dc');spr(O+f'pr{i}{n}.png',w,h,cz,pp,6)
    def cactus():g=mat('#5f8044',.7,bump=.5,scale=14);tube([(0,0,-.1),(0,0,1.9)],.17,g);tube([(0,0,.8),(.48,0,.85),(.52,0,1.5)],.12,g);tube([(0,0,1.05),(-.42,0,1.1),(-.46,0,1.62)],.11,g)
    def dead():o=leaftree(c['leaf'],1,4,'b',60,.03)
    def rocks(s=1):
        for k in range(5):rk((-.7+k*.35,(k%2)*.3,.10+(.25 if k==2 else 0)),(.28+.16*(k==2)+.05*(k%2))*s,c['soil2'],k+i*10,c['soil'])
    if i in(0,2,4):go(0,lambda:leaftree(c['leaf'],1,3,'b',5200,.062),2.9,3.8,1.75);go(1,lambda:leaftree(c['leaf'],.82,8,'b',4600,.062),2.6,3.0,1.35)
    if i==3:go(0,lambda:leaftree((c['leaf'][0],c['leaf'][1],'#f4f8fc'),1,3,'s',7000,.055),2.3,3.6,1.6);go(1,lambda:leaftree((c['leaf'][0],c['leaf'][1],'#f4f8fc'),.72,5,'s',5000,.055),1.8,2.7,1.15)
    if i==1:go(0,cactus,1.6,2.4,1.0);go(1,lambda:rocks(1.5),2.6,1.6,.55)
    if i==5:go(0,dead,2.6,3.2,1.4);go(1,lambda:rocks(1.5),2.6,1.6,.55)
    if i==0:go(2,lambda:[[box((x,0,.40),(.10,.10,.86),mat('#a08058',.8,wood=True,col2='#6e5236'),.01) for x in(-1.2,0,1.2)],[box((0,-.05,z),(2.75,.04,.11),mat('#a08058',.8,wood=True,col2='#6e5236'),.01,(0,r,0)) for z,r in((.32,.01),(.62,-.012))]],3.0,1.2,.42)
    else:go(2,lambda:rocks(.8),1.8,1.1,.32)
def office(i):
    """郵便局。屋根の色だけ土地ごとに変わる"""
    c=W_[i];rs(56);w=mat({0:'#efe4cc',1:'#d8a070',2:'#e6d4b0',3:'#7a5236',4:'#f0ece0',5:'#5a4a48'}[i],.85,bump=.25,scale=9);r=mat({0:'#a8382a',1:'#b0603a',2:'#5a3a2a',3:'#f2f6fa',4:'#2f6a80',5:'#2a2428'}[i],.6,bump=.4,scale=16);d=mat('#b3231a',.35,coat=.6);wd=mat('#5a3a24',.7,wood=True,col2='#3c2616');g=mat('#ffd080',.4,emit=1.8);y=.0
    box((0,.6,.95),(2.6,1.6,1.95),w,.02);[box((0,.6+s*.50,2.22),(3.1,1.30,.10),r,.02,(-s*.62,0,0)) for s in(-1,1)]
    if i!=3:
        for s in(-1,1):
            for k in range(16):box((-1.46+k*.195,.6+s*.50+s*(-.05),2.28),(.05,1.30,.05),r,.01,(-s*.62,0,0))
    for x in(-.85,.85):box((x,-.21,1.12),(.62,.06,.74),wd,.01);box((x,-.235,1.12),(.50,.05,.62),g,0);box((x,-.27,1.12),(.04,.03,.62),wd,0);box((x,-.27,1.12),(.5,.03,.04),wd,0);box((x,-.30,.70),(.74,.20,.07),wd,.01)
    box((0,-.22,.72),(.64,.07,1.46),wd,.01);box((0,-.25,.70),(.52,.06,1.36),d,.02);box((0,-.285,1.02),(.34,.03,.42),g,.005);ball((.19,-.30,.70),(.03,.03,.03),mat('#e0b040',.2,metal=1))
    box((0,-.42,1.78),(1.9,.08,.36),d,.02);Y=mat('#f0c44a',.25,metal=.8);ring((-.10,-.48,1.77),.10,.02,Y,(pi/2,0,0));cyl((.06,-.48,1.81),.055,.12,Y,.004,(0,pi/2,0),r2=.014);tube([(-.10,-.48,1.87),(.04,-.48,1.82)],.016,Y);[box((s*.56,-.47,1.78),(.50,.02,.05),mat('#f4ead0',.5),0) for s in(-1,1)]
    cyl((1.62,-.25,.55),.17,1.0,d,.03);cyl((1.62,-.25,1.10),.20,.10,d,.04);box((1.62,-.43,.86),(.20,.03,.035),mat('#15171c',.5),0);cyl((1.62,-.25,.06),.20,.12,mat('#23262c',.6),.01);box((.9,.9,2.7),(.28,.28,.7),mat('#8a6a5a',.9,bump=.4,scale=10),.01);cyl((-1.75,-.1,1.7),.03,3.4,mat('#d8dce2',.3,metal=1),.003)
    from_=mat('#b3231a',.7);me=[(-1.75+.02*0+k*.08,-.1+.05*sin(k*.9),3.3) for k in range(12)]
    V=[(x,yy,z+q) for q in(0,-.52) for x,yy,z in me];M_=D.meshes.new('f');M_.from_pydata(V,[],[(k,k+1,k+13,k+12) for k in range(11)]);M_.materials.append(from_);M_.polygons.foreach_set('use_smooth',[True]*11);bpy.context.collection.objects.link(D.objects.new('f',M_))
    lights(c);area((-3,-8,5),(0,0,1),320,4,'#fff0dc');spr(O+f'of{i}.png',4.4,3.9,1.75,150,6)
if __name__=="__main__":
  for a in sys.argv[1:]:
    f,i=a.split(':')
    for k in(range(6) if i=='a' else map(int,i.split(','))):dict(far=far,mid=mid,strip=strip,props=props,office=office)[f](k)
