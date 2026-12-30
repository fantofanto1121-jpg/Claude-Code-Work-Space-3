import sys,os;sys.path.insert(0,'/home/claude/b')
from pro import *
from math import sin,cos,pi
from PIL import Image,ImageDraw,ImageFilter
O='/home/claude/lamp/b/o/';os.makedirs(O,exist_ok=True)
C={'red':'#ff2a18','ora':'#ff9a1a','grn':'#28c86a','blu':'#2a7aff','pur':'#b44aff','wht':'#fff0d0'}
def crest(k,S=512):
    """墨の紋"""
    m=Image.new('L',(S*2,S*2));d=ImageDraw.Draw(m);c=S;R=S*.52
    P=lambda a,r:(c+math.cos(a)*r,c+math.sin(a)*r)
    if k=='red': # 桜
        for i in range(5):
            a=-pi/2+i*2*pi/5;q=[]
            for j in range(41):t=j/40*2*pi;u=.60+.44*math.cos(t);w=.36*math.sin(t)*(1+.25*math.cos(t));q.append((c+R*(math.cos(a)*u-math.sin(a)*w),c+R*(math.sin(a)*u+math.cos(a)*w)))
            d.polygon(q,fill=255);d.polygon([P(a-.13,R*1.16),P(a+.13,R*1.16),P(a,R*.86)],fill=0);e=a+pi/5;d.line([(c,c),P(e,R*.9)],fill=0,width=int(R*.05))
        for i in range(5):a=-pi/2+i*2*pi/5;d.line([P(a,R*.16),P(a,R*.46)],fill=0,width=int(R*.045));x,y=P(a,R*.5);d.ellipse((x-R*.05,y-R*.05,x+R*.05,y+R*.05),fill=0)
    elif k=='blu': # 青海波
        for y in range(-3,4):
            for x in range(-3,4):
                X=c+(x+(y%2)*.5)*R*.72;Y=c+y*R*.36+R*.25
                for r,f in((.36,255),(.29,0),(.22,255),(.15,0),(.08,255)):d.pieslice((X-R*r,Y-R*r,X+R*r,Y+R*r),180,360,fill=f)
        z=Image.new('L',m.size);ImageDraw.Draw(z).ellipse((c-R,c-R,c+R,c+R),fill=255);m=Image.composite(m,Image.new('L',m.size),z)
    elif k=='ora': # 月とすすき
        d.ellipse((c-R,c-R,c+R,c+R),fill=255);d.ellipse((c-R*.62,c-R*1.08,c+R*1.18,c+R*.72),fill=0)
        for i,(a,l) in enumerate(((-1.15,1.25),(-1.45,1.45),(-1.75,1.15))):
            x0,y0=c+R*(.25-.0*i),c+R*.95;q=[(x0+math.cos(a)*R*l*t+(.18*R*t*t),y0+math.sin(a)*R*l*t) for t in[j/12 for j in range(13)]];d.line(q,fill=255,width=int(R*.05))
    elif k=='grn': # 笹
        for y,w in((-.62,.62),(-.08,.84),(.46,1.06)):
            Y=c+R*y
            for x in(-.5,0,.5):X=c+R*w*x;r=R*w*.42;d.ellipse((X-r,Y-r*(1.0 if x==0 else .8),X+r,Y+r*.62),fill=255)
            d.rectangle((c-R*1.2,Y+R*.17,c+R*1.2,Y+R*.24),fill=0)
        d.rectangle((c-R*.09,c+R*.62,c+R*.09,c+R*1.02),fill=255)
    elif k=='pur': # 蝶
        for s in(-1,1):
            q=[(c+s*R*x,c+R*y) for x,y in((.04,-.1),(.25,-.62),(.70,-.86),(1.02,-.66),(.98,-.26),(.70,.02),(.10,.10))];d.polygon(q,fill=255);q=[(c+s*R*x,c+R*y) for x,y in((.06,.12),(.62,.10),(.84,.34),(.72,.74),(.44,.86),(.20,.55))];d.polygon(q,fill=255)
            d.ellipse((c+s*R*.66-R*.13,c-R*.62,c+s*R*.66+R*.13,c-R*.36),fill=0);d.ellipse((c+s*R*.5-R*.09,c+R*.34,c+s*R*.5+R*.09,c+R*.52),fill=0);d.line([(c,c-R*.2),(c+s*R*.12,c-R*.62),(c+s*R*.30,c-R*.92)],fill=255,width=int(R*.05))
        d.ellipse((c-R*.06,c-R*.25,c+R*.06,c+R*.55),fill=255)
    else: # 麻の葉
        for i in range(6):
            a=i*pi/3-pi/2;d.polygon([(c,c),P(a-pi/6,R*.58),P(a,R*1.0),P(a+pi/6,R*.58)],fill=255);
        for i in range(12):a=i*pi/6-pi/2;d.line([(c,c),P(a,R*(1.0 if i%2==0 else .58))],fill=0,width=int(R*.055))
    return m.resize((S,S),1)
