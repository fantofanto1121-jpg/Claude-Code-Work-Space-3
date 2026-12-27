import sys
from PIL import Image
f=sys.argv[2:];ims=[Image.open('/home/claude/momo/r/'+x) for x in f];h=int(sys.argv[1]);ims=[i.convert('RGB').resize((i.width*h//i.height,h)) for i in ims]
R=[[]];w=0
for i in ims:
  if w+i.width>1960:R.append([]);w=0
  R[-1].append(i);w+=i.width+6
o=Image.new('RGB',(1960,len(R)*(h+6)))
for y,r in enumerate(R):
  x=0
  for i in r:o.paste(i,(x,y*(h+6)));x+=i.width+6
o.save('/home/claude/momo/r/M.jpg',quality=88)
