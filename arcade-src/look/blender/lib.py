# まちがいさがしの場面。df() の中だけが、2枚目で変わる
import sys;sys.path.insert(0,'/home/claude/b');sys.path.insert(0,'/home/claude/peak/b')
from pro import *
from math import sin,cos,pi
from contextlib import contextmanager
from mathutils import noise as NZ
import json
from bpy_extras.object_utils import world_to_camera_view as w2c
O='/home/claude/look/b/o/';MODE=[0];REC=[{},{}]
def rs(s=34,exp=.05):base(int(os.environ.get('S',s)),exp,'Medium High Contrast');bpy.context.scene.cycles.max_bounces=5
@contextmanager
def df(n):
    a=set(D.objects);yield MODE[0];bpy.context.view_layer.update();REC[MODE[0]][n]=[o for o in D.objects if o not in a]
def bb(objs,cam_,pad=.012):
    # 頂点をそのまま画面へ写して、絵の上の四角を求める
    import numpy as np
    s=bpy.context.scene;P=[];dg=bpy.context.evaluated_depsgraph_get();fr=[cam_.matrix_world@c for c in cam_.data.view_frame(scene=s)];M=np.array(cam_.matrix_world.inverted());f=[M[:3,:3]@np.array(c)+M[:3,3] for c in fr];ox=max(abs(c[0]) for c in f);oy=max(abs(c[1]) for c in f);oz=abs(f[0][2]);per=cam_.data.type=='PERSP'
    cx=sum(c[0] for c in f)/4;cy=sum(c[1] for c in f)/4;ox=max(c[0] for c in f)-cx;oy=max(c[1] for c in f)-cy
    for o in objs:
        if o.type not in('MESH','CURVE'):continue
        e=o.evaluated_get(dg);me=e.to_mesh()
        if not me or not len(me.vertices):continue
        v=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',v);v=v.reshape(-1,3);W=np.array(o.matrix_world);v=v@W[:3,:3].T+W[:3,3];v=v@M[:3,:3].T+M[:3,3]
        x,y=(v[:,0]/-v[:,2]*oz,v[:,1]/-v[:,2]*oz) if per else (v[:,0],v[:,1]);x=(x-cx)/ox*.5+.5;y=.5-(y-cy)/oy*.5;P.append((x.min(),y.min(),x.max(),y.max()));e.to_mesh_clear()
    if not P:return None
    return[float(min(p[0] for p in P)-pad),float(min(p[1] for p in P)-pad*1.33),float(max(p[2] for p in P)+pad),float(max(p[3] for p in P)+pad*1.33)]
def run(name,fn):
    B=[]
    for m in(0,1):
        MODE[0]=m;REC[m].clear();c=fn();rr=bpy.context.scene.render;rr.resolution_x,rr.resolution_y=1600,1200;bpy.context.view_layer.update();B.append({k:bb(v,c) for k,v in REC[m].items()})
        if not os.environ.get('DRY'):shot(O+f'{name}_{"ab"[m]}.png',1600,1200,False)
    out={}
    for k in B[0]:
        q=[r for r in(B[0][k],B[1].get(k)) if r]
        if q:out[k]=[round(max(0,min(r[0] for r in q)),4),round(max(0,min(r[1] for r in q)),4),round(min(1,max(r[2] for r in q)),4),round(min(1,max(r[3] for r in q)),4)]
    json.dump(out,open(O+name+'.json','w'),ensure_ascii=False);K=list(out);print(name,len(K))
    for i,a in enumerate(K):
        for b in K[i+1:]:
            p,q=out[a],out[b]
            if p[0]<q[2] and q[0]<p[2] and p[1]<q[3] and q[1]<p[3]:print('  かさなる',a,b)
