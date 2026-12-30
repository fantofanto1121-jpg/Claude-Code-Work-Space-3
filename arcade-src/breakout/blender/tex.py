import subprocess,glob
from PIL import Image
P='/home/claude/dl/ph/'
T={'b0':('stone4','sandstone_cracks'),'b1':('stone4','stone_wall_02'),'b2':('stone4','tiger_rock'),'b3':('stone','dark_rock'),'b4':('ground3','ground_grey'),'g0':('ground1','dirt_floor'),'g1':('ground2','forest_leaves_02'),'g2':('ground1','cracked_red_ground'),'g3':('ground1','burned_ground_01'),'g4':('ground2','grass_path_2'),'metal':('metal','metal_plate_02'),'wood':('wood','brown_planks_09'),'wall':('stone4','rustic_stone_wall')}
for k,(r,n) in T.items():
    subprocess.run(['git','-C',P+r,'checkout','-q','HEAD','--',n+'/1k'],check=True)
    f=glob.glob(f'{P}{r}/{n}/1k/**/*.*',recursive=True);d=[x for x in f if '_diff_' in x or '_diffuse_' in x or '_col_' in x or '_coll1_' in x or '_albedo_' in x][0];g=[x for x in f if '_nor_gl_' in x][0];s=1024 if k[0] in 'bg' else 768
    Image.open(d).convert('RGB').resize((s,s),1).save(f'pub/t/{k}.webp',quality=80);Image.open(g).convert('RGB').resize((s,s),1).save(f'pub/t/{k}n.webp',quality=82)
