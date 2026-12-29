from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
from fontTools.ttLib import TTFont
t=TTFont('out/font/barlow.woff2');t.flavor=None;t.save('/tmp/barlow.ttf')
a=ImageEnhance.Color(Image.open('art-icon.png').convert('RGB')).enhance(1.08).convert('RGBA')
a=a.crop((70,90,1000,1020)).resize((1024,1024),Image.LANCZOS)
# 左上に青い駐車場の「P」の標識
sh=Image.new('RGBA',a.size);ImageDraw.Draw(sh).rounded_rectangle((52,66,386,400),76,fill=(10,16,30,130));a.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)))
d=ImageDraw.Draw(a);d.rounded_rectangle((48,48,382,382),76,fill=(247,243,233));d.rounded_rectangle((68,68,362,362),58,fill=(47,102,173))
f=ImageFont.truetype('/tmp/barlow.ttf',290);b=d.textbbox((0,0),'P',font=f);d.text((215-(b[0]+b[2])/2,215-(b[1]+b[3])/2),'P',font=f,fill=(247,243,233))
a=a.convert('RGB')
for n,s in(('icon-512',512),('icon-192',192),('apple-touch-icon',180)):a.resize((s,s),Image.LANCZOS).save(f'out/{n}.png',optimize=True)
a.resize((512,512),Image.LANCZOS).save('card.webp',quality=88,method=6)
ImageEnhance.Color(Image.open('art-wide.png').convert('RGB')).enhance(1.06).crop((120,90,1800,1035)).resize((960,540),Image.LANCZOS).save('card-c.webp',quality=86,method=6)
