from pro import *
from pro import mat
def torus_uv(R0,r,u,v,off=0):return((R0+(r+off)*math.cos(v))*math.cos(u),(R0+(r+off)*math.cos(v))*math.sin(u),(r+off)*math.sin(v)*.92)
def donut(dough='#d99a52',glaze=None,top=None,p=(0,0,0),rot=(0,0,0),s=1,seed=1,parent=None):
    g=empty(p,rot,s,parent);R0,r=.72,.43;o=ring((0,0,0),R0,r,mat(dough,.7,bump=.25,scale=9,col2='#c98642',noise=2.2,sss=.1),parent=g);o.scale=(1,1,.92);b=ring((0,0,-.02),R0+.4,.045,mat('#f0c98a',.8),parent=g)
    if glaze:
        n,mv=160,22;V=[];Fc=[];q=R(seed);ph=[q.uniform(0,6) for _ in range(4)]
        for i in range(n):
            u=i/n*2*pi;lo=-.05+.24*math.sin(5*u+ph[0])*.8+.13*math.sin(9*u+ph[1]);hi=pi+.05-.16*math.sin(4*u+ph[2])-.1*math.sin(7*u+ph[3])
            for j in range(mv):t=j/(mv-1);v=lo+(hi-lo)*t;V.append(torus_uv(R0,r,u,v,.045*min(1,6*min(t,1-t))+.012))
        for i in range(n):
            for j in range(mv-1):a=i*mv+j;c=((i+1)%n)*mv+j;Fc.append((a,c,c+1,a+1))
        me=D.meshes.new('g');me.from_pydata(V,[],Fc);o=D.objects.new('g',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;so=o.modifiers.new('s','SOLIDIFY');so.thickness=.03;so.offset=1;x=o.modifiers.new('x','SUBSURF');x.levels=x.render_levels=1;fin(mat(glaze,.16,sss=.15,coat=1),True,g)
    q=R(seed+4)
    def place(n,f,a=(.55,2.55)):
        for _ in range(n):u=q.uniform(0,2*pi);v=q.uniform(*a);P=Vector(torus_uv(R0,r,u,v,.06));C_=Vector((R0*math.cos(u),R0*math.sin(u),0));f(P,(P-C_).normalized().to_track_quat('Z','Y').to_euler())
    for t in(top or'').split('+'):
        if t=='sprinkle':
            def f(P,e):o=cyl(tuple(P),.026,.13,mat(q.choice(['#ff5d73','#ffd23f','#5cc4f0','#7bd05a','#ffffff','#a884e8']),.3,coat=.7),.02,rot=(pi/2,0,q.uniform(0,3)),parent=g,v=12);o.rotation_euler=(Euler(e).to_matrix()@Euler((pi/2,0,q.uniform(0,6))).to_matrix()).to_euler()
            place(85,f)
        if t=='nuts':place(60,lambda P,e:ball(tuple(P),(q.uniform(.04,.075),q.uniform(.04,.06),.04),mat(q.choice(['#d9a45c','#e8bd7c','#b87f3e']),.7),rot=tuple(e),parent=g,seg=8))
        if t=='sugar':place(420,lambda P,e:ball(tuple(P),q.uniform(.012,.026),mat('#ffffff',.6,sss=.3),parent=g,seg=8),(-.1,pi+.1))
        if t in('choco','white'):tube([torus_uv(R0,r,i/90*2*pi,pi/2+(1.05 if i%2 else -1.0),.075) for i in range(90)],.034,mat('#4a2818' if t=='choco' else '#fffaf0',.2,coat=1),g,cyclic=True)
        if t=='berry':
            for i in range(5):
                u=i/5*2*pi+.3;P=torus_uv(R0,r,u,pi/2,.17);b=empty(P,(0,0,u),.2,g);lathe([(.02,-.9),(.45,-.55),(.8,.1),(.85,.45),(.6,.7),(.02,.75)],mat('#e5303c',.2,coat=1),parent=b)
                for k in range(6):a=k*pi/3;ball((math.cos(a)*.4,math.sin(a)*.4,.78),(.4,.17,.07),mat('#5bb046',.6),rot=(0,.2,a),parent=b,seg=16)
                for k in range(14):a=q.uniform(0,6.28);z=q.uniform(-.5,.4);rr=.86-.45*max(0,-z*1.1);ball((math.cos(a)*rr*.98,math.sin(a)*rr*.98,z),.045,'#ffe08a',parent=b,seg=8)
        if t=='cream':
            for i in range(7):
                u=i/7*2*pi+.1;P=torus_uv(R0,r,u,pi/2,.05);b=empty(P,(0,0,0),.19,g);[ring((0,0,k*.42),.62-k*.17,.33-k*.06,mat('#fffdf6',.5,sss=.3),parent=b) for k in range(4)];ball((0,0,1.6),(.12,.12,.25),mat('#fffdf6',.5,sss=.3),parent=b)
        if t=='gold':place(46,lambda P,e:extrude(star(5,.075,.035),.012,mat('#ffd34d',.18,metal=1),tuple(P),.008,tuple(e),g),(.7,2.4))
    return g
DS=[(None,None),(None,'sugar'),('#5a3120',None),('#f58fb5',None),('#f58fb5','sprinkle'),('#5a3120','nuts+white'),('#fff4e0','sprinkle+choco'),('#f58fb5','berry+white'),('#8d5fd0','cream+gold')]
