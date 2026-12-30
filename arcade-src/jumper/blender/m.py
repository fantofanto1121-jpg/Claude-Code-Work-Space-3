f=open('/home/claude/flappy/b/m.py').read();exec(f.split('# 柱:')[0]);exec('for i in range(3):\n    bpy.ops.mesh.primitive_ico'+f.split('for i in range(3):\n    bpy.ops.mesh.primitive_ico')[1].split("ST=mt(")[0])
exec('def cy('+f.split('def cy(')[1].split('# ジェットパック')[0])
exec('def boards('+src.split('def boards(')[1].split('L=[];B=.84')[0])
ST=mt('Steel','#8d939a',.38,1);DK=mt('Dark','#2b2c30',.55,.8);RD=mt('Red','#b8341c',.4,.3);BR=mt('Brass','#d09a3e',.28,1)
z0=(0,0,0)
# 足場の岩。上の面が z=0、下はすぼまる
for q in range(3):
    o=cube(f'slab{q}',(1.9,1.25,.50),11);h=Vector((.95,.625,.25))
    for v in o.data.vertices:
        i=Vector([max(-h[k]+.07,min(h[k]-.07,v.co[k])) for k in range(3)]);d=v.co-i
        if d.length>1e-6:v.co=i+d.normalized()*.07
        t=(.25-v.co.z)/.5;n_=noise.noise(Vector((v.co.x*1.6+q*7,v.co.y*1.6,q)));k=1-t*t*(.42+n_*.25);v.co.x*=k;v.co.y*=k;v.co.z-=t*(.10+abs(noise.noise(Vector((v.co.x*2.3+q*3,v.co.y*2.3,4))))*.55)*(1-abs(v.co.x)*.6)
        a=math.atan2(v.co.y/.625,v.co.x/.95);v.co.x*=1+.05*math.sin(a*3+q*2);v.co.y*=1+.06*math.sin(a*4+q)
    rough(o,.028,2.4,q*5);o.location.z=-.25;boxuv(o,.55);smooth(o)
random.seed(3);L=[]
for i in range(5):L.append(((1.86,.215,.07),(0,(i-2)*.225,-.035),z0))
for x in(-.62,.62):L.append(((.15,1.12,.10),(x,0,-.12),z0))
o=boards('plank',L)
L=[((.62,.2,.05),(-.55+.04*i,(i-2)*.225,-.05-.02*(i%2)),(.05*(i-2),.04*(i%3-1),.05*(i-2))) for i in range(5)]+[((.70,.2,.05),(.35-.05*(i%3),(i-2)*.225,-.05),(0,.10*(i%2),-.04*(i-2))) for i in range(5)]+[((1.6,.10,.07),(0,.3,-.12),z0)]
boards('rot',L);boards('shard0',[((.14,.55,.035),(0,0,0),z0)])
L=[bx((s*.86,0,-.05),(.09,1.22,.16),DK,.015) for s in(-1,1)]+[tor((s*.86,0,.09),.07,.02,DK,(math.pi/2,0,0)) for s in(-1,1)];join(L,'iron')
L=[]
for i in range(8):
    o=tor((0,0,i*.25+.12),.085,.022,DK,(math.pi/2,0,math.pi/2*(i%2)));o.scale=(1,1,1);o.scale.y=1.7 if 0 else 1;L.append(o)
    for v in o.data.vertices:v.co.y*=1.75
