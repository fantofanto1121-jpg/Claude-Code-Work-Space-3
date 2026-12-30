import sys;sys.path.insert(0,'/home/claude/b')
from pro import *
import bmesh
from math import cos,sin,pi
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
O='/home/claude/nile/b/o/'
def sm(t=0):
    bpy.context.scene.view_settings.view_transform='AgX'
def lights(k=1):
    world('#b9c4d8','#4a3a30',.55)
    for p,s,c,e in(((-3.2,3.4,6),1.3,'#fff4e0',430),((3.6,2.2,5),.7,'#ffffff',260),((0,-4.2,5),1.6,'#ffd9a8',240),((-4.4,-1.2,3.2),.8,'#dfeaff',200),((4.4,-2,3),.8,'#ffe9c8',180),((0,0,9),.5,'#ffffff',160)):area(p,(0,0,0),e*k,s,c)
def glass(c,ior=1.75,dens=0):
    m=D.materials.new('g');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=hexc(c);b.inputs['Transmission Weight'].default_value=.86;b.inputs['IOR'].default_value=ior;b.inputs['Roughness'].default_value=.02;b.inputs['Coat Weight'].default_value=1;b.inputs['Coat Roughness'].default_value=.02
    b.inputs['Emission Color'].default_value=hexc(c);b.inputs['Emission Strength'].default_value=.10;return m
def rings(fn,N,tb=.56,h=.36,mid=.80,ph=.62,keel=0):
    P=[]
    for k in range(N):
        a=2*pi*k/N+fn.ph;b=a+pi/N;r,q=fn(a),fn(b)
        P+=[(cos(a)*r,sin(a)*r,0),(cos(a)*r,sin(a)*r,-.05),(cos(b)*q*tb,sin(b)*q*tb,h),(cos(a)*r*mid,sin(a)*r*mid,h*.60)]
        P+=[(cos(b)*q*.55,sin(b)*q*.55,-ph*.55)]
    P.append((0,0,-ph));return P
def poly(V,tb=.55,h=.34,ph=.55,steps=2):
    """多角形の段カット"""
    P=[];cx=sum(v[0] for v in V)/len(V);cy=sum(v[1] for v in V)/len(V)
    for s,z in((1,0),(1,-.06),((1+tb)/2+.10,h*.62),(tb,h),(.66,-ph*.55),(.10,-ph)):P+=[(cx+(x-cx)*s,cy+(y-cy)*s,z) for x,y in V]
    return P
def hull(P,m,bv=.012):
    bm=bmesh.new();[bm.verts.new(p) for p in P];bmesh.ops.convex_hull(bm,input=bm.verts);bmesh.ops.dissolve_limit(bm,angle_limit=.03,verts=bm.verts,edges=bm.edges);[bm.verts.remove(v) for v in[v for v in bm.verts if not v.link_faces]];me=D.meshes.new('h');bm.to_mesh(me);o=D.objects.new('h',me);bpy.context.collection.objects.link(o);o.data.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=2;return o
def rnd_(N,r,ph=0):
    f=lambda a:r;f.ph=ph;return f
def ngon(n,r,ph,sx=1,sy=1,cut=.18):
    V=[(cos(ph+2*pi*k/n)*r*sx,sin(ph+2*pi*k/n)*r*sy) for k in range(n)];R=[]
    for i,v in enumerate(V):
        p,q=V[i-1],V[(i+1)%n];R+=[(v[0]+(p[0]-v[0])*cut,v[1]+(p[1]-v[1])*cut),(v[0]+(q[0]-v[0])*cut,v[1]+(q[1]-v[1])*cut)]
    return R
def pear():
    V=[]
    for k in range(16):
        a=2*pi*k/16;x=cos(a)*.62;y=sin(a)*.62-.14
        if y>.05:t=(y-.05)/.43;x*=1-.62*t;y+=t*.42
        V.append((x,y))
    return V
G={'ruby':('#ff1420',lambda:rings(rnd_(8,.78,pi/8),8)),
'emer':('#06c04e',lambda:poly([(-.40,-.76),(.40,-.76),(.60,-.56),(.60,.56),(.40,.76),(-.40,.76),(-.60,.56),(-.60,-.56)],.52)),
'sapp':('#1450ff',lambda:poly(ngon(5,.86,pi/2,cut=.14),.52)),
'topa':('#ff9408',lambda:poly(ngon(3,1.02,-pi/2,cut=.17),.46)),
'amet':('#a326f2',lambda:poly(pear(),.5)),
'diam':('#d9f4ff',lambda:poly(ngon(4,.95,0,.86,1.0,cut=.10),.5))}
def foil(c):
    m=mat(c,.12,metal=1);return m
