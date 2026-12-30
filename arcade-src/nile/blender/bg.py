from obj import *
import glob
PH='/home/claude/dl/ph/'
def tnode(n,l,path,sc,cs=True):
    t=n.new('ShaderNodeTexImage');t.image=D.images.load(os.path.abspath(path));t.image.colorspace_settings.name='sRGB' if cs else 'Non-Color';m=n.new('ShaderNodeMapping');m.inputs['Scale'].default_value=sc;c=n.new('ShaderNodeTexCoord');l.new(c.outputs['UV'],m.inputs[0]);l.new(m.outputs[0],t.inputs[0]);return t
def pb(path,name,sc,tint=None,rough=.9,mural=None,msc=(1,1,1),bump=.5):
    m=D.materials.new('w');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];d=glob.glob(PH+path+f'/1k/**/*diff*.jpg',recursive=True)+glob.glob(PH+path+'/1k/**/*diff*',recursive=True);ng=glob.glob(PH+path+'/1k/**/*nor_gl*',recursive=True)
    a=tnode(n,l,d[0],sc);col=a.outputs[0]
    if tint:mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;l.new(col,mx.inputs[6]);mx.inputs[7].default_value=hexc(tint);col=mx.outputs[2]
    nm=n.new('ShaderNodeNormalMap');nt=tnode(n,l,ng[0],sc,False);l.new(nt.outputs[0],nm.inputs['Color']);nm.inputs['Strength'].default_value=.8;nor=nm.outputs[0]
    if mural:
        c=tnode(n,l,f'o/{mural}c.png',msc);k=tnode(n,l,f'o/{mural}a.png',msc,False);h=tnode(n,l,f'o/{mural}h.png',msc,False);nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=9;nz.inputs['Detail'].default_value=9;r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.36;r.inputs[2].default_value=.56;r.inputs[3].default_value=.25;r.inputs[4].default_value=.95;l.new(nz.outputs[0],r.inputs[0]);mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';l.new(k.outputs[0],mu.inputs[0]);l.new(r.outputs[0],mu.inputs[1]);mx=n.new('ShaderNodeMix');mx.data_type='RGBA';l.new(mu.outputs[0],mx.inputs[0]);l.new(col,mx.inputs[6]);l.new(c.outputs[0],mx.inputs[7]);col=mx.outputs[2]
        bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.04;bp.invert=True;l.new(h.outputs[0],bp.inputs['Height']);l.new(nor,bp.inputs['Normal']);nor=bp.outputs[0]
    l.new(col,b.inputs['Base Color']);l.new(nor,b.inputs['Normal']);b.inputs['Roughness'].default_value=rough;return m
def uvcube(o,s):
    me=o.data;u=me.uv_layers.new(name='u') if not me.uv_layers else me.uv_layers[0]
    for p in me.polygons:
        a=max(range(3),key=lambda i:abs(p.normal[i]))
        for i in p.loop_indices:v=me.vertices[me.loops[i].vertex_index].co;q=[v[j]*o.scale[j]+o.location[j] for j in range(3) if j!=a];u.data[i].uv=(q[0]*s,q[1]*s)
def bx(p,s,m,k=.25,bv=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,scale=True);uvcube(o,k);o.data.materials.append(m)
    if bv:q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=2
    return o
def column(x,y,H,r,m,cols):
    """パピルス柱"""
    pr=[(r*1.35,0),(r*1.35,.22),(r*1.05,.26),(r*.92,.5),(r,1.0),(r*.93,H*.70),(r*.86,H*.76)];n=48
    def lat(P,mt,rep=2,vs=.24):
        vs_,F,UV=[],[],[];ln=[0]
        for a,b in zip(P,P[1:]):ln.append(ln[-1]+math.dist(a,b))
        for (R_,z) in P:vs_+=[(cos(2*pi*i/n)*R_,sin(2*pi*i/n)*R_,z) for i in range(n+1)]
        for j in range(len(P)-1):
            for i in range(n):F.append((j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i));UV.append([(i/n*rep,ln[j]*vs),((i+1)/n*rep,ln[j]*vs),((i+1)/n*rep,ln[j+1]*vs),(i/n*rep,ln[j+1]*vs)])
        me=D.meshes.new('l');me.from_pydata(vs_,[],F);u=me.uv_layers.new(name='u')
        for p,q in zip(me.polygons,UV):
            for i,t in zip(p.loop_indices,q):u.data[i].uv=t
        o=D.objects.new('l',me);o.location=(x,y,0);bpy.context.collection.objects.link(o);me.materials.append(mt)
        for p in me.polygons:p.use_smooth=True
        return o
    lat(pr,m);z=H*.76
    for i in range(5):cyl((x,y,z+.05+i*.1),r*.92,.085,cols[i%len(cols)],.02)
    z+=.5;lat([(r*.86,z),(r*.95,z+.2),(r*1.25,z+.6),(r*1.75,z+.95),(r*1.80,z+1.02),(r*1.4,z+1.04)],m,3,.3)
    for k in range(16):
        a=2*pi*k/16;q=[(cos(a)*r*s+x,sin(a)*r*s+y,z+h) for s,h in((.90,.05),(1.0,.25),(1.30,.62),(1.76,.95))];tube(q,.035,cols[k%len(cols)])
    bx((x,y,z+1.25),(r*2.2,r*2.2,.45),m)
