from PIL import Image,ImageFilter
import os
O='/home/claude/lamp/b/o/';T='/home/claude/lamp/pub/t/';B=Image.new('RGBA',(800,600))
for i,k in enumerate(('red','ora','grn','blu','pur','wht','dark','iron','bomb','wind','rain')):
    m=Image.open(O+k+'.png').convert('RGBA');s=200;B.paste(m.resize((s,s),1),(i%4*200,i//4*200))
B.save(T+'lamp.webp',quality=92,method=6);Image.open(O+'tube.png').convert('RGBA').resize((200,256),1).save(T+'tube.webp',quality=90)
for k in 'pl':
    f=O+f'bg{k}f.png';f=f if os.path.exists(f) else O+f'bg{k}t.png'
    if os.path.exists(f):Image.open(f).convert('RGB').resize((1000,2000) if k=='p' else (1800,832),1).filter(ImageFilter.UnsharpMask(2,50,2)).save(T+f'bg{k}.webp',quality=85)
