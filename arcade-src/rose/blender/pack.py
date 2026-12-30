from PIL import Image,ImageFilter
import os
O='/home/claude/rose/b/o/';T='/home/claude/rose/pub/t/';B=Image.new('RGBA',(1600,200))
for i in range(8):B.paste(Image.open(O+f'g{i}.png').convert('RGBA'),(i*200,0))
B.save(T+'glass.webp',quality=92,method=6);M=Image.new('RGBA',(480,160))
for i in range(3):
    m=Image.open(O+f'm{i}.png').convert('RGBA').resize((190,190),1).crop((15,15,175,175));s=Image.new('RGBA',(160,160));s.putalpha(m.getchannel('A').filter(ImageFilter.GaussianBlur(6)));s.alpha_composite(m);M.paste(s,(i*160,0))
M.save(T+'gem.webp',quality=92)
for k in('edge','corner'):Image.open(O+k+'.png').convert('RGBA').resize((256,256),1).save(T+k+'.webp',quality=90)
for k in 'pl':
    f=O+f'bg{k}f.png';f=f if os.path.exists(f) else O+f'bg{k}t.png'
    Image.open(f).convert('RGB').resize((1000,2000) if k=='p' else (1800,832),1).filter(ImageFilter.UnsharpMask(2,40,2)).save(T+f'bg{k}.webp',quality=85)
