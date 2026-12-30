# 石のかけらと発掘現場
import sys;sys.path.insert(0,'/home/claude/b');sys.path.insert(0,'/home/claude/peak/b')
from pro import *
from math import sin,cos,pi
from mathutils import noise as NZ
from land import rk
O='/home/claude/tess/b/o/'
def top(path,w,h,cx=0,cy=0,ppu=100,clear=True):
    c=cam((cx,cy,20),(cx,cy,0),ortho=h);c.rotation_euler=(0,0,0);shot(path,round(w*ppu),round(h*ppu),clear)
def tess(i):
    base(int(os.environ.get('S','64')),.0,'Medium High Contrast');R=random.Random(i*7+1);m=mat('#e6e0d6',.55,bump=.35,scale=5,col2='#cfc8bc',coat=.15);n=26;h=.30
    V=[];F=[]
    # ふちが少し欠けた四角の石
    def ed(a):
        c,s=cos(a),sin(a);k=.47/max(abs(c),abs(s));k=min(k,.60);k*=1-.045*max(0,NZ.noise(Vector((c*2.2+i*9,s*2.2,i)))+.15)-.02*NZ.noise(Vector((c*7+i*3,s*7,i)));return c*k,s*k
    N=96;P=[ed(j/N*2*pi) for j in range(N)];rings=[(1,-.2),(1,h*.55),(.985,h*.80),(.955,h*.95),(.90,h),(.6,h),(.3,h)]
    for r,z in rings:
        for x,y in P:V.append((x*r,y*r,z+(.022*NZ.fractal(Vector((x*r*3+i,y*r*3,i*2.)),1,2,4) if z>h*.7 else 0)+(x*R.uniform(.02,.02)+y*.01)*(1 if z>0 else 0)))
    for j in range(len(rings)-1):
        for q in range(N):F.append((j*N+q,j*N+(q+1)%N,(j+1)*N+(q+1)%N,(j+1)*N+q))
    F.append(tuple((len(rings)-1)*N+q for q in range(N)));me=D.meshes.new('t');me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(m);bpy.context.collection.objects.link(D.objects.new('t',me))
    world('#e8ecf0','#b0a898',.65);area((-3,3,5),(0,0,0),260,2,'#fff4e0');top(O+f't{i}.png',1.04,1.04,0,0,250)
def dig():
    s=base(int(os.environ.get('S','40')),.05,'Medium High Contrast');s.cycles.max_bounces=4;R=random.Random(5)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=360,y_subdivisions=360,size=16);g=bpy.context.object
    for v in g.data.vertices:
        x,y=v.co.x,v.co.y;d=max(abs(x)/3.6,abs(y)/6.6);e=max(0,min(1,(d-.96)/.16));v.co.z=(e*e*(3-2*e))*.75+NZ.fractal(Vector((x*.7,y*.7,1)),1,2,5)*(.05+.16*e)+NZ.noise(Vector((x*6,y*6,2)))*.012
    g.data.materials.append(mat('#c8a470',.95,bump=.5,scale=16,col2='#a88452'))
    for p in g.data.polygons:p.use_smooth=True
    for i in range(130):
        x,y=R.uniform(-8,8),R.uniform(-8,8)
        if abs(x)<3.7 and abs(y)<6.7:continue
        rk((x,y,.72),R.uniform(.05,.24),R.choice(['#b89464','#a08054','#8a7454']),i,'#d0b080')
    # 古い床の残り(ふちに沿って)
    cs=['#b03a28','#f0e6d0','#2a2220','#3a6ea8','#e0b040','#6a8a3a'];M=[mat(c,.5,bump=.2,scale=9,coat=.15) for c in cs]
    for i in range(1500):
        x,y=round(R.uniform(-3.5,3.5)/.17)*.17,round(R.uniform(-6.5,6.5)/.17)*.17;e=max(abs(x)/3.5,abs(y)/6.5)
        if e<.90 or R.random()<.25:continue
        k=int(round((e-.90)*30));box((x,y,.045),(.15,.15,.06),M[(1,2,0,1)[min(3,k)]],.012,(0,0,R.gauss(0,.05)))
    # はけ、こて、つぼのかけら、ひも
    W=mat('#a8703c',.5,wood=True,col2='#7a4a24',coat=.4);I=mat('#b8bcc0',.3,metal=1,bump=.1,scale=30);H=mat('#e8d8b0',.8)
    b=empty((-5.6,-3.4,.98),(0,0,.55));o=box((0,0,0),(.62,2.0,.16),W,.07);o.parent=b;o=box((0,1.2,0),(.86,.5,.20),I,.03);o.parent=b
    for i in range(150):o=tube([(R.uniform(-.40,.40),1.4,R.uniform(-.06,.06)),(R.uniform(-.46,.46),2.3+R.uniform(-.1,.1),R.uniform(-.07,.07))],.013,H);o.parent=b
    b=empty((5.5,2.2,1.0),(0,0,2.5));o=cyl((0,0,0),.15,1.5,W,.05,(pi/2,0,0));o.parent=b;o=tube([(0,.7,0),(0,1.1,.12),(0,1.35,.02)],.05,I);o.parent=b;me=D.meshes.new('k');me.from_pydata([(-.55,1.3,0),(.55,1.3,0),(0,2.9,0),(-.55,1.3,.05),(.55,1.3,.05),(0,2.9,.05)],[],[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]);me.materials.append(I);o=D.objects.new('k',me);bpy.context.collection.objects.link(o);o.parent=b
    p=mat('#b8623a',.7,bump=.25,scale=12,col2='#9a4a28');o=lathe([(.10,-1.1),(.42,-.7),(.66,-.1),(.60,.45),(.30,.80),(.24,1.15),(.36,1.25),(.34,1.28),(.20,1.15)],p,(5.7,-3.6,1.15),rot=(pi/2,0,.7));[box((4.9+R.uniform(-.6,1.4),-5.6+R.uniform(-.5,.5),.85),(R.uniform(.2,.5),R.uniform(.2,.4),.06),p,.02,(R.uniform(-.2,.2),R.uniform(-.2,.2),R.random()*3)) for _ in range(7)]
    rp=mat('#d8c090',.9,bump=.6,scale=40);[cyl((x,y,1.1),.07,1.0,W,.02) for x in(-4.3,4.3) for y in(-7.2,7.2)];tube([(-4.3,-7.2,1.5),(-4.3,7.2,1.5),(4.3,7.2,1.5),(4.3,-7.2,1.5),(-4.3,-7.2,1.5)],.03,rp)
    world('#cfe0f0','#c8a878',.75);sun((.75,-.55,0),4.2,.02,'#fff0d0');top(O+'dig.png',15,15,0,0,100,False)
def marble():
    base(40,.05,'Medium High Contrast');box((0,0,0),(4.2,4.2,.2),mat('#efe8da',.35,coat=.4,bump=.03,scale=20),0);world('#ffffff','#e0d8c8',.8);area((-3,3,6),(0,0,0),400,5,'#fff6e6');top(O+'marble.png',4,4,0,0,64,False)
for a in(sys.argv[1:] or['t','d','m']):[tess(i) for i in range(6)] if a=='t' else dig() if a=='d' else marble()
