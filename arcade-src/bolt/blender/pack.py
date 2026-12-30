from PIL import Image,ImageEnhance as E,ImageFilter as F
import numpy as np,json,os
B='/home/claude/bolt/';O=B+'b/o/';T=B+'pub/t/';U=json.load(open(B+'src/use.json'))
def g(i,b,c):
    a=i.getchannel('A');q=E.Color(E.Brightness(i.convert('RGB')).enhance(b)).enhance(c);q.putalpha(a);return q
# 金物は上から見ると平らなので、斜めの映りこみを足す
def shine(i,s=.22):
    a=np.asarray(i,float);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w];t=(x*.8+y*.6)/(w);v=np.exp(-((t-.42)/.09)**2)*s+np.exp(-((t-.60)/.03)**2)*s*.7-np.exp(-((t-.95)/.25)**2)*s*.7;a[...,:3]=np.clip(a[...,:3]*(1+v[...,None])+v[...,None].clip(0)*46,0,255);return Image.fromarray(a.astype('uint8'),'RGBA')
for k,ms in U.items():
    for m in ms:
        i=Image.open(O+f'{k}_{m}.png').convert('RGBA');i=g(i,1.12 if m in('cr','st') else 1.18,1.12);i=shine(i,.24 if m in('br','st','co') else .10) if m!='wa' else i;i.save(T+f'{k}_{m}.webp',quality=90,method=6)
    a=Image.open(O+f'{k}_{ms[0]}.png').getchannel('A');n=a.width;p=int(n*.06);l=Image.new('L',(n+2*p,)*2,0);l.paste(a,(p,p));l=l.filter(F.GaussianBlur(7)).resize((l.width//3,)*2,1);q=Image.new('RGBA',l.size,(30,16,6,0));q.putalpha(l);q.save(T+f'{k}_sh.webp',quality=80)
for i in range(8):g(Image.open(O+f'n{i}.png').convert('RGBA'),1.08,1.2).save(T+f'n{i}.webp',quality=92,method=6)
for i in range(4):
    r=Image.open(O+f'bg{i}.png').convert('RGB');E.Color(E.Brightness(r).enhance((1.0,1.05,1.25,1.1)[i])).enhance(1.05).save(T+f'bg{i}.webp',quality=82,method=6)