def paper(col,k,lit=1):
    im=crest(k) if k else Image.new('L',(8,8));im.save(O+f'_c{k}.png');m=D.materials.new('p');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sp.inputs[0]);cb=n.new('ShaderNodeCombineXYZ')
    for i,o in((0,'X'),(1,'Z')):
        a=n.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.62;a.inputs[2].default_value=.5;l.new(sp.outputs[o],a.inputs[0]);l.new(a.outputs[0],cb.inputs[i])
    t=n.new('ShaderNodeTexImage');t.image=D.images.load(O+f'_c{k}.png');t.image.colorspace_settings.name='Non-Color';t.extension='CLIP';l.new(cb.outputs[0],t.inputs[0])
    lw=n.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.36;rp=n.new('ShaderNodeValToRGB');e=rp.color_ramp.elements;c=hexc(col);h=[min(1,x*.78+.27) for x in c[:3]]+[1];e[0].position=0;e[0].color=h;e[1].position=1;e[1].color=[x*.35 for x in c[:3]]+[1];q=e.new(.38);q.color=c;l.new(lw.outputs['Facing'],rp.inputs[0])
    ink=n.new('ShaderNodeMix');ink.data_type='RGBA';l.new(t.outputs[0],ink.inputs[0]);l.new(rp.outputs[0],ink.inputs[6]);ink.inputs[7].default_value=[x*.10 for x in c[:3]]+[1];l.new(ink.outputs[2],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.05*lit;l.new(ink.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.75;return m
def st():
    s=base(48,0,'Punchy');s.view_settings.view_transform='Khronos PBR Neutral';world('#3a4a70','#2a1c14',.5);area((-3,-6,5),(0,0,0),260,2,'#ffe6c0');area((4,-4,-1),(0,0,0),70,2,'#8fb0ff');cam((0,-14,0),(0,0,0),ortho=2.4)
def body(mt,cap,H=.90,rib=13):
    P=[];n=160
    for i in range(n+1):
        z=-H+2*H*i/n;r=(1-abs(z/1.02)**2.6)**.5*1.0;r=max(.38,r);r+=.018*abs(sin(pi*rib*i/n))-.012;P.append((r,z))
    lathe([(0,-H)]+P+[(0,H)],mt)
    for s in(-1,1):cyl((0,0,s*(H+.03)),.44,.13,cap,.03);ring((0,0,s*(H-.02)),.44,.03,mat('#c8963c',.3,metal=1))
    tube([(.0,0,H+.08),(0,0,H+.22)],.03,mat('#2a1c14',.8))
def all_():
    lac=mat('#1a1210',.25,coat=1)
    for k,c in C.items():
        st();lac=mat('#1a1210',.25,coat=1);body(paper(c,k),lac);shot(O+f'{k}.png',256,256,True)
    st();body(paper('#8a8f9c','wht',.10),mat('#16181c',.4));shot(O+'dark.png',256,256,True)
    # 鉄の灯ろう
    st();I=mat('#4a4f58',.42,metal=.9,bump=.35,scale=14);cyl((0,0,0),.86,1.36,mat('#ffb84a',.6,emit=1.1),.02,v=6);[cyl((0,0,z),.98,.16,I,.03,v=6) for z in(-.74,.72)];lathe([(1.02,.78),(.60,.98),(.18,1.10),(.10,1.2),(0,1.2)],I,n=6)
    for i in range(6):a=i*pi/3;box((cos(a)*.90,sin(a)*.90,0),(.12,.12,1.4),I,.02)
    for z in(-.36,0,.36):cyl((0,0,z),.90,.07,I,.01,v=6)
    for i in range(6):a=i*pi/3+pi/6;box((cos(a)*.80,sin(a)*.80,0),(.06,.06,1.4),I,.01)
    shot(O+'iron.png',256,256,True)
    # 花火玉、虹のとんぼ玉、風鈴
    st();p=mat('#c89a5a',.8,bump=.5,scale=9,col2='#a87838');ball((0,0,0),(.92,.92,.92),p)
    for i in range(3):ring((0,0,0),.925,.045,mat('#7a5226',.8),(pi/2*(i==1),pi/2*(i==2),0))
    m=mat('#b3201a',.6);cyl((0,-.80,0),.44,.26,m,.03,rot=(pi/2,0,0));ring((0,-.93,0),.40,.03,mat('#f0d090',.5),(pi/2,0,0));[tube([(cos(a)*.06,-.95,sin(a)*.06),(cos(a)*.32,-.95,sin(a)*.32)],.045,mat('#ffe6b0',.5,emit=.6)) for a in[i*pi/4 for i in range(8)]];tube([(0,0,.9),(.06,0,1.06),(.02,0,1.18)],.05,mat('#e8dcc0',.8));shot(O+'bomb.png',256,256,True)
    st();g=D.materials.new('g');g.use_nodes=True;n=g.node_tree.nodes;l=g.node_tree.links;b=n['Principled BSDF'];w=n.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=.55;w.inputs['Distortion'].default_value=5;w.bands_direction='DIAGONAL';r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=hexc('#ff3a2a');e[1].color=hexc('#b44aff')
    for q,c in((.2,'#ffa020'),(.4,'#ffe850'),(.6,'#38d878'),(.8,'#3a8aff')):x=e.new(q);x.color=hexc(c)
    l.new(w.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);l.new(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.55;b.inputs['Roughness'].default_value=.04;b.inputs['Coat Weight'].default_value=1;ball((0,0,0),(.94,.94,.94),g);[cyl((0,0,s*.95),.16,.08,mat('#d8a640',.2,metal=1),.02) for s in(-1,1)];shot(O+'rain.png',256,256,True)
    st();gl=D.materials.new('g');gl.use_nodes=True;b=gl.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=hexc('#bfeaff');b.inputs['Transmission Weight'].default_value=.75;b.inputs['Roughness'].default_value=.03;b.inputs['IOR'].default_value=1.3;b.inputs['Coat Weight'].default_value=1;b.inputs['Emission Color'].default_value=hexc('#5ac8f0');b.inputs['Emission Strength'].default_value=.22;lathe([(.0,.92),(.35,.86),(.66,.62),(.80,.25),(.80,-.10),(.70,-.42),(.66,-.42),(.74,-.1),(.74,.25),(.6,.56),(.3,.78),(0,.84)],gl);tube([(0,0,.9),(0,0,1.15)],.035,mat('#c8301c',.7));tube([(0,0,.3),(0,0,-.55)],.02,mat('#c8301c',.7));box((0,0,-.80),(.40,.02,.56),mat('#fff4dc',.8,emit=.35),.01);[ball((x,-.70+abs(x)*.4,z),(.13,.05,.08),mat('#e8402a',.3,emit=.5)) for x,z in((-.25,.15),(.22,-.12))];shot(O+'wind.png',256,256,True)
    # 手筒: 竹と縄
    st();b=mat('#b89a4a',.4,coat=.4,bump=.1,scale=30,col2='#94783a');cyl((0,0,0),.34,1.9,b,.02);[cyl((0,0,z),.37,.09,mat('#8a6c30',.5),.03) for z in(-.62,.1,.80)]
    ro=mat('#d8c08a',.9,bump=.6,scale=30)
    for i in range(9):ring((0,0,-.52+i*.065),.375,.042,ro);
    for i in range(5):ring((0,0,.26+i*.065),.375,.042,ro)
    cyl((0,0,.96),.28,.04,mat('#120c08',.9),.0);cyl((0,-.36,-.26),.0,.0,ro);shot(O+'tube.png',200,256,True)
all_()