def cm(p=(0,-17,1.6),to=(0,0,.15),h=6.3):d=(Vector(p)-Vector(to)).length;return cam(p,to,lens=36*d/h)
wd=lambda a='#8a5a34',b='#6a3f20',n=2.4:mat(a,.45,wood=True,col2=b,coat=.35,noise=n)
def lit(e=1,key=(-5,-8,7),warm='#ffeed4',top='#dfe8f4',bot='#c8b498',amb=.55):world(top,bot,amb*e);area(key,(0,0,0),1500*e,3,warm);area((6,-7,3),(0,0,0),330*e,4,'#dfe8ff')
def wall(c,c2=None,z0=-4,bump=.12):box((0,1.2,0),(16,.2,10),mat(c,.85,bump=bump,scale=6,col2=c2 or c,noise=1.2),0)
def shelf(z,w=8.2,m=None,d=1.6,t=.16):box((0,.35,z-t/2),(w,d,t),m or wd(),.03)
def book(x,z,w,h,c,c2='#e8c878',d=1.05,tilt=0,y=.25,band=2):
    e=empty((x,y,z),(0,tilt,0));m=mat(c,.55,bump=.15,scale=40,coat=.15);box((0,0,h/2),(w,d,h),m,min(.03,w*.3),parent=e);box((0,.02,h/2),(w*.72,d*.98,h*1.004-.05),mat('#f0e4c8',.8),0,parent=e)
    g=mat(c2,.35,metal=.6)
    for k in range(band):box((0,-d/2-.001,h*(.16+.68*k/max(1,band-1))),(w*1.01,.012,.035),g,0,parent=e)
    if band!=1:box((0,-d/2-.001,h*.52),(w*.62,.012,h*.18),g,.004,parent=e)
    return e
def books(L,x,z):
    for w,h,c in L:book(x+w/2,z,w,h,c);x+=w+.012
    return x
def pot(x,z,r=.36,h=.55,c='#b8623a',y=.1,rim=True):
    e=empty((x,y,z));lathe([(r*.68,0),(r*.74,.03),(r*.96,h*.80),(r*.98,h*.82)]+([(r*1.12,h*.82),(r*1.14,h),(r*1.0,h),(r*.94,h*.88)] if rim else [(r,h),(r*.9,h)]),mat(c,.7,bump=.2,scale=14),parent=e);cyl((0,0,h*.86),r*.92,.05,mat('#3a2618',.95,bump=.8,scale=20),0,parent=e);return e
def leafm(L,w,m,parent,rot,p=(0,0,0),bend=.6,n=10):
    V=[];F=[]
    for i in range(n+1):
        t=i/n;W=w*sin(pi*min(1,t*.93+.05))**.8;z=L*(t-bend*.35*t*t);x=L*bend*t*t*.75
        for j in range(5):u=(j/4-.5)*2;V.append((x+.0,u*W,z+abs(u)*W*.25))
    for i in range(n):
        for j in range(4):q=i*5+j;F.append((q,q+5,q+6,q+1))
    me=D.meshes.new('l');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);o=D.objects.new('l',me);bpy.context.collection.objects.link(o);o.parent=parent;o.location=p;o.rotation_euler=rot;return o
def plant(x,z,kind=0,s=1,c='#b8623a',y=.1,fc='#e85a6a',seed=1):
    r=random.Random(seed);e=pot(x,z,.36*s,.5*s,c,y);h=.46*s;g=[mat(q,.45,coat=.25) for q in('#3f7a34','#5a9440','#2f6a3a')]
    if kind==0:[leafm(r.uniform(.8,1.25)*s,.10*s,r.choice(g),e,(0,r.uniform(.05,.35),r.random()*6.28),(0,0,h),r.uniform(.3,1.0)) for _ in range(17)]
    if kind==1:
        [leafm(r.uniform(.45,.7)*s,.17*s,r.choice(g),e,(0,r.uniform(.4,1.0),i*.9),(0,0,h),.7) for i in range(9)]
        for i in range(6):
            a=i*1.05+.3;q=.26*s*(i>0);X,Y,Z=cos(a)*q,sin(a)*q*.7-.1*s,h+r.uniform(.55,.8)*s;tube([(X*.3,Y*.3,h),(X,Y,Z)],.018*s,g[1],parent=e);[ball((X+cos(b)*.085*s,Y-.02,Z+sin(b)*.085*s),(.075*s,.03*s,.055*s),mat(fc,.5,sss=.3),(0,-b,0),e,20) for b in[j*2*pi/6 for j in range(6)]];ball((X,Y-.05*s,Z),.045*s,mat('#f4c430',.5),parent=e)
    if kind==2:# サボテン
        m=mat('#4a8a4a',.6);b=ball((0,0,h+.42*s),(.24*s,.24*s,.5*s),m,parent=e);[ (tube([(q*.2*s,0,h+.38*s),(q*.44*s,0,h+.42*s),(q*.46*s,0,h+.72*s)],.09*s,m,parent=e)) for q in(-1,1)];[ball((cos(a)*.235*s*sin(t),-.9*.235*s*abs(sin(a))*sin(t)-.01,h+.42*s+cos(t)*.48*s),.012*s,mat('#f8f4e0',.6),parent=e,seg=8) for a in[i*.52 for i in range(12)] for t in(.5,.9,1.3,1.7,2.1)];ball((0,-.05,h+.93*s),(.09*s,.09*s,.06*s),mat(fc,.5,sss=.3),parent=e)
    return e
