from pro import *
import glob,outline
from fontTools.ttLib import TTFont
T={'run':(['NIGHT','DASH'],'anton','#ffb23a','#8c2a08',.16),'flappy':(['CANYON','RACER'],'racing-sans-one','#f4f0e8','#a3301a',.0),'jumper':(['SKY','CLIMB'],'saira-extra-condensed','#dfe6ee','#1f56a8',.0),'breakout':(['BRICK','& BRASS'],'abril-fatface','#e3a53c','#4a2a0c',0),'snake':(['GOLD','SERPENT'],'cinzel','#efb63f','#4d2c06',0),'io':(['GRAVITY'],'michroma','#e6ebf4','#3a4a78',0),'shooter':(['STEEL','SKY'],'black-ops-one','#cfd6de','#9a2414',0),'rhythm':(['TAP','BEAT'],'alfa-slab-one','#ffcf6b','#8f1c2c',.0),'whack':(['QUICK','HAMMER'],'russo-one','#ffb02e','#33373f',.0),'idle':(['DONUT','WORKS'],'righteous','#f6a3bb','#4a2314',0)}
os.makedirs('title',exist_ok=True)
for g in sys.argv[1:] or T:
    L,f,c1,c2,sl=T[g]
    d=f'npm/node_modules/@fontsource/{f}/files/';w=max((p for p in glob.glob(d+f'{f}-latin-[0-9]*-normal.woff2')),key=lambda p:(int(p.split('-')[-2])==800,int(p.split('-')[-2])));x=TTFont(w);x.flavor=None;x.save(f'f/{g}.ttf')
    base(64,.7);world('#a9bbdc','#8a6a50',1.25);area((-6,-7,6),(0,0,0),1500,5,'#fff0d8');area((7,-4,-1),(0,0,0),900,3,'#ff9a58');area((-7,-4,-3),(0,0,0),500,3,'#6f9cf0');area((0,-6,8),(0,0,0),700,6,'#ffffff')
    F=D.fonts.load(os.path.abspath(f'f/{g}.ttf'));root=empty();W=[];y=0
    for i,ln in enumerate(L):
        r=[]
        for off,ex,bev,z,m in((0,.1,.028,.16,mat(c1,.2,metal=.92,bump=.04,scale=14)),(.03,.16,.02,-.08,mat(c2,.35,coat=.8,metal=.3))):
            c=D.curves.new('T','FONT');c.body=ln;c.font=F;c.size=1;c.extrude=ex;c.bevel_depth=bev;c.bevel_resolution=3;c.offset=off if off==0 else .012;c.align_x='CENTER';c.materials.append(m);c.space_character=1.06;c.shear=sl+.12*(g in('run','flappy','shooter','jumper','whack'));o=D.objects.new('T',c);bpy.context.collection.objects.link(o);o.parent=root;o.location=(0,0,z);r.append(o)
        bpy.context.view_layer.update();W.append((r,r[0].dimensions.x,r[0].dimensions.y))
    mx=max(w for _,w,_ in W);y=0
    for r,w,h in W:
        k=min(1.9,mx/w) if len(W)>1 else 1
        for o in r:o.scale=(k,k,1 if k<1.3 else 1.25);o.location.y=y-h*k
        y-=h*k+.13
    root.rotation_euler=(pi/2-.16,0,0);bpy.context.view_layer.update();hh=-y;s=min(8.6/mx,3.9/hh);root.scale=(s,)*3
    cam((0,-16,-hh*s/2-.6),(0,0,-hh*s/2),60);shot(f'out/ti-{g}.png',1500,800)
    outline.outline(f'out/ti-{g}.png',f'title/{g}.png','#0d1016',w=9,sh=14,shc=(0,0,0,170),maxw=1000)
