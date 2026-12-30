# リアルで派手な画風の道具箱
from toy import *
R=random.Random
_mat=mat
def mat(col,*a,emit=0,**k):
    v=[int(col[i:i+2],16)/255 for i in(1,3,5)]
    if emit>1.6 and (max(v)-min(v))/max(v)>.4:emit=1.0+(emit-1.6)*.05
    return _mat(col,*a,emit=emit,**k)
def base(samples=48,exp=0,look='Punchy'):
    s=reset(samples);s.view_settings.view_transform='AgX'
    for l in('AgX - '+look,look):
        try:s.view_settings.look=l;break
        except TypeError:pass
    s.view_settings.exposure=exp;return s
def ST():return dict(steel=mat('#aeb4bd',.28,metal=1,bump=.08,scale=40),dark=mat('#23262c',.38,metal=.9,bump=.08,scale=30),rub=mat('#15171b',.55),gold=mat('#e0a03a',.2,metal=1),brass=mat('#c08a3a',.26,metal=1),copper=mat('#b8623a',.28,metal=1),glass=mat('#0c1420',.04,coat=1),amber=mat('#ff9a2e',.3,emit=6),lamp=mat('#ffe2b0',.3,emit=12),red=mat('#c21f1a',.24,coat=1,metal=.35),white=mat('#e9ebee',.25,coat=.8,metal=.1),blue=mat('#1f56a8',.24,coat=1,metal=.35),conc=mat('#77787c',.85,bump=.5,scale=9,col2='#5c5e64',noise=3))
def tbox(p,a,b,h,m,bv=.02,rot=(0,0,0),parent=None,shift=(0,0)):
    """下面a=(幅,奥行) 上面b の台形の箱。pは中心"""
    x,y=a;X,Y=b;sx,sy=shift;v=[(-x/2,-y/2,-h/2),(x/2,-y/2,-h/2),(x/2,y/2,-h/2),(-x/2,y/2,-h/2),(-X/2+sx,-Y/2+sy,h/2),(X/2+sx,-Y/2+sy,h/2),(X/2+sx,Y/2+sy,h/2),(-X/2+sx,Y/2+sy,h/2)]
    me=D.meshes.new('b');me.from_pydata(v,[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);o=D.objects.new('b',me);o.location=p;o.rotation_euler=rot;bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    if bv:q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=3
    return fin(m,True,parent)
def disp(o,sc,st,vox=None,depth=4,kind='CLOUDS'):
    if vox:q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=vox
    for a,b in zip(sc,st):t=D.textures.new('t',kind);t.noise_scale=a;t.noise_depth=depth;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=b;d.texture_coords='GLOBAL'
    return o
def fog(p,s,dens=.05,col='#ffffff'):
    v=box(p,s,None,0);vm=D.materials.new('v');vm.use_nodes=True;n=vm.node_tree.nodes;n.clear();oo=n.new('ShaderNodeOutputMaterial');vs=n.new('ShaderNodeVolumePrincipled');vs.inputs['Density'].default_value=dens;vs.inputs['Color'].default_value=hexc(col);vm.node_tree.links.new(vs.outputs[0],oo.inputs['Volume']);v.data.materials.append(vm);return v
def spot(p,to,e,ang=.6,col='#ffffff',blend=.4,r=.1):
    l=D.lights.new('s','SPOT');l.energy=e;l.spot_size=ang;l.spot_blend=blend;l.color=hexc(col)[:3];l.shadow_soft_size=r;o=D.objects.new('s',l);o.location=p;o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);return o
def rig(warm='#ffc27a',cool='#6fa8ff',e=1):
    """小物用の派手な照明: 片側は暖色、反対は寒色"""
    bpy.context.scene.view_settings.view_transform='Khronos PBR Neutral';e*=.85
    for (x,y,z),w_,c_,en in(((-2.5,-2,8),.5,'#ffffff',260),((1.2,1,8),.35,'#dfe9ff',200),((3.2,-1,7.5),.6,'#ffe3bd',200)):l=area((x,y,z),(0,0,0),en*e,1,c_);l.data.shape='RECTANGLE';l.data.size=w_;l.data.size_y=7
    world('#93a7c8','#7d6b5c',.8);area((-4,-6,5),(0,0,.3),420*e,2.6,'#fff1dc');area((5,1,3),(0,0,.3),520*e,2.5,cool);area((-5,3,2),(0,0,.3),480*e,2.5,warm)
