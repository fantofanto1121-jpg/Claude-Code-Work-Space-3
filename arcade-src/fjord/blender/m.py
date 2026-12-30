# 船、やぐら、木、家。1つの大きな入れ物(bin)に書き出す
import bpy,bmesh,math,random,json,sys,os
import numpy as np
from math import pi,sin,cos,tau,hypot
from mathutils import Vector,Matrix,noise
C=bpy.context;D=bpy.data;bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context;D=bpy.data
MT={}
def m(c,t=0,k=1):
    """c 色, t 種類 0木 1金属 2布 3石 4光 5葉 6かい 7旗"""
    n=f'{c}_{t}';
    if n not in MT:q=D.materials.new(n);MT[n]=q
    return MT[n]
def add(V,F,mt,cols=None,smooth=0):
    me=D.meshes.new('x');me.from_pydata([tuple(v) for v in V],[],F);o=D.objects.new('x',me);C.scene.collection.objects.link(o)
    if isinstance(mt,list):
        for q in mt:me.materials.append(q)
        for p,i in zip(me.polygons,cols):p.material_index=i
    else:me.materials.append(mt)
    for p in me.polygons:p.use_smooth=bool(smooth)
    return o
def act(o):bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o
def mod(o,t,**k):
    q=o.modifiers.new('m',t)
    for a,v in k.items():setattr(q,a,v)
    act(o);bpy.ops.object.modifier_apply(modifier=q.name);return o
def fix(o):act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');return o
def bx(p,s,mt,r=(0,0,0),b=0,tp=1):
    x,y,z=[q/2 for q in s];V=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x*tp,-y*tp,z),(x*tp,-y*tp,z),(x*tp,y*tp,z),(-x*tp,y*tp,z)];o=add(V,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mt)
    if b:mod(o,'BEVEL',width=b,segments=1)
    o.location=p;o.rotation_euler=r;return o
def lathe(P,mt,p=(0,0,0),n=16,r=(0,0,0),sm=1,jag=0):
    V=[];F=[]
    for j,(R,z) in enumerate(P):V+=[(cos(tau*i/n)*R,sin(tau*i/n)*R,z) for i in range(n)]
    for j in range(len(P)-1):F+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    F+=[tuple(range(n))[::-1],tuple(range((len(P)-1)*n,len(P)*n))];o=add(V,F,mt,smooth=sm);o.location=p;o.rotation_euler=r
    if sm:mod(o,'EDGE_SPLIT',split_angle=.7)
    return o
def cy(p,r,h,mt,r2=None,n=12,rot=(0,0,0)):return lathe([(r,-h/2),(r if r2 is None else r2,h/2)],mt,p,n,rot)
def tube(P,R,mt,n=7,cap=1):
    V=[];F=[];P=[Vector(p) for p in P];up=Vector((0,0,1))
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized();a=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized();b=d.cross(a);r=R[i] if isinstance(R,(list,tuple)) else R;V+=[p+a*cos(tau*k/n)*r+b*sin(tau*k/n)*r for k in range(n)]
    for i in range(len(P)-1):F+=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for k in range(n)]
    F+=[tuple(range(n))[::-1],tuple(range((len(P)-1)*n,len(P)*n))];return fix(add(V,F,mt,smooth=1))
def ball(p,s,mt,n=2):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n,radius=1);o=C.object;o.scale=s if isinstance(s,tuple) else (s,)*3;o.location=p;o.data.materials.append(mt);bpy.ops.object.shade_smooth();return o
OUT={}
def done(name,L,ao=True,sc=1,merge=1,dist=.5):
    for o in L:act(o);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in L];C.view_layer.objects.active=L[0];bpy.ops.object.join();o=C.object;o.name=name;me=o.data
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(me);bm.free();n=len(me.polygons);lo=np.zeros(n*3,int);me.loops.foreach_get('vertex_index',lo);co=np.zeros(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);nr=np.zeros(n*9,np.float32);me.corner_normals.foreach_get('vector',nr);nr=nr.reshape(-1,3);mi=np.zeros(n,int);me.polygons.foreach_get('material_index',mi);A=np.ones(n*3)
    if ao:
        s=C.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.world=s.world or D.worlds.new('w');s.world.light_settings.distance=dist;at=me.color_attributes.new('ao','FLOAT_COLOR','CORNER');me.color_attributes.active_color=at
        fl=add([(-20,-20,-.02),(20,-20,-.02),(20,20,-.02),(-20,20,-.02)],[(0,1,2,3)],m('#ffffff',3)) if ao!=2 else None;act(o);bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        if fl:D.objects.remove(fl)
        c=np.zeros(n*12,np.float32);at.data.foreach_get('color',c);A=np.clip(c.reshape(-1,4)[:,0],0,1);A=.30+.70*A**.8
    cs=[];ts=[]
    for q in me.materials:h,t=q.name.split('_');cs.append([int(h[i:i+2],16)/255 for i in(1,3,5)]);ts.append(int(t[0]))
    cs=np.array(cs);ts=np.array(ts);mm=np.repeat(mi,3);col=(cs[mm]**2.2)*A[:,None];col=np.clip(col,0,1)**(1/2.2);X=np.concatenate([np.round(co[lo]*sc,4),np.round(nr,2),np.round(col*255),ts[mm][:,None]],1);u,ix=np.unique(X,axis=0,return_inverse=True);OUT[name]=(u,ix.reshape(-1));print(name,'三角',n,'点',len(u),flush=True)
    for q in list(D.objects):D.objects.remove(q)
