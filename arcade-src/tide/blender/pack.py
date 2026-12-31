from PIL import Image,ImageEnhance as E
import os,glob
O='/home/claude/tide/b/o/';T='/home/claude/tide/pub/t/'
def sat(m,c,k=1.05):a=m.getchannel('A');q=E.Contrast(E.Color(m.convert('RGB')).enhance(c)).enhance(k).convert('RGBA');q.putalpha(a);return q
for f in sorted(glob.glob(O+'f*.png')):
    m=Image.open(f.replace('/o/','/o2/')).convert('RGBA') if os.path.exists(f.replace('/o/','/o2/')) else sat(Image.open(f).convert('RGBA'),1.18,1.06);m.resize((900,round(900*m.height/m.width)),1).save(T+os.path.basename(f)[:-4]+'.webp',quality=86,method=6)
for i in range(6):
    if not os.path.exists(O+f'sp{i}.png'):continue
    m=sat(Image.open(O+f'sp{i}.png').convert('RGBA'),1.12,1.08);h=m.height;m=m.crop((0,0,m.width,int(h*.972)));m.save(T+f'sp{i}.webp',quality=84,method=6)
    b=Image.new('RGB',m.size,(168,206,226));b.paste(m,(0,0),m);w=m.height*1.5;x=(m.width-w)/2;b.crop((int(x),int(m.height*.12),int(x+w),m.height)).resize((324,190),1).save(f'/home/claude/tide/pub/ch/s{i}.webp',quality=84)
print(sum(os.path.getsize(T+f) for f in os.listdir(T))//1024,'KB')
