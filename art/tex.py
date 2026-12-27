# ボールの絵柄(正距円筒)と明るさだけの布
from PIL import Image,ImageDraw,ImageFont
import glob,numpy as np
F='/home/claude/dl/npm/node_modules/@fontsource/barlow-condensed/files/'
COL=['#f4efe2','#e8b11c','#1f4f9e','#c62f25','#4b2f78','#dc6a1e','#16693f','#7c2026','#17181a']
def ball(n,s=1024):
  c=COL[n if n<9 else n-8];W=s;H=s//2
  im=Image.new('RGB',(W*2,H*2),c if n<9 else COL[0]);d=ImageDraw.Draw(im)
  if n>8:d.rectangle([0,H*2*.27,W*2,H*2*.73],fill=c)
  if n:
    r=H*2*.105
    f=ImageFont.truetype('/tmp/num.ttf',int(r*1.45))
    for cx in(W*.5,W*1.5):
      d.ellipse([cx-r,H-r,cx+r,H+r],fill='#f7f3e8');d.text((cx,H+r*.02),str(n),font=f,fill='#17181a',anchor='mm')
      if n in(6,9):d.rectangle([cx-r*.3,H+r*.62,cx+r*.3,H+r*.7],fill='#17181a')
  return im.resize((W,H),3)
if __name__=='__main__':
  for i in range(16):ball(i).save(f'b{i}.png')
  T='/home/claude/dl/tex/'
  for k,o in(('floor.carpet-wool','wool'),('fabric.velvet','velvet')):
    a=np.asarray(Image.open(f'{T}{k}_0_diff.jpg.webp').convert('L')).astype(float);a=np.clip(a/a.mean()*200,0,255);Image.fromarray(a.astype('uint8')).save(o+'.png')
  for f in glob.glob(T+'*.webp'):Image.open(f).convert('RGB').save('/home/claude/nice/art/'+f.split('/')[-1].replace('.jpg.webp','.png'))
