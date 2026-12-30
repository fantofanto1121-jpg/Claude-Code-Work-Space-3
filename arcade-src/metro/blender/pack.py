from PIL import Image,ImageEnhance as E
import numpy as np,glob,os
O='/home/claude/metro/b/o/';T='/home/claude/metro/pub/t/'
for f in glob.glob(O+'*.png'):
    n=os.path.basename(f)[:-4];m=E.Color(Image.open(f).convert('RGB')).enhance(.95).resize((224,224),1);m.save(T+n+'.webp',quality=84,method=6)
    # 線路が来る前の街: 夜の色
    a=np.asarray(m).astype(float);g=a@[.3,.59,.11];q=g[...,None]*.55+a*.45;q=q*np.array([.36,.47,.72])*.86+np.array([14,24,48]);Image.fromarray(np.clip(q,0,255).astype('uint8')).save(T+'n_'+n+'.webp',quality=82,method=6)
print(sum(os.path.getsize(T+f) for f in os.listdir(T))//1024,'KB',len(os.listdir(T)))
