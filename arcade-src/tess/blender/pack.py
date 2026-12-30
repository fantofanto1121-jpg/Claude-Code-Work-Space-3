from PIL import Image,ImageEnhance as E
import os
def br(i):
    a=i.getchannel('A');q=E.Brightness(i.convert('RGB')).enhance(1.28);q.putalpha(a);return q
O='/home/claude/tess/b/o/';T='/home/claude/tess/pub/t/'
for i in range(6):br(Image.open(O+f't{i}.png').convert('RGBA').resize((224,224),1)).save(T+f't{i}.webp',quality=92,method=6)
E.Color(Image.open(O+'dig.png').convert('RGB')).enhance(1.1).save(T+'dig.webp',quality=82,method=6);Image.open(O+'marble.png').convert('RGB').save(T+'marble.webp',quality=86)