def jar(x,z,c,r=.3,h=.62,lid='#c8a060',y=.1,fill=.7,g='#dfeef0'):
    e=empty((x,y,z));lathe([(r*.9,0),(r,.04),(r,h*.82),(r*.82,h*.95),(r*.82,h)],mat(g,.05,trans=.92,coat=1,ior=1.2),parent=e);cyl((0,0,h*fill/2+.03),r*.90,h*fill,mat(c,.6,bump=.8,scale=30),.02,parent=e);cyl((0,0,h+.05),r*.9,.13,mat(lid,.4,metal=.3,coat=.4),.025,parent=e);return e
def bottle(x,z,c,h=1.0,r=.17,y=.1,cork='#c89a60',lab=None):
    e=empty((x,y,z));lathe([(r*.9,0),(r,.03),(r,h*.58),(r*.38,h*.78),(r*.36,h*.97),(r*.42,h*.98),(r*.42,h)],mat(c,.08,trans=.55,coat=1,ior=1.3),parent=e);cyl((0,0,h+.03),r*.30,.09,mat(cork,.8),.01,parent=e)
    if lab:cyl((0,0,h*.30),r*1.015,h*.26,mat(lab,.7),0,parent=e)
    return e
def mug(x,z,c,s=1,y=0,side=1,c2=None):
    e=empty((x,y,z));m=mat(c,.2,coat=.9);lathe([(.20*s,0),(.23*s,.03*s),(.25*s,.46*s),(.255*s,.5*s),(.225*s,.5*s),(.21*s,.1*s),(.0+.01,.08*s)],m,parent=e);tube([(side*.23*s,0,.40*s),(side*.42*s,0,.38*s),(side*.42*s,0,.14*s),(side*.22*s,0,.11*s)],.035*s,m,parent=e)
    if c2:ring((0,0,.28*s),.245*s,.022*s,mat(c2,.3,coat=.5),parent=e)
    return e
def clock(x,z,r,c='#8a5a34',hm=(10,10),y=.0,face='#fbf6e8'):
    e=empty((x,y,z),(pi/2,0,0));cyl((0,0,0),r,.16,wd(c) if c[1]=='8' else mat(c,.3,coat=.6),.04,parent=e);cyl((0,0,.09),r*.86,.02,mat(face,.5),0,parent=e);k=mat('#2a1c14',.5);[box((sin(a)*r*.74,cos(a)*r*.74,.105),(.025*r*2,.075*r*(2 if i%3==0 else 1.1),.01),k,0,(0,0,-a),parent=e) for i,a in enumerate([i*pi/6 for i in range(12)])]
    for v,l,w in((hm[0]/12+hm[1]/720,.44,.06),(hm[1]/60,.66,.04)):a=v*2*pi;box((sin(a)*r*l/2,cos(a)*r*l/2,.12),(w*r,r*l,.012),k,.004,(0,0,-a),parent=e)
    cyl((0,0,.125),.05*r,.03,mat('#c89a3c',.3,metal=1),0,parent=e);return e
