# 特別な石、宝物、岩、鎖、枠
from gem import *
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
F=TTFont('/home/claude/dl/hiero.ttf');GS=F.getGlyphSet();CM=F.getBestCmap()
def contours(ch,n=8):
    p=DecomposingRecordingPen(GS);GS[CM[ch]].draw(p);C=[];c=[]
    for op,a in p.value:
        if op=='moveTo':c=[a[0]]
        elif op=='lineTo':c.append(a[0])
        elif op=='qCurveTo':
            P=[c[-1]];q=list(a)
            for i in range(len(q)-1):
                e=q[i+1] if i==len(q)-2 else((q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2);s=c[-1]
                for k in range(1,n+1):t=k/n;c.append(tuple((1-t)**2*s[j]+2*t*(1-t)*q[i][j]+t*t*e[j] for j in(0,1)))
        elif op=='curveTo':
            s=c[-1];x,y,z=a
            for k in range(1,n+1):t=k/n;c.append(tuple((1-t)**3*s[j]+3*t*(1-t)**2*x[j]+3*t*t*(1-t)*y[j]+t**3*z[j] for j in(0,1)))
        elif op in('closePath','endPath'):C.append(c)
    return [x for x in C if len(x)>2]
def curve(polys,h,b,m,z=0,par=None):
    c=D.curves.new('e','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=h/2;c.bevel_depth=b;c.bevel_resolution=3
    for P in polys:
        s=c.splines.new('POLY');s.points.add(len(P)-1)
        for i,q in enumerate(P):s.points[i].co=(*q,0,1)
        s.use_cyclic_u=True
    o=D.objects.new('e',c);o.location=(0,0,z);bpy.context.collection.objects.link(o);c.materials.append(m);o.parent=par;return o
def cloi(ch,cols,size=1.55,wire=22):
    """七宝: 金の台に色ガラス、金の線"""
    C=contours(ch);P=[Polygon(c).buffer(0) for c in C];lines=None
    for p in sorted(P,key=lambda p:-p.area):lines=p if lines is None else lines.symmetric_difference(p)
    out=unary_union([Polygon(g.exterior) for g in(lines.geoms if hasattr(lines,'geoms') else[lines])]);x0,y0,x1,y1=out.bounds;k=size/max(x1-x0,y1-y0);cx,cy=(x0+x1)/2,(y0+y1)/2;T=lambda r:[((x-cx)*k,(y-cy)*k) for x,y in r.coords[:-1]]
    G_=lambda g:[] if g.is_empty else(list(g.geoms) if hasattr(g,'geoms') else[g]);root=empty();gold=mat('#f0a92c',.22,metal=1);base_=out.buffer(26)
    for g in G_(base_):curve([T(g.exterior)]+[T(i) for i in g.interiors],.16,.035,gold,-.06,root)
    W=lines.buffer(wire*.32)
    for g in G_(W):curve([T(g.exterior)]+[T(i) for i in g.interiors],.07,.018,gold,.07,root)
    fl=out.difference(W).buffer(4)
    for i,g in enumerate(sorted(G_(fl),key=lambda g:-g.area)):
        if g.area<300:continue
        curve([T(g.exterior)]+[T(j) for j in g.interiors],.04,.012,mat(cols[i%len(cols)],.12,coat=1),.045,root)
    return root
def L(e=1,top=0):
    s=base(64,-.1,'Punchy');s.view_settings.view_transform='Khronos PBR Neutral';world('#c8b8a0','#7a5a3a',.75)
    for p,sz,c,en in(((-3.2,3.4,6),1.5,'#fff4e0',430),((3.4,2.6,5),.7,'#ffffff',220),((.4,-4.2,5),1.4,'#ffd9a8',200),((-1.2,2.4,8.6),.5,'#ffffff',60*top)):area(p,(0,0,0),en*e*.8+.01,sz,c)
    cam((0,0,12),(0,0,0),ortho=2.0)
TQ,LP,CN,GR,CR='#16b0a4','#1a3fae','#d8321c','#1f9a4c','#f4e4c0'
def items():
    for n,ch,c in(('scar',0x131a3,[LP,TQ,TQ,CN]),('r0',0x132f9,[LP,CN]),('r1',0x13080,[CR,LP,TQ]),('r2',0x1313f,[LP,TQ,CN,CR]),('r3',0x130e0,[TQ,LP,CN]),('r4',0x131b9,[TQ,GR,CN])):
        L();o=cloi(ch,c,1.66 if n in('r1','scar') else 1.6);o.rotation_euler=(.10,-.10,0);shot(O+n+'.png',224,224,True)
def arrow(rot,n):
    L(1,1);world('#fff0d8','#c89a60',1.15);r=empty();g=mat('#f0a92c',.2,metal=1);t=mat(TQ,.1,coat=1);b=mat(LP,.1,coat=1);c=mat(CN,.08,coat=1)
    for s in(-1,1):
        o=hull([(s*.42,.34,0),(s*.42,-.34,0),(s*.96,0,0),(s*.52,0,.26),(s*.42,.34,-.05),(s*.42,-.34,-.05),(s*.96,0,-.05),(s*.36,0,.1),(s*.36,0,-.05)],g,.02);o.parent=r
    cyl((0,0,0),.15,.9,g,.03,rot=(0,pi/2,0),parent=r);[cyl((x,0,0),.175,.07,m,.015,rot=(0,pi/2,0),parent=r) for x,m in((-.32,b),(-.2,t),(.2,t),(.32,b))];ball((0,0,.10),(.19,.19,.14),c,parent=r);cyl((0,0,.05),.23,.10,g,.03,parent=r)
    r.rotation_euler=(0,0,rot);shot(O+n+'.png',224,224,True)
def fire():
    L(.8,1);world('#fff0d8','#a87848',.9);g=mat('#f0a92c',.2,metal=1);r=empty();m=D.materials.new('f');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.4;nz.inputs['Detail'].default_value=5;nz.inputs['Distortion'].default_value=2.2;cr=n.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=.36;e[0].color=hexc('#5a0600');e[1].position=.66;e[1].color=hexc('#ffd050');q=e.new(.50);q.color=hexc('#ff4a08');l.new(nz.outputs[0],cr.inputs[0]);l.new(cr.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.0;l.new(cr.outputs[0],b.inputs['Base Color']);b.inputs['Coat Weight'].default_value=1;b.inputs['Roughness'].default_value=.1
    ball((0,0,0),(.66,.66,.55),m);ring((0,0,.0),.70,.075,g)
    for k in range(4):
        a=pi/4+k*pi/2;tube([(cos(a)*.70,sin(a)*.70,.02),(cos(a)*.52,sin(a)*.52,.40),(cos(a)*.2,sin(a)*.2,.57)],.045,g);ball((cos(a)*.78,sin(a)*.78,.03),.10,mat(LP,.1,coat=1))
    cyl((0,0,.58),.17,.07,g,.02);ball((0,0,.62),(.10,.10,.07),mat(TQ,.1,coat=1));shot(O+'fire.png',224,224,True)
def disk():
    L(1,1);world('#fff0d8','#c89a60',1.15);g=mat('#f6b030',.18,metal=1);r=empty()
    for k in range(16):
        a=2*pi*k/16;R=.95 if k%2==0 else .80;w=.10;o=hull([(cos(a)*R,sin(a)*R,.0),(cos(a+w)*.55,sin(a+w)*.55,0),(cos(a-w)*.55,sin(a-w)*.55,0),(cos(a+.17)*.5,sin(a+.17)*.5,-.05),(cos(a-.17)*.5,sin(a-.17)*.5,-.05),(cos(a)*.55,sin(a)*.55,.14)],g,.01)
    cyl((0,0,.0),.62,.20,g,.05);cyl((0,0,.08),.53,.14,mat(LP,.1,coat=1),.02)
    for k in range(12):a=2*pi*k/12;ball((cos(a)*.475,sin(a)*.475,.15),.045,g)
    cyl((0,0,.12),.40,.16,g,.03);ball((0,0,.16),(.34,.34,.20),mat('#e01c08',.05,coat=1,emit=.35));shot(O+'disk.png',224,224,True)
def block(h):
    L(.8);R=random.Random(h);m=mat('#d2ab70',.85,bump=.6,scale=5,col2='#b58a52');o=box((0,0,-.1),(1.86,1.86,.5),m,.09);disp(o,(.9,.18),(.05,.03),.03)
    c=contours([0x13416 if False else 0x131f3,0x13080,0x131a3][h-1])
    if h>=2:
        g=mat('#8a5a2c',.35,metal=1,bump=.1,scale=20)
        for s in(-1,1):box((s*.62,0,-.08),(.20,1.92,.54),g,.03);[ball((s*.62,y,.20),.055,g) for y in(-.7,-.25,.25,.7)]
    if h==3:
        for s in(-1,1):box((0,s*.62,-.06),(1.92,.20,.56),mat('#b8792e',.3,metal=1,bump=.1,scale=20),.03)
        cloi(0x131f3,[CN,LP],.62).location=(0,0,.22)
    shot(O+f'bl{h}.png',224,224,True)
def chain():
    L(.9);m=mat('#a86a34',.32,metal=1,bump=.08,scale=30)
    for a in(pi/4,-pi/4):
        for k in range(-5,6):
            d=k*.225;f=k%2;t=[(cos(q)*.155,sin(q)*.085,0) for q in[2*pi*i/16 for i in range(16)]];o=tube(t,.036,m,cyclic=True);o.location=(cos(a)*d,sin(a)*d,.1+(.05 if a<0 else 0));o.rotation_euler=(pi/2.6*f,0,a) if False else (0,0,a);o.scale=(1,1 if not f else .42,1)
    cyl((0,0,.18),.20,.12,m,.03);box((0,-.0,.25),(.05,.16,.03),mat('#1a120c',.6),.01);shot(O+'chain.png',224,224,True)
def frame():
    # 枠: 1マスぶんの辺と角
    for n in('e','c'):
        s=base(64,.1,'Punchy');s.view_settings.view_transform='Khronos PBR Neutral';world('#d8dcea','#5a4634',.6);area((-4,5,8),(0,0,0),900,2,'#fff0d8');area((4,-3,7),(0,0,0),320,2,'#ffe0b8');g=mat('#e8a030',.24,metal=1,bump=.05,scale=12);C=[mat(x,.14,coat=1) for x in(LP,CN,TQ,CR)]
        if n=='e':
            [box((0,y,0),(4,.10,.22),g,.03) for y in(-.32,.32)];box((0,0,-.06),(4,.6,.16),g,0)
            for i in range(-9,10):
                x=i*.25;box((x+.125,0,.02),(.205,.50,.08),C[(i+16)%4],.02)
            cam((0,0,10),(0,0,0),ortho=.8);shot(O+'edge.png',224,179,True)
        else:
            box((0,0,-.02),(.80,.80,.26),g,.05);cloi(0x131f3,[CN,LP],.56).location=(0,0,.10);cam((0,0,10),(0,0,0),ortho=.84);shot(O+'corner.png',188,188,True)
if __name__=='__main__':
    items();arrow(0,'ah');arrow(pi/2,'av');fire();disk();[block(h) for h in(1,2,3)];chain();frame()
