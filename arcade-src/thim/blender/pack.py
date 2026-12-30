from PIL import Image,ImageEnhance as E
import os,glob
O='/home/claude/thim/b/o/';T='/home/claude/thim/pub/t/'
for f in sorted(glob.glob(O+'*.png')):
    n=os.path.basename(f)[:-4];m=Image.open(f).convert('RGBA')
    if n[:2]=='bg':E.Color(m.convert('RGB')).enhance(1.1).save(T+n+'.webp',quality=82,method=6);continue
    a=m.getchannel('A');q=E.Color(m.convert('RGB')).enhance(1.15).convert('RGBA');q.putalpha(a);q.thumbnail((1000,240) if n=='box' else (240,240),1);q.save(T+n+'.webp',quality=88,method=6)
    os.makedirs('/home/claude/thim/pub/ch',exist_ok=True)
for i in range(3):
    if os.path.exists(O+f'bg{i}.png'):m=Image.open(O+f'bg{i}.png').convert('RGB');w=m.width;m.crop((0,0,w,w)).resize((240,240),1).save(f'/home/claude/thim/pub/ch/k{i}.webp',quality=85)
print(sum(os.path.getsize(T+f) for f in os.listdir(T))//1024,'KB')