def winged(p,s):
    """翼のある太陽"""
    r=empty(p,(pi/2,0,0),s);g=mat('#f0a92c',.24,metal=1);C=[mat(c,.15,coat=1) for c in(LP,TQ,CN)]
    ball((0,0,.12),(.36,.36,.2),mat('#e23a12',.1,coat=1,emit=.3),parent=r);ring((0,0,.08),.38,.05,g,parent=r)
    for s_ in(-1,1):
        for row,(n,L0,L1,y,h) in enumerate(((13,.9,.55,-.02,.0),(10,.62,.40,.10,.05),(7,.4,.28,.2,.1))):
            for i in range(n):
                t=i/(n-1);x=.42+t*(2.35-row*.45);a=-.10-t*1.0;L_=L0+(L1-L0)*(1-t)
                for m,w,z in((g,.105,h),(C[(i+row)%3],.075,h+.03)):
                    o=box((s_*(x+sin(-a)*L_*.5*1),y-cos(a)*L_*.5+.22-t*.05,z),(w*2*.9,L_,.05),m,.025);o.parent=r;o.rotation_euler=(0,0,s_*-a)
        q=[(s_*.36,.22,.12),(s_*1.2,.34,.14),(s_*2.2,.28,.14),(s_*2.95,.1,.1)];tube(q,.07,g,r)
    return r
def glb(path,p,s,rz=0,rx=0):
    a=set(D.objects);bpy.ops.import_scene.gltf(filepath=glob.glob(PH+path+'/1k/*.gltf')[0]);N=[o for o in D.objects if o not in a];r=empty(p,(rx,0,rz),s)
    for o in N:
        if not o.parent:o.parent=r
    return r
def coins(cx,cy,R0,h,n,seed):
    R=random.Random(seed);g=[mat(c,.22,metal=1) for c in('#f0a92c','#e09a24','#ffc250')];ball((cx,cy,-.05),(R0*.86,R0*.7,h*.82),g[1]);me=[]
    for m in g:
        o=cyl((0,0,-50),.09,.022,m,.006);me.append(o)
    for i in range(n):
        a=R.uniform(0,2*pi);d=math.sqrt(R.random())*R0;z=max(0,h*(1-(d/R0)**1.7))+R.uniform(0,.03);o=me[i%3].copy();o.location=(cx+cos(a)*d,cy+sin(a)*d*.8,z);k=.5+d/R0*.5;o.rotation_euler=(R.gauss(0,.35),R.gauss(0,.35)+cos(a)*.4*k,R.uniform(0,6));bpy.context.collection.objects.link(o)
    for i in range(int(n/70)):
        k=list(OUT)[i%6];a=R.uniform(0,2*pi);d=math.sqrt(R.random())*R0*.9;o=hull([(x*.17,y*.17,z*.17) for x,y,z in rings(rnd_(8,.85),8)],mat(OUT[k][1],.05,coat=1,emit=.15),.004);o.location=(cx+cos(a)*d,cy+sin(a)*d*.8,h*(1-(d/R0)**1.7)+.06);o.rotation_euler=(R.gauss(0,.5),R.gauss(0,.5),0)
