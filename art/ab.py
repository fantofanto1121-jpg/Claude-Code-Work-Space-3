import sys
from PIL import Image
K=sys.argv[1:];o=Image.new('RGB',(512*len(K),512),'#7f9a86')
for i,k in enumerate(K):m=Image.open(f'/home/claude/momo/hair/c{k}.png').convert('RGBA');o.paste(m,(i*512,0),m)
o.save('/home/claude/momo/hair/ab.jpg',quality=90)
