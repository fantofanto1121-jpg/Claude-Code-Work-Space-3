from PIL import Image,ImageEnhance as E,ImageFilter
import os
O='/home/claude/wagashi/b/o/';T='/home/claude/wagashi/pub/t/';os.makedirs(T,exist_ok=True)
for i in range(11):m=Image.open(O+f's{i}.png').convert('RGBA');a=m.getchannel('A');c=E.Contrast(E.Color(m.convert('RGB')).enhance(1.22)).enhance(1.05).convert('RGBA');c.putalpha(a);c.resize((420,420),1).save(T+f's{i}.webp',quality=90,method=6)
for i in range(8):
    if os.path.exists(O+f'bx{i}.png'):m=Image.open(O+f'bx{i}.png').convert('RGBA');m.save(T+f'bx{i}.webp',quality=88,method=6)
for k in range(4):
    if os.path.exists(O+f'bg{k}.png'):E.Color(Image.open(O+f'bg{k}.png').convert('RGB')).enhance(1.15).save(T+f'bg{k}.webp',quality=84,method=6)
print(sum(os.path.getsize(T+f) for f in os.listdir(T))//1024,'KB')