def frame(x,z,w,h,c='#c89a4a',y=.95,art='sea'):
    e=empty((x,y,z));f=mat(c,.35,metal=.5,coat=.4);[box(p,s,f,.02,parent=e) for p,s in(((0,0,h/2),(w+.12,.1,.12)),((0,0,-h/2),(w+.12,.1,.12)),((-w/2,0,0),(.12,.1,h)),((w/2,0,0),(.12,.1,h)))];box((0,.03,0),(w,.02,h),mat('#f4ecd8',.8),0,parent=e);y_=-.0
    if art=='sea':box((0,y_,-h*.2),(w*.96,.02,h*.55),mat('#3a78a8',.6),0,parent=e);box((0,y_+.01,h*.23),(w*.96,.02,h*.45),mat('#f0c890',.7),0,parent=e);cyl((w*.2,y_-.01,h*.12),h*.11,.02,mat('#e8683a',.6),0,(pi/2,0,0),parent=e)
    if art=='mt':box((0,y_+.012,0),(w*.96,.02,h*.94),mat('#a8cce0',.7),0,parent=e);[extrude([(-w*.32*q,-h*.45),(w*.32*q,-h*.45),(0,h*.30*q)],.012,mat(c_,.7),(X,y_-.004*i,0),.0,(pi/2,0,0),parent=e) for i,(X,q,c_) in enumerate(((-w*.15,1.0,'#5a7a8a'),(w*.18,.75,'#3f6a5a')))]
    if art=='bird':box((0,y_+.012,0),(w*.96,.02,h*.94),mat('#e8dcc0',.8),0,parent=e);ball((0,-.02,-.02*h),(w*.20,.03,h*.16),mat('#3a78b8',.6),(0,.4,0),e);ball((w*.17,-.02,h*.13),(w*.10,.03,h*.09),mat('#3a78b8',.6),parent=e);extrude([(w*.25,h*.15),(w*.36,h*.12),(w*.25,h*.09)],.02,mat('#e8a01c',.6),(0,-.02,0),0,(pi/2,0,0),parent=e);tube([(-w*.4,-.02,-h*.24),(w*.4,-.02,-h*.18)],.02,mat('#6a4428',.8),parent=e)
    if art=='flower':box((0,y_+.012,0),(w*.96,.02,h*.94),mat('#f0dce0',.8),0,parent=e);[ball((cos(a)*w*.17,-.02,sin(a)*w*.17+h*.1),(w*.13,.02,w*.085),mat('#d8486a',.6),(0,-a,0),e) for a in[i*2*pi/6 for i in range(6)]];ball((0,-.03,h*.1),w*.09,mat('#f0b82c',.6),parent=e);tube([(0,-.02,-h*.02),(0,-.02,-h*.42)],.02,mat('#4a7a3a',.7),parent=e)
    return e
def candle(x,z,h=.6,on=True,c='#f4ead4',y=0,hold='#c89a3c'):
    e=empty((x,y,z));g=mat(hold,.25,metal=1);lathe([(.28,0),(.29,.03),(.08,.06),(.07,.14),(.13,.18),(.13,.24),(.1,.24)],g,parent=e);cyl((0,0,.22+h/2),.09,h,mat(c,.5,sss=.4),.015,parent=e);tube([(0,0,.22+h),(0,0,.30+h)],.008,mat('#1a1410',.9),parent=e)
    if on:ball((0,0,.40+h),(.045,.045,.11),mat('#ffc060',.5,emit=9),parent=e)
    return e
def globe(x,z,r=.5,c='#3a78b0',y=.1):
    e=empty((x,y,z));g=mat('#c89a3c',.25,metal=1);lathe([(r*.62,0),(r*.64,.05),(r*.16,.12),(r*.10,.26)],wd(),parent=e);ball((0,0,.26+r*1.05),r,mat(c,.4,coat=.6),parent=e);l=mat('#c8b06a',.6);rr=random.Random(3)
    for i in range(15):
        a=rr.uniform(-1.2,1.2)-pi/2;t=rr.uniform(-.8,.9);ball((cos(a)*cos(t)*r*.955,sin(a)*cos(t)*r*.955,.26+r*1.05+sin(t)*r*.955),(r*rr.uniform(.12,.26),r*.10,r*rr.uniform(.10,.2)),l,(t*0,0,a+pi/2),e,20)
    tube([(sin(t)*r*1.12,0,.26+r*1.05+cos(t)*r*1.12) for t in[i*pi/10 for i in range(11)]],.028,g,parent=e);return e
