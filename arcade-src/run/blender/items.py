import sys;sys.argv=sys.argv[:2]+[];O=sys.argv[1];sys.argv=['x'];sys.path.insert(0,'/home/claude/b')
import os;os.chdir('/home/claude/b')
exec(open('/home/claude/run/b/veh.py').read().split('# ---- セダン')[0])
import bpy
def torus(p,R,r,m,rot=(0,0,0)):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=rot,major_segments=32,minor_segments=10);o=bpy.context.object;o.data.materials.append(m);[setattr(f,'use_smooth',True) for f in o.data.polygons];return o
GO=mat('Gold','#ffc233',.22,1,.12);RB=mat('Rubber','#1b1d22',.7);OR=mat('Orange','#ff7a1a',.35,.1);CY=mat('Led','#ffe2a8',.2,0,3)
# コイン
o0=set(D.objects);cyl((0,0,0),.34,.07,GO,(pi/2,0,0),28,.015);torus((0,-.035,0),.27,.028,GO,(pi/2,0,0));torus((0,.035,0),.27,.028,GO,(pi/2,0,0));[box((x,0,z),(.11,.1,.11),GO,.015) for x,z in((-.05,.05),(.05,-.05))];pack('coin',o0)
# マグネット
o0=set(D.objects)
c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=.13;c.bevel_resolution=4;s=c.splines.new('POLY');pts=[(-.3,0,.42),(-.3,0,.0)]+[(-.3*math.cos(a),0,-.3*math.sin(a)) for a in[i*pi/10 for i in range(1,10)]]+[(.3,0,0),(.3,0,.42)];s.points.add(len(pts)-1)
for i,q in enumerate(pts):s.points[i].co=(*q,1)
o=D.objects.new('m',c);bpy.context.collection.objects.link(o);c.materials.append(RD);c.use_fill_caps=True;[cyl((x,0,.5),.14,.2,ME,v=20,b=.02) for x in(-.3,.3)];pack('magnet',o0)
# 得点2倍
o0=set(D.objects);cyl((0,0,0),.5,.16,mat('Gem','#e08a12',.25,.6),(pi/2,0,0),6,.04);torus((0,-.08,0),.42,.03,GO,(pi/2,0,0));[text('x2',(0,s*-.1,0),.52,WH,(pi/2,0,0 if s>0 else pi)) for s in(-1,1)];[setattr(o.data,'extrude',.02) for o in D.objects if o.type=='FONT'];pack('double',o0)
# スプリングシューズ
o0=set(D.objects)
for s in(-1,1):
    x=s*.2;box((x,-.06,.13),(.2,.56,.16),mat('Shoe','#2fae74',.45),.06,top=(.18,.42,0,.05));box((x,.12,.3),(.19,.22,.26),M['Shoe'],.05);box((x,-.05,.03),(.23,.62,.07),WH,.03);[box((x,-.12+i*.07,.23),(.13,.02,.02),WH,.005) for i in range(3)];[torus((x,.0,-.05-i*.06),.09,.018,ME) for i in range(4)];box((x,0,-.3),(.22,.5,.04),RB,.02)
pack('shoes',o0)
# ドローン
o0=set(D.objects);box((0,0,0),(.62,.86,.22),mat('Shell','#e8eaee',.3,.2),.09,top=(.48,.62));box((0,0,-.1),(.5,.7,.1),RB,.04);cyl((0,-.42,-.03),.1,.1,RB,(pi/2,0,0),20,.02);cyl((0,-.48,-.03),.06,.03,GL,(pi/2,0,0),16)
for x in(-1,1):
    for y in(-1,1):box((x*.5,y*.48,.02),(.62,.09,.07),RB,.02,(0,0,x*y*.75));cyl((x*.72,y*.68,.08),.09,.16,M['Shell'],v=18,b=.02);torus((x*.72,y*.68,.12),.4,.025,RB);cyl((x*.72,y*.68,.05),.03,.02,TL if y>0 else mat('Go','#38d878',.3,0,2.5));[box((x*.72,y*.68,.18),(.74,.06,.012),RB,.003,(0,0,k*pi/2+x)) for k in(0,1)]
box((0,0,-.3),(.7,.05,.05),RB,.02);[box((s*.3,0,-.2),(.04,.04,.2),RB,.01) for s in(-1,1)];pack('drone',o0)
# ボード
o0=set(D.objects);box((0,0,0),(.44,1.5,.07),mat('Deck','#c3271c',.3,.3),.03);[box((0,s*.86,.055),(.42,.36,.06),M['Deck'],.03,(s*.4,0,0)) for s in(-1,1)];box((0,0,.04),(.36,1.3,.015),RB,.005);[box((s*.2,0,-.05),(.04,1.2,.03),CY,.01) for s in(-1,1)];[cyl((0,s*.45,-.09),.13,.09,ME,v=20,b=.02) for s in(-1,1)];[cyl((0,s*.45,-.14),.1,.02,mat('Jet','#7fc4ff',.2,0,4),v=20) for s in(-1,1)];pack('board',o0)
# 文字札
for ch in'LAPBIT':
    if any(o.name=='L_'+ch for o in OUT):continue
    o0=set(D.objects);box((0,0,0),(.8,.12,.8),mat('Navy','#222c45',.3,.3),.08);box((0,0,0),(.9,.07,.9),GO,.1);[text(ch,(0,s*-.07,0),.7,mat('Ivory','#fdf8ec',.4,0,.4),(pi/2,0,0 if s>0 else pi)) for s in(-1,1)];pack('L_'+ch,o0)
# 壁走り用の工事壁(1枚4m)
o0=set(D.objects);box((0,0,2.0),(.14,4.0,4.0),mat('Panel','#2b5f8c',.5,.2),.02)
for i in range(9):box((-.0,-1.9+i*.475,2.0),(.2,.05,3.9),M['Panel'],.01)
box((0,0,3.98),(.24,4.0,.1),ME,.02);box((0,0,.08),(.3,4.0,.16),CO,.02);[box((s*.105,0,1.05),(.01,4.0,.34),YE,0) for s in(-1,1)];[box((s*.112,-1.75+i*.5,1.05),(.01,.2,.32),BL,0,(.6,0,0)) for s in(-1,1) for i in range(8)];[box((s*.106,0,2.7),(.01,2.6,.9),WH,.0) for s in(-1,1)];[text('KEEP MOVING',(s*.115,0,2.7),.42,RD,(pi/2,0,s*pi/2)) for s in(-1,1)];pack('panel',o0)
bpy.ops.object.select_all(action='DESELECT')
for o in OUT:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=O,export_format='GLB',use_selection=True,export_animations=False,export_yup=True,export_texcoords=False);print('SIZE',os.path.getsize(O)//1024)