OUT={'ruby':([(cos(pi/8+2*pi*k/8)*.78,sin(pi/8+2*pi*k/8)*.78) for k in range(8)],'#ff0a1e','#ff5a40'),
'emer':([(-.40,-.76),(.40,-.76),(.60,-.56),(.60,.56),(.40,.76),(-.40,.76),(-.60,.56),(-.60,-.56)],'#14d060','#a0ff90'),
'sapp':(ngon(5,.86,pi/2,cut=.14),'#1450ff','#70c8ff'),
'topa':(ngon(3,1.04,-pi/2,cut=.17),'#ffb400','#ffe860'),
'amet':(pear(),'#b030ff','#ff90ea'),
'diam':(ngon(4,.95,0,.86,1.0,cut=.10),'#e4f6ff','#ffffff')}
def tess(V,n):
    R=[]
    for i,v in enumerate(V):
        q=V[(i+1)%len(V)];L=math.dist(v,q);k=max(1,round(L/n))
        for j in range(k):R.append((v[0]+(q[0]-v[0])*j/k,v[1]+(q[1]-v[1])*j/k))
    return R
def bowl(V,m,d=.62):
    """箔の底。細かい面が光を散らす"""
    V=tess(V,.30);n=len(V);cx=sum(v[0] for v in V)/n;cy=sum(v[1] for v in V)/n;R=random.Random(4);lv=[(1,-.02),(.72,-.30),(.42,-.44),(.16,-.60)];me=[];F=[]
    for j,(s,z) in enumerate(lv):
        for i in range(n):
            p,q=V[i],V[(i+1)%n];t=.5*(j%2);x=p[0]+(q[0]-p[0])*t;y=p[1]+(q[1]-p[1])*t;me.append((cx+(x-cx)*s,cy+(y-cy)*s,z*d/.6+(R.uniform(-.05,.05) if j else 0)))
    me.append((cx,cy,-d-.02))
    for j in range(3):
        for i in range(n):
            a,b,c,e=j*n+i,j*n+(i+1)%n,(j+1)*n+i,(j+1)*n+(i+1)%n
            F+=[(a,b,c),(b,e,c)] if j%2==0 else [(a,b,e),(a,e,c)]
    F+=[(3*n+i,3*n+(i+1)%n,4*n) for i in range(n)]
    M=D.meshes.new('b');M.from_pydata(me,[],F);o=D.objects.new('b',M);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def crown(V,m,tb=.60,h=.30):
    cx=sum(v[0] for v in V)/len(V);cy=sum(v[1] for v in V)/len(V);T=tess(V,.34);n=len(T);P=[(x,y,0) for x,y in V]+[(x,y,-.05) for x,y in V]
    for i in range(n):
        p,q=T[i],T[(i+1)%n];x,y=(p[0]+q[0])/2,(p[1]+q[1])/2;P.append((cx+(x-cx)*.86,cy+(y-cy)*.86,h*.55));P.append((cx+(p[0]-cx)*tb,cy+(p[1]-cy)*tb,h))
    return hull(P,m,.008)
def gem(k,ks=range(12),S=192):
    s=base(64,.35,'Punchy');s.view_settings.view_transform='Khronos PBR Neutral';world('#cfd8e8','#2a2420',.35)
    for p,sz,c,e in(((-3.2,3.4,6),1.5,'#fff4e0',620),((3.4,2.6,5),.7,'#ffffff',360),((.4,-4.2,5),1.4,'#ffd9a8',330),((-4.4,-1.6,3.6),.8,'#dfeaff',300),((4.4,-2,3.4),.8,'#ffe9c8',280),((0,.6,9),.7,'#ffffff',260),((1.6,1.0,8),.4,'#ffffff',170),((-1.8,-1.4,8),.4,'#ffffff',170)):area(p,(0,0,0),e,sz,c)
    V,c1,c2=OUT[k];r=empty();a=bowl(V,foil(c1));a.parent=r;g=D.materials.new('g');g.use_nodes=True;b=g.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=hexc(c2);b.inputs['Transmission Weight'].default_value=1;b.inputs['IOR'].default_value=1.55;b.inputs['Roughness'].default_value=.0
    o=crown(V,g);o.parent=r

    cam((0,0,12),(0,0,0),ortho=2.0)
    for i in ks:
        a=2*pi*i/12;r.rotation_euler=(cos(a)*.13,sin(a)*.26,0);shot(O+f'{k}{i:02d}.png',S,S,True)
if __name__=='__main__':
    if sys.argv[1]=='t':
        for k in G:gem(k,[2])
    else:
        for k in sys.argv[1:]:gem(k)