def lamp(x,z,c='#2f6a4a',h=1.3,y=0,on=True):
    e=empty((x,y,z));g=mat('#c89a3c',.25,metal=1);lathe([(.34,0),(.35,.04),(.08,.10),(.04,.16),(.04,h*.72)],g,parent=e);lathe([(.50,h*.60),(.52,h*.61),(.30,h),(.28,h),(.48,h*.61)],mat(c,.35,coat=.6,emit=0),parent=e)
    if on:ball((0,-.05,h*.64),.13,mat('#ffe0a0',.4,emit=8),parent=e);l=D.lights.new('p','POINT');l.energy=60;l.color=(1,.75,.42);l.shadow_soft_size=.12;o=D.objects.new('p',l);o.location=(x,y-.05,z+h*.60);bpy.context.collection.objects.link(o)
    return e
def bear(x,z,s=1,c='#a8743c',bow='#c8283a',y=0,ry=0):
    e=empty((x,y,z),(0,0,ry),s);m=mat(c,.9,sheen=.8,bump=.6,scale=60);l=mat('#e0bc88',.9,sheen=.8);ball((0,0,.42),(.34,.30,.40),m,parent=e);ball((0,-.18,.42),(.22,.16,.27),l,parent=e);ball((0,-.03,.98),(.31,.28,.28),m,parent=e);ball((0,-.27,.91),(.14,.11,.10),l,parent=e);ball((0,-.375,.95),(.045,.03,.03),mat('#1c1210',.2,coat=1),parent=e)
    for q in(-1,1):ball((q*.22,-.0,1.22),(.11,.07,.11),m,parent=e);ball((q*.22,-.05,1.22),(.065,.04,.065),l,parent=e);ball((q*.11,-.275,1.04),.032,mat('#140c0a',.1,coat=1),parent=e);ball((q*.36,-.10,.52),(.12,.13,.25),m,(0,q*.5,0),e);ball((q*.24,-.30,.13),(.14,.22,.13),m,parent=e);ball((q*.24,-.50,.14),(.09,.03,.09),l,parent=e)
    if bow:[ball((q*.10,-.26,.74),(.11,.05,.075),mat(bow,.5,sheen=.4),(0,q*.3,0),e) for q in(-1,1)];ball((0,-.29,.74),.05,mat(bow,.5),parent=e)
    return e
def cat(x,z,s=1,c='#e8e0d4',y=0,sit=True,col=None,ry=0):
    e=empty((x,y,z),(0,0,ry),s);m=mat(c,.8,sheen=.6);fuse([ball((0,0,.40),(.27,.30,.42)),ball((0,-.06,.90),(.24,.23,.21)),ball((-.13,-.24,.10),(.09,.16,.09)),ball((.13,-.24,.10),(.09,.16,.09))],m,.03,8).parent=e
    for q in(-1,1):extrude([(-.09,0),(.09,0),(q*.03,.19)],.05,m,(q*.13,-.04,1.03),.02,(pi/2,0,0),e);ball((q*.09,-.268,.93),(.033,.02,.045),mat('#2a5a3a',.1,coat=1),parent=e);[tube([(q*.05,-.29,.85),(q*.26,-.28,.87+.03*k)],.004,mat('#ffffff',.6),parent=e) for k in(-1,0,1)]
    ball((0,-.295,.875),(.028,.02,.02),mat('#d87a80',.4),parent=e);tube([(.18,.16,.12),(.42,.05,.08),(.50,-.18,.14),(.38,-.30,.10)],.065,m,parent=e)
    if col:ring((0,-.03,.72),.19,.035,mat(col,.5),parent=e)
    return e
