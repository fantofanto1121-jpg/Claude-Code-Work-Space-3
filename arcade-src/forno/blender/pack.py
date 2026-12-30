from PIL import Image,ImageEnhance as E
import os,glob
O='/home/claude/forno/b/o/';T='/home/claude/forno/pub/t/'
def sat(m,c,k=1.0):a=m.getchannel('A');q=E.Contrast(E.Color(m.convert('RGB')).enhance(c)).enhance(k).convert('RGBA');q.putalpha(a);return q
for f in sorted(glob.glob(O+'*.png')):
    n=os.path.basename(f)[:-4];m=Image.open(f).convert('RGBA')
    if n[:2]=='fl' or n in('oven','slab','wood'):m=m.convert('RGB');m=E.Color(m).enhance(1.12);m.resize((min(1080,m.width),round(min(1080,m.width)*m.height/m.width)),1).save(T+n+'.webp',quality=80,method=6);continue
    if n[0]=='b' and n[1]=='_' or n in('soda','ball'):
        import numpy as np;h,w=m.height,m.width;y,x=np.mgrid[0:h,0:w];d=np.hypot((x-w/2)/(w/2),(y-h/2)/(h/2));a=np.asarray(m.getchannel('A')).astype(float)*np.clip((1.0-d)/.10,0,1);m.putalpha(Image.fromarray(a.astype('uint8')))
    if n in('dough','board','plate'):
        import numpy as np;h,w=m.height,m.width;y,x=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/(w*.035);a=np.asarray(m.getchannel('A')).astype(float)*np.clip(e,0,1);m.putalpha(Image.fromarray(a.astype('uint8')))
    z=420 if n[0] in'cst' and n!='soda' else 300 if n[0] in'bh' and n!='board' else 420;m=sat(m,1.18 if n[0]!='h' else 1.08,1.04);m.thumbnail((z,z),1);m.save(T+n+'.webp',quality=86,method=6)
print(sum(os.path.getsize(T+f) for f in os.listdir(T))//1024,'KB',len(os.listdir(T)))
