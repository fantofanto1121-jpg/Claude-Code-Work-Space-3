f=open('/home/claude/flappy/b/m.py').read();exec(f.split('# 柱:')[0]);exec('def cy('+f.split('def cy(')[1].split('# ジェットパック')[0]);exec('def mt('+f.split('def mt(')[1].split('ST=mt(')[0])
import subprocess
GD=mt('Gold','#e0ae48',.22,1);WX=mt('Wax','#f4ead2',.45,0);DK=mt('Dark','#1d1a18',.8,0);CR=mt('Crystal','#dfe8f2',.05,0)
# 燭台(5本)
L=[cy((0,0,.05),.34,.10,GD,b=.02,v=28),cy((0,0,.14),.22,.10,GD,b=.02),cy((0,0,1.05),.055,1.8,GD),sp((0,0,.55),.13,GD),sp((0,0,1.25),.10,GD),sp((0,0,1.75),.12,GD)]
for i in range(5):
    x=(i-2)*.36;z=2.05-abs(i-2)*.10
    if i!=2:
        for q in range(9):
            t0,t1=q/9,(q+1)/9;P0=(x*t0,0,1.65-.28*math.sin(t0*math.pi)*1.0+(z-1.75)*t0);P1=(x*t1,0,1.65-.28*math.sin(t1*math.pi)+(z-1.75)*t1);d=Vector(P1)-Vector(P0);o=cy([(a+b)/2 for a,b in zip(P0,P1)],.032,d.length*1.15,GD,v=8);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();L.append(o)
    L+=[cy((x,0,z),.11,.05,GD,b=.01),cy((x,0,z+.05),.07,.08,GD),cy((x,0,z+.32),.052,.50,WX,v=14),cy((x,0,z+.59),.007,.06,DK,v=6)]
join(L,'cand')
# 舞台の額縁の柱
L=[cy((0,0,.15),.62,.30,GD,b=.03,v=32),cy((0,0,.42),.52,.24,GD,b=.05,v=32),cy((0,0,4.4),.40,7.8,mt('Shaft','#f2ead8',.30,0),r2=.34,v=40),cy((0,0,8.35),.50,.2,GD,b=.05,v=32),bx((0,0,8.62),(1.25,1.25,.34),GD,.04)]
for i in range(16):
    a=i*math.pi/8;L.append(cy((.385*math.cos(a),.385*math.sin(a),4.3),.026,7.3,GD,v=6))
join(L,'col')
# シャンデリア
L=[cy((0,0,1.6),.03,2.4,GD,v=8),sp((0,0,.3),.20,GD),sp((0,0,-.25),.12,GD)]
for R,n,z in((1.0,12,0),(.6,8,.42)):
    L.append(tor((0,0,z),R,.035,GD))
    for i in range(n):
        a=i*math.tau/n;x,y_=R*math.cos(a),R*math.sin(a);L+=[cy((x,y_,z+.06),.05,.05,GD,v=10),cy((x,y_,z+.2),.03,.24,WX,v=10),sp((x,y_,z-.13),.05,CR,(1,1,1.7)),sp((x*.86,y_*.86,z-.30),.04,CR,(1,1,1.7))]
o=join(L,'chan')
imp('m-decor-and-art/marble_bust_01','bust',5000,None,0,1.15,0);imp('m-decor-and-art/brass_vase_03','vase',2600,None,0,1.0,0)
subprocess.run(['git','-C',P+'m-decor-and-art','checkout','-q','HEAD','--','brass_vase_03/1k'])
bpy.ops.export_scene.gltf(filepath='pub/m/hall.glb',export_format='GLB',export_yup=True,export_animations=False,export_image_format='JPEG')
for n in('cand','col','chan'):print(n,sum(len(p.vertices)-2 for p in D.objects[n].data.polygons))
