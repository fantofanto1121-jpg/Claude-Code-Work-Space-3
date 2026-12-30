from obj import *
def gm(k,p,s,rx=0,ry=0,rz=0):
    V,c1,c2=OUT[k];r=empty(p,(rx,ry,rz),s);a=bowl(V,foil(c1));a.parent=r;g=D.materials.new('g');g.use_nodes=True;b=g.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=hexc(c2);b.inputs['Transmission Weight'].default_value=1;b.inputs['IOR'].default_value=1.55;b.inputs['Roughness'].default_value=0;o=crown(V,g);o.parent=r;return r
OUT['topa']=(OUT['topa'][0],'#ffd800','#fff080')
def st():
    L(1,1)
    for p,sz,c,e in(((3.4,2.6,5),.7,'#ffffff',260),((-4.4,-1.6,3.6),.8,'#dfeaff',240),((4.4,-2,3.4),.8,'#ffe9c8',220),((1.6,1.0,8),.4,'#ffffff',90),((-1.8,-1.4,8),.4,'#ffffff',90)):area(p,(0,0,0),e,sz,c)
if 's' in sys.argv[1]:
    st()
    for k,(x,y,s) in zip(('ruby','sapp','emer','diam','topa','amet'),((-.68,.62,.52),(.70,.60,.54),(-.74,-.12,.46),(.76,-.10,.46),(-.52,-.74,.5),(.54,-.74,.5))):gm(k,(x,y,-.1),s,.08*y,-.08*x,.1*x)
    m=mat('#123a8c',.3,coat=1,bump=.35,scale=7,col2='#0a1f56');box((0,0,-.62),(4,4,.3),m,0);cam((0,0,12),(0,0,0),ortho=2.1);shot(O+'isq.png',1024,1024,False)
if 'w' in sys.argv[1]:
    st();R=random.Random(5);pass
    for k,x,y,s,z in(('ruby',.05,-.42,.46,.3),('sapp',.62,-.66,.44,.4),('topa',1.20,-.58,.42,.35),('emer',1.62,-.32,.38,.1),('amet',-.02,.22,.36,0),('diam',1.42,.05,.30,0),('ruby',1.75,-.72,.26,.2),('diam',-.42,-.72,.36,.2),('emer',-.42,-.25,.26,-.1),('sapp',1.30,.62,.22,-.1)):gm(k,(x,y,z),s,R.uniform(-.2,.2),R.uniform(-.2,.2),R.uniform(-.4,.4))
    cam((0,0,12),(0,0,0),ortho=2.1);shot(O+'iw.png',1600,900,True)

if 's' in sys.argv[1]:
    L();o=cloi(0x131a3,[LP,TQ,TQ,CN],1.62);o.rotation_euler=(.12,-.12,0);cam((0,0,12),(0,0,0),ortho=2.1);shot(O+'iss.png',1024,1024,True)
if 'w' in sys.argv[1]:
    L();o=cloi(0x131a3,[LP,TQ,TQ,CN],1.55);o.rotation_euler=(.1,-.15,-.12);o.location=(.70,.10,.0);o=cloi(0x132f9,[LP,CN],.85);o.location=(1.52,.50,.0);o.rotation_euler=(0,0,-.3);cam((0,0,12),(0,0,0),ortho=2.1);shot(O+'iws.png',1600,900,True)
