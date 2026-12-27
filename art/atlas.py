from PIL import Image,ImageFilter
import glob,json,os,numpy as np
fs=sorted(glob.glob('/home/claude/momo/r/[a-z]*[0-9].png'));im={os.path.basename(f)[:-4]:Image.open(f).convert('RGBA') for f in fs}
im={k:v for k,v in im.items() if k[:-1] in('fir','pine','fern','shrub','nettle','bush','oak','aca')}
def prep(i,m):
  b=i.getbbox();i=i.crop(b);k=m/max(i.size);i=i.resize((max(4,int(i.width*k)),max(4,int(i.height*k))),3)
  # 透明な所へ色をにじませ、ふちが黒くならないようにする
  from scipy.ndimage import distance_transform_edt as edt
  a=np.array(i);ix=edt(a[...,3]<235,return_distances=False,return_indices=True);rgb=a[...,:3][ix[0],ix[1]];return Image.fromarray(np.concatenate([rgb,a[...,3:]],-1))
im['leafa0']=im['oak0'].crop((0,0,im['oak0'].width,int(im['oak0'].height*.55)));im['leafa1']=im['aca0'].crop((0,0,im['aca0'].width,int(im['aca0'].height*.42)));im.pop('oak0')
T={k:prep(v,{'oak':760,'leafa':760,'aca':700,'fir':620,'pine':600}.get(k[:-1],430)) for k,v in im.items()}
W=2048;x=y=h=0;pos={}
for k,v in sorted(T.items(),key=lambda t:-t[1].height):
  if x+v.width+8>W:x=0;y+=h+8;h=0
  pos[k]=(x,y);x+=v.width+8;h=max(h,v.height)
H=y+h;H=2048 if H<=2048 else H;print(len(T),W,H);o=Image.new('RGBA',(W,H));J={}
for k,(a,b) in pos.items():o.paste(T[k],(a,b));t=T[k];J[k]=dict(r=[a/W,1-(b+t.height)/H,(a+t.width)/W,1-b/H],w=t.width/t.height)
o.save('/home/claude/momo/site/tex/cards.webp',quality=66,exact=True);json.dump(J,open('/home/claude/momo/src/atlas.json','w'));print(os.path.getsize('/home/claude/momo/site/tex/cards.webp'),sorted(J))
Image.open('/home/claude/dl/raw/bark_diff.jpg').resize((512,512),3).save('/home/claude/momo/site/tex/bark.webp',quality=80);Image.open('/home/claude/dl/raw/bark_nor_gl.jpg').convert('RGB').resize((512,512),3).save('/home/claude/momo/site/tex/bark_n.webp',quality=80)
bg=Image.new('RGBA',o.size,'#889');bg.alpha_composite(o);bg.convert('RGB').resize((1000,1000*H//W)).save('/home/claude/momo/r/atlas.jpg')
