import bpy,sys,math
sys.path.insert(0,'/home/claude/pin/b')
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='/home/claude/pin/pub/m/pin.glb');C=bpy.context;D=bpy.data
pos={'table':(0,0,0),'hull':(0,0,0),'lant':(9,-8,0),'lantg':(9,-8,0),'buoy':(9,-5,0),'buoyg':(9,-5,0),'flip':(9,-3,0),'flipr':(9,-3,0),'cannon':(10,0,0),'chest':(10,3,0),'lid':(10,3.4,.56),'kraken':(10,6,0),'tent':(13,-8,.6),'arm0':(14,-3,1.5),'arm1':(14,2,2),'arm2':(14,7,2),'barrel':(13,10,0),'crate':(11,10,0)}
for o in list(D.objects):
    if o.name in pos:o.location=pos[o.name]
s=C.scene;s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=True;s.render.resolution_x=1100;s.render.resolution_y=1000;w=D.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,.9,1);l=D.lights.new('s','SUN');l.energy=3;o=D.objects.new('s',l);o.rotation_euler=(.6,.3,0);C.collection.objects.link(o)
c=D.cameras.new('c');c.lens=50;o=D.objects.new('c',c);C.collection.objects.link(o);o.location=(3.5,-32,26);o.rotation_euler=(math.radians(52),0,0);s.camera=o;s.render.filepath='/home/claude/shots/p.png';bpy.ops.render.render(write_still=True)