def save(p):
    J={};B=b''
    for k,(u,ix) in OUT.items():
        # three.js の向き: x,y,z -> x,z,-y
        P=np.stack([u[:,0],u[:,2],-u[:,1]],1).astype('<f4');N=np.clip(np.stack([u[:,3],u[:,5],-u[:,4]],1)*127,-127,127).astype('i1');N=np.concatenate([N,np.zeros((len(N),1),'i1')],1);K=u[:,6:10].astype('u1');I=ix.astype('<u2') if len(u)<65536 else ix.astype('<u4');J[k]=[len(B),len(u),len(ix)];B+=P.tobytes()+N.tobytes()+K.tobytes()+I.tobytes();B+=b'\0'*(-len(B)%4)
    open(p+'.bin','wb').write(B);json.dump(J,open(p+'.json','w'));print(len(B)//1024,'KB')
W1,W2,W3,W4=m('#8a5f3a'),m('#6b4629'),m('#a8794a'),m('#4a3020');IR,GO,SI=m('#5a626c',1),m('#d8a640',1),m('#a9b4bf',1);ST,ST2=m('#8d929a',3),m('#6e737c',3);RP=m('#b89a6a',2)
# ---- 船
def hull(L,B,H,cols,rise=1.0,deck=.18,ns=22,st=6,ext=1.0):
    """よろい張りの船体。xが前"""
    bt=lambda t:B*max(0.0,1-abs(t)**2.5)**.75;sh=lambda t:H*(.62+.62*abs(t)**3*rise);kl=lambda t:-H*.55*(1-abs(t)**3.2);V=[];F=[];M=[];O=[]
    for sd in(-1,1):
        for s in range(st):
            a,b=s/st,(s+1)/st;ba=len(V)
            for i in range(ns+1):
                t=-1+2*i/ns
                for u,off in((a,.022),(b,.0)):
                    z=kl(t)+(sh(t)-kl(t))*u;w=bt(t)*(1-(1-u)**2.4)**.62+.012*(1-abs(t))+off*(1-abs(t)**6);V.append((t*L/2,sd*w,z))
            for i in range(ns):q=(ba+2*i,ba+2*i+2,ba+2*i+3,ba+2*i+1);F.append(q if sd<0 else q[::-1]);M.append(s%len(cols))
            if s:
                for i in range(ns):
                    q=(ba+2*i,ba-2*(ns+1)+2*i+1,ba-2*(ns+1)+2*i+3,ba+2*i+2);F.append(q if sd<0 else q[::-1]);M.append(0)
        # 内側
        ba=len(V)
        for i in range(ns+1):
            t=-1+2*i/ns;V+=[(t*L/2,sd*bt(t)*.93,sh(t)),(t*L/2,sd*bt(t)*.80,H*deck)]
        for i in range(ns):q=(ba+2*i,ba+2*i+1,ba+2*i+3,ba+2*i+2);F.append(q if sd<0 else q[::-1]);M.append(1%len(cols))
        O.append(tube([(t*L/2,sd*bt(t)*.985,sh(t)+.01) for t in[-1+2*i/18 for i in range(19)]],.020+.012*H,cols[-1],5))
    ba=len(V)
    for i in range(ns+1):t=-1+2*i/ns;V+=[(t*L/2,-bt(t)*.82,H*deck),(t*L/2,bt(t)*.82,H*deck)]
    for i in range(ns):F.append((ba+2*i,ba+2*i+2,ba+2*i+3,ba+2*i+1));M.append((i%2)*(2%len(cols)))
    o=add(V,F,cols,M);O.append(o);return O,bt,sh
def stem(L,H,s,c,r=.05,h=1.5,curl=1):
    """船首と船尾の立ち上がり"""
    x=s*L/2;return tube([(x*.93,0,-H*.2),(x,0,H*.55),(x*1.05,0,H*1.15),(x*1.06,0,H*h),(x*1.02,0,H*(h+.45*curl)),(x*.96,0,H*(h+.55*curl))],[r*1.1,r*1.2,r*1.1,r,r*.85,r*.6],c,8)
def dragon(p,s,c,g=None):
    """竜の頭"""
    g=g or GO;x,y,z=p;q=lambda a,b,d:(x+a*s,y+b*s,z+d*s);O=[tube([q(-.10,0,-.75),q(.10,0,-.35),q(.06,0,.05),q(-.02,0,.35)],[.17*s,.16*s,.14*s,.15*s],c,8),ball(q(.06,0,.46),(.24*s,.16*s,.17*s),c),tube([q(.12,0,.50),q(.42,0,.50),q(.66,0,.44)],[.15*s,.11*s,.06*s],c,8),tube([q(.10,0,.36),q(.36,0,.28),q(.54,0,.27)],[.10*s,.06*s,.03*s],c,7),ball(q(.64,0,.50),.055*s,g,1)]
    for sd in(-1,1):O+=[ball(q(.20,.13*sd,.54),.05*s,m('#ffcf4a',4),1),tube([q(-.02,.10*sd,.56),q(-.20,.17*sd,.72),q(-.32,.15*sd,.96)],[.055*s,.04*s,.01*s],g,6),tube([q(-.1,.12*sd,.42),q(-.26,.22*sd,.46),q(-.36,.26*sd,.38)],[.05*s,.035*s,.01*s],c,5)]
    for i in range(6):O.append(tube([q(-.10-.03*i if i<3 else -.13,0,.60-.2*i),q(-.32,0,.68-.2*i)],[.05*s,.008*s],g,5))
    return O
def sail(x,z0,w,h,cs,str_=7,bulge=.28,torn=0):
    n=12;k=9;V=[];F=[];M=[];R=random.Random(3)
    for i in range(k+1):
        for j in range(n+1):
            u=j/n*2-1;v=i/k;bl=bulge*w*(1-u*u)*sin(pi*(.15+.75*(1-v)));ww=w/2*(1-.06*(1-v));zz=z0+h*v+(.05*h*u*u if i==0 else 0)
            if torn and i==0:zz+=R.uniform(0,.35)*h
            V.append((x+bl,u*ww,zz))
    for i in range(k):
        for j in range(n):F.append((i*(n+1)+j,i*(n+1)+j+1,(i+1)*(n+1)+j+1,(i+1)*(n+1)+j));M.append(int(j/n*str_)%len(cs))
    o=add(V,F,cs,M,1);o2=add([(a-.012,b,c) for a,b,c in V],[f[::-1] for f in F],cs,M,1);return[o,o2]
def ship(name,L,B,H,cols,sc=None,oars=0,shields=0,shc=None,head=0,mast=1.5,extra=None,torn=0,hc=None,rise=1.0,stripes=7,sw=None):
    O,bt,sh=hull(L,B,H,cols,rise);hc=hc or cols[-1]
    if head:O+=[stem(L,H,1,hc,.055*head,1.4,.2)]+dragon((L/2*1.05,0,H*2.0),.42*head,hc)+[stem(L,H,-1,hc,.055*head,1.7,1.6)]
    else:O+=[stem(L,H,1,hc,.045,1.25,.6),stem(L,H,-1,hc,.045,1.2,.6)]
    if sc:
        O.append(cy((0,0,mast/2+H*.1),.035+.012*L/2,mast,W4,.02));y0=H*1.05;O+=sail(.05,y0+.06,sw or B*3.1,mast*.98-y0-.12,sc,stripes,.2,torn);O.append(cy((.05,0,mast*.96),.026,(sw or B*3.1)*1.06,W4,n=8,rot=(pi/2,0,0)));O.append(ball((0,0,mast+H*.1),.05,GO,1))
        for a in((L*.40,0),(-L*.40,0),(-.1,B*.9),(-.1,-B*.9)):O.append(tube([(0,0,mast*.97),(a[0],a[1],H*.8)],.008,RP,4))
    for i in range(oars):
        t=(i-(oars-1)/2)/max(1,oars)*1.25;x=t*L/2
        for sd in(-1,1):
            q=bt(t);O.append(tube([(x+.03,sd*(q-.05),sh(t)+.05),(x-.04,sd*(q+.55),-.03)],.013,m('#c49a62',6),4));O.append(bx((x-.05,sd*(q+.62),-.06),(.05,.22,.02),m('#c49a62',6),(sd*-.35,0,0)))
    for i in range(shields):
        t=(i-(shields-1)/2)/shields*1.45;x=t*L/2;c=(shc or[m('#b3261e'),m('#e8dcc0'),m('#1f4f7a')])[i%3 if not shc else i%len(shc)]
        for sd in(-1,1):
            y=sd*(bt(t)+.035);r=min(.13,L*.62/shields/2+.02);O.append(lathe([(r,-.014),(r,.006),(r*.35,.022)],c,(x,y,sh(t)-.03),12,(-pi/2*sd,0,0),0));O.append(ball((x,y+sd*.025,sh(t)-.03),r*.26,SI,1))
    # 乗り手
    R=random.Random(name);nc=max(1,int(L*2.4)) if name not in('ghost',) else 0
    for i in range(nc):
        t=(i-(nc-1)/2)/nc*1.3;y=(.45 if i%2 else -.45)*bt(t);x=t*L/2;z=H*.18;k=R.choice(['#7a2f24','#3f5a6e','#6a5a3a','#57683f']);O+=[lathe([(.075,0),(.085,.14),(.06,.25),(.03,.27)],m(k,2),(x,y,z),8),ball((x,y,z+.32),.055,m('#d9a582',2),1),lathe([(.062,0),(.055,.05),(.0,.10)],IR,(x,y,z+.33),8),ball((x+.03,y,z+.28),(.04,.045,.05),m(R.choice(['#b0713a','#6a3f20','#d9b36a']),2),1)]
    if extra:O+=extra(bt,sh)
    done(name,O,ao=1)
pl=[W1,W2,W3,W1,W2,W4]
if __name__=='__main__':
    ship('skiff',1.15,.24,.20,[W1,W3,W2,W4],oars=2)
    ship('karve',1.7,.32,.26,pl,[m('#efe6d2',2),m('#b3261e',2)],3,4,mast=1.25)
    ship('long',2.5,.36,.30,pl,[m('#b3261e',2),m('#efe6d2',2)],6,8,head=.9,mast=1.6)
    def arm(bt,sh):
        O=[]
        for i in range(9):
            t=(i-4)/4.9;x=t*1.2
            for sd in(-1,1):O.append(bx((x,sd*(bt(t)+.05),sh(t)+.06),(.25,.05,.44),IR,(0,0,0),.012));O.append(ball((x,sd*(bt(t)+.08),sh(t)+.08),.035,GO,1))
        return O+[tube([(1.1,0,.0),(1.5,0,.02),(1.85,0,.10)],[.14,.10,.01],IR,8)]
    ship('iron',2.4,.44,.36,[m('#4a4038'),m('#3a322c'),IR,W4],[m('#3c4650',2),m('#7d8890',2)],5,0,head=.9,hc=IR,mast=1.55,extra=arm)
    def holy(bt,sh):return[lathe([(.05,0),(.10,.12),(.17,.2),(.15,.2)],GO,(-.62,0,.12),10),ball((-.62,0,.36),.12,m('#5fe6a0',4)),lathe([(.05,0),(.10,.12),(.17,.2),(.15,.2)],GO,(.62,0,.12),10),ball((.62,0,.36),.12,m('#5fe6a0',4))]
    ship('priest',2.1,.36,.28,[m('#d8d2c0'),m('#b9b19a'),W3,GO],[m('#1f6a4c',2),m('#e8e2cc',2)],4,6,[m('#1f6a4c'),GO],head=.8,hc=GO,mast=1.5,extra=holy,stripes=3)
    def cargo(bt,sh):
        O=[];R=random.Random(2)
        for i in range(9):
            x=R.uniform(-.85,.85);y=R.uniform(-.28,.28);O.append(cy((x,y,.30),.11,.26,W3,n=10) if i%2 else bx((x,y,.28),(.22,.22,.22),W1,(0,0,R.uniform(0,1)),.01))
        return O+[lathe([(.115,-.02),(.115,.02)],IR,(0,0,.4),10)]
    ship('knarr',2.7,.66,.52,[W2,W1,W4,W3],[m('#c98a2c',2),m('#7a4a18',2)],0,0,mast=2.0,extra=cargo,sw=1.9,stripes=5)
    gh=[m('#3c4a50'),m('#2f3b42'),m('#4a5a60'),m('#26323a')]
    ship('ghost',2.4,.36,.30,gh,[m('#7fb8b4',2),m('#5a918f',2)],5,7,[m('#4a6a6c'),m('#34494e')],head=.9,mast=1.6,torn=1,hc=m('#5f8a8a'),extra=lambda b,s:[ball((-.9,0,.55),.09,m('#8ff0e0',4))])
    def boss(bt,sh):return[bx((-1.35,0,.62),(.7,.9,.5),W4,b=.03),bx((-1.35,0,.92),(.85,1.05,.08),GO,b=.02)]+[lathe([(.05,0),(.12,.16),(.20,.26),(.17,.26)],GO,(x,0,.2),10) for x in(.9,)]+[ball((.9,0,.52),.16,m('#ff9a3a',4))]
    ship('drake',4.4,.70,.58,[m('#33211a'),m('#4a2c1e'),m('#5a1712'),GO],[m('#1d1a1c',2),m('#8f1a14',2)],9,11,[m('#8f1a14'),GO,m('#1d1a1c')],head=2.0,hc=m('#7a1712'),mast=2.7,extra=boss,sw=2.6)
    # 海の大蛇: 頭
    c=m('#2f6a5a',8);c2=m('#c9b87a',8);O=[tube([(-.5,0,-.6),(-.35,0,.3),(-.05,0,.95),(.05,0,1.35)],[.34,.32,.27,.25],c,12),ball((.18,0,1.55),(.42,.30,.27),c),tube([(.3,0,1.60),(.75,0,1.52),(1.02,0,1.42)],[.26,.19,.10],c,10),tube([(.25,0,1.36),(.65,0,1.22),(.88,0,1.20)],[.18,.11,.05],c2,9)]
    for sd in(-1,1):O+=[ball((.42,.21*sd,1.68),.07,m('#ffd23a',4)),tube([(.0,.2*sd,1.66),(-.35,.42*sd,1.95),(-.55,.40*sd,2.3)],[.09,.06,.01],c2,7)]+[tube([(.62+.11*i,.13*sd-.01*i*sd,1.40),(.64+.11*i,.13*sd-.01*i*sd,1.27)],[.028,.003],m('#f4ecd8',3),5) for i in range(4)]
    for i in range(8):z=1.7-.27*i;x=-.12-.05*i;O.append(add([(x,-.02,z),(x,.02,z),(x-.36,0,z+.12),(x-.04,0,z-.22)],[(0,2,1),(0,3,2),(1,2,3),(0,1,3)],m('#c4482c',8)))
    done('serp',O,ao=2)
    O=[lathe([(.30,-.0),(.30,.001)],c,(0,0,0),12)];
    for o in O:D.objects.remove(o)
    T=[(cos(pi*i/12)*.62,0,sin(pi*i/12)*.78-.12) for i in range(13)];O=[tube(T,[.22+.07*sin(pi*i/12) for i in range(13)],c,12)]
    for i in range(1,12):a=pi*i/12;x,z=cos(a)*.62,sin(a)*.78-.12;nx,nz=cos(a),sin(a);O.append(add([(x+nx*.24-nz*.08,-.015,z+nz*.24+nx*.08),(x+nx*.24+nz*.08,.015,z+nz*.24-nx*.08),(x+nx*.52,0,z+nz*.52)],[(0,1,2),(2,1,0)],m('#c4482c',8)))
    done('hump',O,ao=2)
    # ---- やぐらの台 (段1〜4)
    for lv in range(4):
        R=random.Random(lv);O=[];h=.34+.10*lv;n=12
        if lv==0:
            for i in range(n):a=tau*i/n;O.append(cy((cos(a)*.52,sin(a)*.52,h/2+.02),.10,h+R.uniform(0,.08),[W1,W2,W3][i%3],.09,8))
            O.append(cy((0,0,h*.5),.5,h*.96,W2,n=12))
        else:
            for r_ in range(2+lv):
                z=r_*h/(2+lv);dz=h/(2+lv)
                for i in range(n):a=tau*(i+.5*(r_%2))/n;w=.60-.03*r_;o=bx((cos(a)*w,sin(a)*w,z+dz/2),(.20,.31,dz*.93),[ST,ST2,m('#a2a6ab',3)][R.randrange(3)],(0,0,a),.022);O.append(o)
            O.append(cy((0,0,h*.5),.54,h*.98,ST2,n=12))
        for i in range(7):O.append(bx((-.42+i*.14,0,h+.03),(.13,2*math.sqrt(max(.01,.56**2-(-.42+i*.14)**2)),.05),[W3,W1][i%2],b=.008))
        if lv>=2:O.append(lathe([(.63,h-.10),(.655,h-.08),(.655,h-.02),(.60,h)],IR if lv==2 else GO,n=24))
        if lv>=1:
            for i in range(4 if lv<3 else 8):a=tau*(i+.5)/(4 if lv<3 else 8);o=lathe([(.13,-.015),(.13,.008),(.04,.028)],[m('#b3261e'),m('#1f4f7a')][i%2],(cos(a)*.70,sin(a)*.70,h*.55),12,(0,pi/2,a),0);O+=[o,ball((cos(a)*.725,sin(a)*.725,h*.55),.032,SI if lv<3 else GO,1)]
        if lv==3:
            for a in(pi*.75,pi*1.25):O+=[cy((cos(a)*.56,sin(a)*.56,h+.45),.022,.9,W4,n=6),add([(cos(a)*.56,sin(a)*.56,h+.88),(cos(a)*.56-.36,sin(a)*.56,h+.82),(cos(a)*.56-.30,sin(a)*.56,h+.68),(cos(a)*.56-.38,sin(a)*.56,h+.54),(cos(a)*.56,sin(a)*.56,h+.48)],[(0,1,2,3,4),(4,3,2,1,0)],m('#b3261e',7))]
        done(f'base{lv}',O)
    # 弩
    O=[cy((0,0,.13),.09,.26,IR),bx((.06,0,.32),(.92,.13,.12),W1,b=.02),bx((.06,0,.395),(.88,.05,.04),W4)]
    for sd in(-1,1):O+=[tube([(.40,0,.34),(.38,.26*sd,.36),(.24,.50*sd,.38),(.10,.62*sd,.40)],[.05,.045,.035,.02],W3,7),tube([(.10,.62*sd,.40),(-.22,0,.41)],.009,RP,4),bx((.36,.09*sd,.34),(.12,.05,.20),IR,b=.01)]
    O+=[cy((-.36,0,.33),.05,.30,IR,n=8,rot=(pi/2,0,0)),tube([(-.36,.17,.33),(-.36,.17,.48)],.014,W3,5),tube([(-.36,-.17,.33),(-.36,-.17,.18)],.014,W3,5)];done('bal',O,ao=2)
    O=[tube([(-.34,0,0),(.30,0,0)],.017,W3,5),lathe([(.045,0),(.02,.05),(0,.14)],SI,(.28,0,0),6,(0,pi/2,0),0)]+[bx((-.28,0,0),(.13,.10,.008),m('#e8dcc0',2),(a,0,0)) for a in(0,pi/2)];done('bolt',O,ao=0)
    # 投石
    O=[bx((-.02,s*.24,.10),(.80,.09,.12),W2,b=.015) for s in(-1,1)]+[bx((x,0,.10),(.09,.50,.10),W1,b=.01) for x in(-.34,.32)]
    for s in(-1,1):O+=[tube([(-.26,s*.22,.12),(.0,s*.20,.60)],.040,W1,6),tube([(.26,s*.22,.12),(.0,s*.20,.60)],.040,W1,6),cy((-.36,s*.31,.07),.10,.05,W4,n=12,rot=(pi/2,0,0)),cy((.32,s*.31,.07),.10,.05,W4,n=12,rot=(pi/2,0,0))]
    O+=[cy((0,0,.60),.035,.50,IR,n=8,rot=(pi/2,0,0))];done('cat',O,ao=2)
    O=[tube([(.26,0,0),(-.62,0,0)],[.045,.028],W3,7),bx((.30,0,-.10),(.24,.24,.26),IR,b=.02),lathe([(.05,0),(.11,.05),(.10,.06),(.03,.02)],W4,(-.64,0,.01),10)];done('arm',O,ao=2)
    # かがり火
    O=[cy((0,0,.05),.26,.10,ST2,n=10)];
    for i in range(3):a=tau*i/3;O.append(tube([(cos(a)*.24,sin(a)*.24,.05),(cos(a)*.08,sin(a)*.08,.34),(cos(a)*.26,sin(a)*.26,.56)],.028,IR,6))
    O+=[lathe([(.05,.38),(.20,.42),(.32,.54),(.34,.62),(.31,.62),(.18,.50),(0,.48)],IR,n=14)]+[tube([(cos(a)*.20,sin(a)*.20,.56),(-cos(a)*.12,-sin(a)*.12,.68)],.04,m('#3a1a0c',4 if i%2 else 0),6) for i,a in enumerate((.3,1.6,2.6,4.0,5.2))];done('fire',O,ao=2)
    # 氷の碑
    V=[(-.24,-.12,0),(.24,-.12,0),(.24,.12,0),(-.24,.12,0),(-.27,-.10,.55),(.25,-.10,.60),(.25,.10,.60),(-.27,.10,.55),(-.12,-.07,.98),(.09,-.07,1.05),(.09,.07,1.05),(-.12,.07,.98)];F=[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,9,8),(5,6,10,9),(6,7,11,10),(7,4,8,11),(8,9,10,11)];o=add(V,F,m('#7f95aa',3));mod(o,'BEVEL',width=.03,segments=2);O=[o]
    gl=m('#7fe4ff',4)
    for sd in(-1,1):
        y=sd*.125;P=[[(-.1,y,.22),(-.1,y,.78)],[(-.1,y,.62),(.10,y,.74)],[(-.1,y,.46),(.10,y,.58)],[(.12,y*.9,.22),(.12,y*.9,.44)],[(.12,y*.9,.44),(.0,y,.34)]]
        O+=[tube(p,.018,gl,5) for p in P]
    for i in range(7):a=tau*i/7+.3;r=.36;h=.14+.12*(i%3);O.append(lathe([(.055,0),(.045,h*.6),(0,h)],m('#bfeaff',5),(cos(a)*r,sin(a)*r,0),5,(sin(a)*-.3,cos(a)*.3,0),0))
    done('rune',O,ao=2)
    # 雷の槌
    O=[tube([(0,0,0),(0,0,.72)],[.055,.045],W2,8),lathe([(.075,-.02),(.075,.05)],GO,(0,0,.15),10),lathe([(.075,-.02),(.075,.05)],GO,(0,0,.50),10),bx((0,0,.90),(.66,.34,.34),m('#7f8a96',1),b=.05),bx((0,0,.90),(.14,.37,.37),GO,b=.02)]+[bx((s*.29,0,.90),(.05,.37,.37),GO,b=.015) for s in(-1,1)]
    for sd in(-1,1):O+=[tube([(-.17,.178*sd,.80),(-.10,.178*sd,1.0),(-.17,.178*sd,.92)],.014,m('#ffe58a',4),5),tube([(.12,.178*sd,1.0),(.20,.178*sd,.92),(.12,.178*sd,.88),(.20,.178*sd,.80)],.014,m('#ffe58a',4),5)]
    done('mjol',O,ao=2)
    # 作る場所の石の輪
    R=random.Random(9);O=[]
    for i in range(11):a=tau*i/11;O.append(bx((cos(a)*.56,sin(a)*.56,.05),(.15,.22,.13+R.uniform(0,.05)),[ST,ST2][i%2],(R.uniform(-.1,.1),R.uniform(-.1,.1),a),.03))
    O+=[cy((0,0,.025),.5,.05,m('#6a5a48',3),n=16)];done('spot',O)
    # ---- 景色
    def pine(name,h,seed,k=5):
        R=random.Random(seed);O=[cy((0,0,h*.10),.05*h,h*.22,W4,n=6)];g=[m('#2c5240',5),m('#24463a',5),m('#35604a',5)]
        for j in range(k):
            u=j/(k-1);r=h*(.27-.205*u);z=h*(.16+.62*u);n=9;V=[(0,0,z+h*.27)];V+=[(cos(tau*i/(2*n)+j)*r*(1 if i%2 else .66)*R.uniform(.9,1.1),sin(tau*i/(2*n)+j)*r*(1 if i%2 else .66)*R.uniform(.9,1.1),z-(h*.05 if i%2 else -h*.005)) for i in range(2*n)];V.append((0,0,z+h*.03));F=[(0,1+i,1+(i+1)%(2*n)) for i in range(2*n)]+[(2*n+1,1+(i+1)%(2*n),1+i) for i in range(2*n)];O.append(add(V,F,g[j%3]))
        done(name,O,dist=.3)
    pine('pine0',1.5,1);pine('pine1',1.15,2,4);pine('pine2',1.9,3,6)
    for i in range(3):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=.5);o=C.object;R=random.Random(i)
        for v in o.data.vertices:p=v.co*2.2+Vector((i*7,0,0));k=.75+.5*noise.noise(p)+.22*noise.noise(p*2.4);v.co=Vector((v.co.x*k*1.15,v.co.y*k,max(-.12,v.co.z*k*.85)))
        mod(o,'DECIMATE',ratio=.35);o.data.materials.append(ST2);done(f'rock{i}',[o])
    # 長屋
    def house(name,L,B,H,dr):
        O=[];n=12
        for s in(-1,1):O.append(bx((0,s*B*.46,H*.22),(L*.94,.06,H*.44),W2,(s*-.05,0,0)))
        for s in(-1,1):O.append(add([(s*L*.46,-B*.46,0),(s*L*.46,B*.46,0),(s*L*.46,B*.46,H*.46),(s*L*.46,0,H*1.0),(s*L*.46,-B*.46,H*.46)],[(0,1,2,3,4) if s>0 else (4,3,2,1,0)],W1));O.append(bx((s*L*.468,0,H*.22),(.03,.22,.42*H),W4));
        for s in(-1,1):
            for r_ in range(6):
                u0,u1=r_/6,(r_+1)/6+.03;V=[];F=[]
                for i in range(n+1):
                    x=-L*.54+L*1.08*i/n;sg=.10*H*(2*abs(i/n-.5))**2;f=lambda u:(s*B*.62*(1-u),H*(.36+.72*u**.85)+sg)
                    a,b=f(u0),f(min(1,u1));V+=[(x,a[0],a[1]+.02),(x,b[0],b[1]-.01)]
                for i in range(n):q=(2*i,2*i+2,2*i+3,2*i+1);F.append(q if s<0 else q[::-1])
                o=add(V,F,[m('#5c4a3a'),m('#6a5644'),m('#4d3d30')][r_%3]);mod(o,'SOLIDIFY',thickness=.03);O.append(o)
        O.append(tube([(-L*.55,0,H*1.18),(-L*.2,0,H*1.09),(L*.2,0,H*1.09),(L*.55,0,H*1.18)],.035,W4,6))
        for s in(-1,1):
            O+=[tube([(s*L*.55,-B*.62,H*.36),(s*L*.56,0,H*1.12),(s*L*.57,B*.16,H*1.42)],.03,W3,5),tube([(s*L*.55,B*.62,H*.36),(s*L*.56,0,H*1.12),(s*L*.57,-B*.16,H*1.42)],.03,W3,5)]
        O+=[bx((s*L*.47,y,H*.40),(.02,.10,.10),m('#ffb84a',4)) for s in(-1,1) for y in(-.26*B,.26*B)]
        for i in range(dr):x=(i-(dr-1)/2)*.4;O.append(lathe([(.11,-.015),(.11,.008),(.035,.026)],[m('#b3261e'),m('#e8dcc0'),m('#1f4f7a')][i%3],(x,-B*.52,H*.26),12,(pi/2,0,0),0));O.append(lathe([(.11,-.015),(.11,.008),(.035,.026)],[m('#b3261e'),m('#e8dcc0'),m('#1f4f7a')][i%3],(x,B*.52,H*.26),12,(-pi/2,0,0),0))
        done(name,O,dist=.6)
    house('hall',2.8,1.25,1.05,6);house('hut',1.3,.9,.75,2)
    # 港: 柵と門と桟橋
    O=[]
    for i in range(9):O.append(bx((0,-1.2+i*.3,.16),(.62,.28,.05),[W3,W1,W2][i%3],(0,0,0),.008))
    for i in range(4):
        for s in(-1,1):O.append(cy((s*.30,-1.15+i*.78,.05),.05,.62,W4,n=7))
    O+=[cy((.1,.6,.32),.11,.26,W3,n=10),bx((-.12,-.5,.29),(.2,.2,.2),W1,b=.01)];done('pier',O)
    O=[]
    for i in range(7):O.append(cy((0,(i-3)*.17,.33),.08,.66+.06*(i%2),[W1,W2,W3][i%3],.075,7));O.append(lathe([(.078,0),(0,.16)],W3,(0,(i-3)*.17,.66+.03*(i%2)),7,(0,0,0),0))
    O.append(bx((-.09,0,.45),(.05,1.2,.07),W4));done('wall',O)
    O=[cy((0,0,.9),.05,1.8,W4,n=7),add([(0,0,1.75),(.85,0,1.6),(.72,0,1.35),(.88,0,1.05),(0,0,1.15)],[(0,1,2,3,4),(4,3,2,1,0)],m('#b3261e',7)),ball((0,0,1.84),.07,GO,1)];done('flag',O,ao=0)
    for i in range(2):
        R=random.Random(i+4);P=[(cos(tau*k/9)*.5*R.uniform(.7,1.1),sin(tau*k/9)*.5*R.uniform(.7,1.1)) for k in range(9)];o=add([(x,y,-.05) for x,y in P]+[(x*.94,y*.94,.05) for x,y in P],[tuple(range(9,18))]+[(k,(k+1)%9,9+(k+1)%9,9+k) for k in range(9)],m('#dff2fa',5));done(f'ice{i}',[o],ao=0)
    O=[ball((0,0,0),.10,ST2,2)];done('ball',O,ao=0)
    save('/home/claude/fjord/pub/m/fj')
