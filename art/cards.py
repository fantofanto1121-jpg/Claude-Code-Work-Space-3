import sys;sys.path.insert(0,'/home/claude/game/art')
from lib import *
J=[('fir_sapling_medium','fir',640),('pine_sapling_medium','pine',640),('fern_02','fern',448),('shrub_04','shrub',512),('nettle_plant','nettle',448),('searsia_lucida','bush',512),('island_tree_01','oak',900),('tree_small_02','aca',900)]
from PIL import Image
for n,k,px in J:
  s=reset();world(s,D+'hd-mountains-and-hills/spaichingen_hill/spaichingen_hill_1k.hdr',1.5,90);s.view_settings.view_transform='Standard';s.view_settings.look='None';s.cycles.samples=40
  p,ms=load(n);ms=[o for o in ms if (bounds([o])[1]-bounds([o])[0]).length>1e-4];ms.sort(key=lambda o:-(bounds([o])[1]-bounds([o])[0]).z)
  one=k in('oak','aca');G=[ms] if one else [[o] for o in ms[:3]]
  for i,g in enumerate(G):
    for o in ms:o.hide_render=o not in g
    b=bounds(g);z=b[1]-b[0];c=(b[0]+b[1])/2
    for o in list(bpy.data.objects):
      if o.type=='CAMERA':bpy.data.objects.remove(o)
    w=max(z.x,.001)*1.02;h=z.z*1.02;m=max(w,h);s.render.resolution_x=max(8,int(px*w/m));s.render.resolution_y=max(8,int(px*h/m));o=cam(s,m,0,m*3);o.location=(c.x,c.y-m*3,c.z);o.data.clip_end=m*20
    f=f'/home/claude/momo/r/{k}{i}.png';s.render.filepath=f;bpy.ops.render.render(write_still=True);print('@@',k,i,s.render.resolution_x,s.render.resolution_y,[round(v,2) for v in z],flush=True)