def spr(path,w,h,cz=0,ppu=160,elev=10,cx=0,samples=None):
    e=math.radians(elev);c=Vector((cx,0,cz));cam(c+Vector((0,-20*math.cos(e),20*math.sin(e))),c,ortho=h);shot(path,round(w*ppu),round(h*ppu),True,samples)
SUIT={'red':('#c4201b','#eceef1','#ff9a2e'),'white':('#e9ebee','#c4201b','#ff9a2e'),'blue':('#1c4fa6','#e9ebee','#ffb03a'),'black':('#26282e','#d99a35','#ff8a2a')}
def hero(suit='red',pose=None,p=(0,0,0),rot=(0,0,0),s=1,jet=False):
    """装甲スーツの走者。関節は空オブジェクト。角度は度"""
    P=dict(lean=0,tw=0,head=0,hipz=0,LH=0,LK=0,RH=0,RK=0,LF=0,RF=0,LS=8,LE=20,RS=8,RE=20,Lo=10,Ro=10,roll=0);P.update(pose or{})
    a,b,c=SUIT[suit];M1=mat(a,.24,coat=1,metal=.35);M2=mat(b,.24,coat=1,metal=.2);U=mat('#191b20',.6,bump=.15,scale=60);G=mat('#0a0f18',.03,coat=1);E=mat(c,.3,emit=7);K=mat('#4a4f58',.3,metal=1);rd=math.radians
    root=empty(p,rot,s);root.name='hero';J={}
    def j(n,q,par,r=(0,0,0)):e=empty(q,r,1,par);e.name=n;J[n]=e;return e
    hip=j('hips',(0,0,.96+P['hipz']),root,(rd(P['lean'])*.35,rd(P['roll']),rd(P['tw'])*-.5))
    tbox((0,0,0),(.26,.2),(.32,.23),.17,U,.04,parent=hip);tbox((0,-.115,.01),(.1,.03),(.17,.03),.15,M1,.012,parent=hip);[tbox((s_*.165,0,.0),(.05,.17),(.05,.2),.13,M1,.02,parent=hip) for s_ in(-1,1)];box((0,0,.085),(.33,.24,.04),K,.012,parent=hip)
    sp=j('spine',(0,0,.1),hip,(rd(P['lean'])*.65,0,rd(P['tw'])))
    tbox((0,0,.09),(.25,.19),(.3,.21),.2,U,.05,parent=sp);[tbox((0,-.1,.05+i*.065),(.17,.03),(.19,.03),.05,K,.01,parent=sp) for i in range(3)]
    tbox((0,.005,.32),(.31,.23),(.47,.27),.3,M1,.055,parent=sp);tbox((0,-.115,.35),(.2,.09),(.36,.07),.2,M2,.03,parent=sp);tbox((0,-.165,.345),(.05,.03),(.09,.03),.08,E,.012,parent=sp);tbox((0,0,.485),(.38,.24),(.2,.2),.07,U,.03,parent=sp)
    tbox((0,.17,.33),(.2,.12),(.28,.1),.3,M2,.03,parent=sp)
    for s_ in(-1,1):tbox((s_*.075,.235,.27),(.04,.02),(.04,.02),.16,E,.008,parent=sp)
    if jet:
        for s_ in(-1,1):cyl((s_*.17,.25,.3),.085,.42,M1,.02,r2=.06,parent=sp);cyl((s_*.17,.25,.05),.085,.1,K,.01,r2=.06,parent=sp,rot=(pi,0,0))
    hd=j('head',(0,0,.53),sp,(rd(P['head']),0,0));cyl((0,0,.0),.075,.12,U,.01,parent=hd);ball((0,.005,.165),(.142,.17,.165),M1,parent=hd);ball((0,-.035,.165),(.118,.148,.092),G,parent=hd);tbox((0,-.085,.055),(.1,.12),(.17,.15),.09,M2,.03,parent=hd);tbox((0,.03,.32),(.035,.27),(.025,.18),.04,M2,.01,parent=hd,rot=(.05,0,0));[cyl((s_*.142,.01,.15),.045,.04,K,.01,rot=(0,pi/2,0),parent=hd) for s_ in(-1,1)];[box((s_*.155,.01,.15),(.02,.03,.03),E,.005,parent=hd) for s_ in(-1,1)]
    for n,s_ in(('L',-1),('R',1)):
        sh=j(n+'S',(s_*.285,0,.42),sp,(rd(P[n+'S']),rd(-s_*P[n+'o']),0));ball((0,0,0),.082,U,parent=sh);ball((s_*.03,0,.025),(.11,.115,.1),M1,parent=sh);tbox((s_*.06,0,.0),(.09,.13),(.11,.15),.05,M2,.02,rot=(0,s_*.5,0),parent=sh);tbox((0,0,-.15),(.085,.095),(.105,.115),.22,U,.035,parent=sh)
        el=j(n+'E',(0,0,-.29),sh,(rd(P[n+'E']),0,0));ball((0,0,0),.055,K,parent=el);tbox((0,0,-.13),(.085,.09),(.125,.13),.22,M1,.03,parent=el);tbox((s_*.055,0,-.11),(.02,.05),(.03,.08),.16,M2,.01,parent=el);ball((0,-.01,-.29),(.05,.058,.062),U,parent=el)
        th=j(n+'H',(s_*.105,0,-.06),hip,(rd(P[n+'H']),0,0));ball((0,0,0),.095,U,parent=th);tbox((0,0,-.2),(.12,.135),(.175,.2),.34,U,.05,parent=th);tbox((s_*.03,-.045,-.17),(.1,.1),(.15,.12),.24,M1,.03,parent=th)
        kn=j(n+'K',(0,0,-.43),th,(rd(P[n+'K']),0,0));ball((0,0,0),.068,K,parent=kn);tbox((0,-.05,.0),(.09,.05),(.1,.05),.12,M2,.02,parent=kn);tbox((0,.005,-.2),(.095,.11),(.145,.16),.33,M1,.035,parent=kn);tbox((0,-.078,-.19),(.04,.02),(.06,.02),.2,E,.006,parent=kn)
        ft=j(n+'F',(0,.0,-.42),kn,(rd(P[n+'F']),0,0));tbox((0,-.045,-.02),(.115,.29),(.1,.17),.12,M2,.03,shift=(0,.05),parent=ft);box((0,-.045,-.085),(.12,.3,.035),U,.012,parent=ft)
    root['j']=1;return root,J
RUN=dict(lean=16,tw=10,head=-12,LH=-62,LK=48,RH=26,RK=72,LF=8,RF=30,LS=52,LE=-85,RS=-62,RE=-92,Lo=12,Ro=12)
JUMP=dict(lean=6,head=-14,LH=-58,LK=88,RH=6,RK=38,RF=38,LF=25,LS=-150,LE=-18,RS=22,RE=-40,Lo=14,Ro=22,tw=-12)
FALL=dict(lean=-4,head=16,LH=-30,LK=52,RH=-12,RK=34,LF=20,RF=20,LS=-60,LE=-40,RS=-60,RE=-40,Lo=62,Ro=62)
LAND=dict(lean=34,head=-26,LH=-82,LK=108,RH=-66,RK=104,LF=-20,RF=-34,hipz=-.36,LS=34,LE=-34,RS=34,RE=-34,Lo=26,Ro=26)
HURT=dict(lean=-24,head=28,LH=-46,LK=30,RH=-20,RK=60,LS=-70,LE=-30,RS=-40,RE=-60,Lo=70,Ro=50,tw=20,roll=14)

def dim(o):o.visible_glossy=False;return o
