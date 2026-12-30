from PIL import Image,ImageEnhance as E
import os
O='/home/claude/tall/b/o/';T='/home/claude/tall/pub/t/'
for f in os.listdir(O):
    i=Image.open(O+f).convert('RGBA');a=i.getchannel('A');q=E.Color(E.Brightness(i.convert('RGB')).enhance(1.12)).enhance(1.12);q.putalpha(a);q.save(T+f[:-4]+'.webp',quality=88,method=6)
