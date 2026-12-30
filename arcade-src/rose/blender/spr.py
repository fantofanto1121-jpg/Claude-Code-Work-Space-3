import sys,os;sys.path.insert(0,'/home/claude/b')
from pro import *
from math import sin,cos,pi
O='/home/claude/rose/b/o/'
C=['#f01828','#ff8a10','#ffd21a','#18b850','#1a6cff','#8a2af0','#ff5aa0']
def glass(c,seed,e=1.15,dark=0):
    m=D.materials.new('g');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(seed*3.1,seed*1.7,0);l.new(tc.outputs['Object'],mp.inputs[0])
    nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.5;nz.inputs['Detail'].default_value=6;nz.inputs['Distortion'].default_value=1.4;l.new(mp.outputs[0],nz.inputs['Vector']);r=n.new('ShaderNodeValToRGB');h=hexc(c);x=r.color_ramp.elements;x[0].position=.30;x[0].color=[v*.42 for v in h[:3]]+[1];x[1].position=.72;x[1].color=[min(1,v*.82+.24) for v in h[:3]]+[1];q=x.new(.52);q.color=h;l.new(nz.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color']);l.new(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=e
    v=n.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=3.2;l.new(mp.outputs[0],v.inputs['Vector']);w=n.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=5;l.new(mp.outputs[0],w.inputs['Vector']);a=n.new('ShaderNodeMath');a.operation='ADD';l.new(v.outputs['Distance'],a.inputs[0]);l.new(w.outputs[0],a.inputs[1]);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.10;l.new(a.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal']);b.inputs['Roughness'].default_value=.10 if not dark else .5;b.inputs['Coat Weight'].default_value=1 if not dark else 0;return m
def st():
    s=base(56,0,'Punchy');s.view_settings.view_transform='Khronos PBR Neutral';world('#a8b0c8','#8a7050',.9);area((-3,3.4,4),(0,0,0),190,.9,'#ffffff');area((3.2,-2,3),(0,0,0),50,1.6,'#ffd8a0');cam((0,0,10),(0,0,0),ortho=2.0)
def pane(m,w=.93,h=.16):o=box((0,0,0),(w*2,w*2,h*2),m,.13);return o
for i,c in enumerate(C):
    st();pane(glass(c,i+1));shot(O+f'g{i}.png',200,200,True)
st();pane(glass('#6a6e78',9,.12,1));L=mat('#23262c',.5,metal=.8,bump=.2,scale=12)
for a in(pi/4,-pi/4):o=box((0,0,.2),(2.5,.10,.08),L,.02,(0,0,a))
cyl((0,0,.22),.22,.12,L,.03);shot(O+'g7.png',200,200,True)
# 宝石(めあて)
for j,(c,c2) in enumerate((('#ff1a30','#ff8a80'),('#1a60ff','#9ad0ff'),('#ffc020','#fff0a0'))):
    st();G_=mat('#f0b040',.2,metal=1);n=(8,4,6)[j];ph=(pi/8,0,0)[j]
    V=[(cos(ph+2*pi*k/n)*.62,sin(ph+2*pi*k/n)*.62) for k in range(n)];o=extrude(V,.16,G_,(0,0,.0),.05)
    import bmesh
    bm=bmesh.new()
    for s,z in((.86,.10),(.62,.34),(.0,.0)):
        for x,y in V:bm.verts.new((x*s,y*s,z))
    bmesh.ops.convex_hull(bm,input=bm.verts);me=D.meshes.new('h');bm.to_mesh(me);o=D.objects.new('h',me);bpy.context.collection.objects.link(o);me.materials.append(mat(c,.05,coat=1,emit=.5));shot(O+f'm{j}.png',160,160,True)
# 石の枠: 辺と角
def stone(c='#8a8478'):return mat(c,.9,bump=.5,scale=4,col2='#5e5a52')
s=base(56,.0,'Punchy');s.view_settings.view_transform='Khronos PBR Neutral';world('#b8bcd0','#7a6a58',1.6);area((-4,5,7),(0,0,0),1700,1.8,'#fff0d8');S_=stone()
for z,w,h in((0,.92,.30),(.2,.62,.24),(.36,.30,.16)):box((0,.0+(z*.10),z),(6,w,h),S_,.07)
cam((0,0,10),(0,0,0),ortho=1.0);shot(O+'edge.png',256,256,True)
s=base(56,.0,'Punchy');s.view_settings.view_transform='Khronos PBR Neutral';world('#b8bcd0','#7a6a58',1.6);area((-4,5,7),(0,0,0),1700,1.8,'#fff0d8');S_=stone();box((0,0,.1),(1.2,1.2,.6),S_,.10)
for k in range(4):a=k*pi/2+pi/4;ball((cos(a)*.24,sin(a)*.24,.42),(.24,.24,.16),S_)
ball((0,0,.52),(.15,.15,.12),mat('#d8a840',.25,metal=1));cam((0,0,10),(0,0,0),ortho=1.36);shot(O+'corner.png',220,220,True)