def bowl_(x,y,z=1.9):
    g=mat('#b87a2c',.32,metal=1,bump=.1,scale=16);lathe([(0,0),(.30,.0),(.34,.05),(.12,.14),(.07,.5),(.09,1.0),(.06,1.5),(.14,z-.28),(.46,z-.06),(.52,z),(.47,z),(.1,z-.16),(0,z-.16)],g,(x,y,0));ball((x,y,z-.04),(.42,.42,.10),mat('#ff7a1e',.9,emit=5));l=D.lights.new('f','POINT');l.energy=170;l.color=(1,.52,.18);l.shadow_soft_size=.25;o=D.objects.new('f',l);o.location=(x,y-.1,z+.45);bpy.context.collection.objects.link(o)
def scene(kind):
    s=base(80 if 'f' in sys.argv else 24,.15,'Medium High Contrast');P=kind=='p';world('#6a7690','#3a2a1c',.5)
    wall=pb('stone4/sandstone_cracks','',(2.2,2.2,2.2),'#ffe9c4',.92,'mu',(.62,.62,1),1.0);plain=pb('stone4/sandstone_cracks','',(1.6,1.6,1.6),'#ffe2b4');cm_=pb('stone4/sandstone_cracks','',(2,1.6,1),'#fff0d0',.9,'co',(1,1,1),1.0);sand=pb('ground1/coast_sand_01','',(1.5,1.5,1),'#ffe0b0')
    cols=[mat(c,.6,bump=.1,scale=20) for c in('#2a62a0','#c4482c','#2f8a5a','#e6ac48')]
    W=7 if P else 17;Hh=11.3 if P else 7.6
    bx((0,4.3,Hh/2),(W+6,.6,Hh+4),wall,.25,0);fl=bx((0,0,-.1),(30,22,.2),sand,.25,0)
    # 上の段: 色の帯と軒
    zt=Hh-1.55;bx((0,3.7,zt+.9),(W+6,.9,1.5),plain);bx((0,3.55,zt+1.75),(W+6,1.5,.34),plain,.25,.1)
    for i in range(-46,47):box((i*.23,3.22,zt+1.36),(.19,.06,.30),cols[i%4],.02)
    for i in range(-46,47):box((i*.23,3.95,1.05),(.19,.10,.16),cols[(i+1)%4],.02)
    bx((0,3.95,.42),(W+6,.24,.9),plain)
    winged((0,3.12,zt+.72),1.0 if P else 1.15)
    for x in((-3.05,3.05) if P else(-7.6,-4.3,4.3,7.6)):column(x,2.6,Hh-1.6,.62 if P else .72,cm_,cols)
    X=2.0 if P else 5.6
    for q in(-1,1):bowl_(q*(1.95 if P else 5.95),1.0 if P else 1.2,2.0 if P else 2.3)
    coins(-X*1.0,-.4 if P else .2,1.15 if P else 1.7,.75 if P else 1.0,900 if 'f' in sys.argv else 200,1);coins(X*1.05,-.2 if P else .4,1.0 if P else 1.5,.55 if P else .8,700 if 'f' in sys.argv else 160,2)
    glb('m-decor-and-art/brass_vase_02',(-X*.55,.9,0),3.0 if P else 3.6,.3);glb('m-decor-and-art/brass_vase_04',(X*.62,1.2,0),3.0 if P else 3.8,1);c=glb('m-decor-and-art/concrete_cat_statue',(X*.98,.9 if P else 1.6,.42),2.5 if P else 3.2,-.35)
    for o in kids(c):
        if o.type=='MESH':o.data.materials.clear();o.data.materials.append(mat('#17181c',.22,coat=.6))
    t=glb('m-containers-and-storage/treasure_chest',(-X*1.0,.8 if P else 1.5,.35),1.5 if P else 1.9,.5)
    # 光
    spot((-9,-7,15),(1.5,4,3.2),30000,.42 if P else .55,'#ffe2ae',.35,.35);area((5,-9,8),(0,2,3),500,6,'#bcd0ff');area((0,-8,3),(0,3,3),160,6,'#ffd2a0');fog((0,-1,6),(26,11,14),.010,'#ffe8c8')
    if P:cam((0,-15,4.85),(0,3,4.95),36*18.4/13.1)
    else:cam((0,-15,2.9),(0,3,3.0),36*18.4/8.4)
    n='f' if 'f' in sys.argv else 't';w,h=(1000,2000) if P else(1800,832);k=1 if n=='f' else .4;shot(O+f'bg{kind}{n}.png',int(w*k),int(h*k),False)
if __name__=='__main__':
    for k in sys.argv[2]:scene(k)