join(L,'chain')
c=D.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=.042;c.bevel_resolution=3;s=c.splines.new('POLY');N=80;s.points.add(N-1)
for i in range(N):a=i/N*math.tau*4.2;s.points[i].co=(.24*math.cos(a),.24*math.sin(a),.04+i/N*.40,1)
o=D.objects.new('c',c);C.scene.collection.objects.link(o);act(o);bpy.ops.object.convert(target='MESH');o=C.object;o.data.materials.clear();o.data.materials.append(ST);bpy.ops.object.shade_smooth()
join([o,cy((0,0,.03),.34,.06,DK,b=.01),cy((0,0,.47),.36,.07,RD,b=.015),cy((0,0,.508),.26,.012,BR)],'spring')
L=[rb('q',(.26,.20,.26),(.42*math.cos(a),.42*math.sin(a),.05),3,.03,.05,i) for i,a in enumerate([k*math.tau/9 for k in range(9)])];o=join(L,'vent');boxuv(o,.6);smooth(o)
# 坑道の木組み
L=[((.34,.34,8),(-1,0,0),z0)];o=boards('post',[((.36,.34,4.2),(0,0,0),z0)]);o=boards('beam',[((5,.34,.36),(0,0,0),z0)])
# 垂れ下がる岩
for q in range(2):
    bpy.ops.mesh.primitive_cone_add(vertices=18,radius1=.5,radius2=.02,depth=2.4,location=(0,0,0),rotation=(math.pi,0,0));o=C.object;bpy.ops.object.transform_apply(rotation=True);o.name=o.data.name=f'stal{q}';mod(o,'TRIANGULATE');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.subdivide(number_cuts=4);bpy.ops.object.mode_set(mode='OBJECT')
    for v in o.data.vertices:
        t=max(0,(v.co.z+1.2)/2.4);k=(t**1.7+.06)/(t+.06);v.co.x*=k;v.co.y*=k*(1.2 if q else .9)
    rough(o,.07,1.7,q*9);o.location.z=-1.2;boxuv(o,.5);smooth(o)
CR=mt('Crystal','#e58a3a',.08,.0);random.seed(9);L=[]
for i in range(9):
    a=random.random()*math.tau;h=random.uniform(.5,1.7);r=random.uniform(.09,.2);t=random.uniform(.1,.65);o=cy((0,0,h/2),r,h,CR,v=6);p=cy((0,0,h+r*.8),r,r*1.6,CR,r2=.0,v=6)
    for w in(o,p):
        for f_ in w.data.polygons:f_.use_smooth=False
        w.data.update()
    act(o);p.select_set(True);bpy.ops.object.join();o=C.object;C.scene.cursor.location=(0,0,0);bpy.ops.object.origin_set(type='ORIGIN_CURSOR');o.rotation_euler=(math.sin(a)*t,-math.cos(a)*t,a);o.location=(math.cos(a)*t*.35,math.sin(a)*t*.35,-.1);L.append(o)
join(L,'crystal')
GLW=D.materials.new('Glow');GLW.use_nodes=True;b=GLW.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(1,.6,.25,1);b.inputs['Emission Color'].default_value=(1,.5,.16,1);b.inputs['Emission Strength'].default_value=4
join([cy((0,0,.0),.13,.05,DK),cy((0,0,.17),.085,.28,GLW),cy((0,0,.34),.15,.05,DK),cy((0,0,.41),.10,.1,DK,None or(0,0,0),.03),tor((0,0,.52),.08,.014,DK,(math.pi/2,0,0))]+[cy((.115*math.cos(a),.115*math.sin(a),.17),.010,.32,DK,v=6) for a in(0,1.57,3.14,4.71)],'lamp')
for f,n,t,s,a,kp in(('m-nature-3/namaqualand_cliff_01','cliff',5200,8,0,None),('m-nature-5/rock_face_01','face',3600,5,0,None),('m-nature-5/rock_face_02','face2',3600,4,0,None),('nature/boulder_01','boulder',1200,1.1,0,None)):
    subprocess.run(['git','-C',P+f.split('/')[0],'checkout','-q','HEAD','--',f.split('/')[1]+'/1k']) if 0 else __import__('subprocess').run(['git','-C',P+f.split('/')[0],'checkout','-q','HEAD','--',f.split('/')[1]+'/1k']);imp(f,n,t,None,0,s,a)
for n in('cliff','face','face2','boulder'):print(n,[round(x,2) for x in D.objects[n].dimensions])
bpy.ops.export_scene.gltf(filepath='pub/m/shaft.glb',export_format='GLB',export_yup=True,export_animations=False,export_image_format='JPEG')
