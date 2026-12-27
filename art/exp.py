import sys;sys.path.insert(0,'/home/claude/game/art')
from lib import *
O={'tea':('tea_set_01',['cup_small_01','saucer_circular_04','teapot_01']),'pump':('tire_pump',0),'hammer':('wooden_hammer_01',0),'stapler':('vintage_stapler',['base','top']),'cat':('concrete_cat_statue',0),'kettle':('vintage_electric_kettle',0),'megaphone':('Megaphone_01',0),'clock':('alarm_clock_01',0),'vase':('antique_ceramic_vase_01',0),'jug':('jug_01',0),'bust':('marble_bust_01',0),'croissant':('croissant',0),'pan':('brass_pan_01',0),'chest':('treasure_chest',0),'duck':('rubber_duck_toy',0)}
for k,(n,kp) in O.items():
  reset();p,ms=load(n,kp or None)
  if k=='tea':
    for o in ms:
      b=bounds([o]);o.name=o.name.replace('tea_set_01_','');c=(b[0]+b[1])/2;o.matrix_world=Matrix.Translation(-Vector((c.x,c.y,b[0].z)))@o.matrix_world if 'lid' not in o.name else o.matrix_world
      print('@@',o.name,[round(v,3) for v in b[0]],[round(v,3) for v in b[1]])
  t=sum(len(o.data.polygons) for o in ms)
  if t>14000:
    for o in ms:
      m=o.modifiers.new('d','DECIMATE');m.ratio=14000/t
  bpy.ops.export_scene.gltf(filepath=f'/home/claude/dl/glb/{k}.glb',export_apply=True,export_yup=True)
