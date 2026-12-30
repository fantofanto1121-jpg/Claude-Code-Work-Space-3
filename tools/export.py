# 描き出した絵を各サイズに書き出す
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
I='gomoku/img/'
L=lambda n:Image.open(f'/tmp/{n}.png').convert('RGB')
def vignette(im,a=.45):
    w,h=im.size;m=Image.new('L',(w,h),int(255*(1-a)));ImageDraw.Draw(m).ellipse([-w*.05,-h*.08,w*1.05,h*1.05],fill=255)
    return Image.composite(im,Image.new('RGB',(w,h),(12,8,6)),m.filter(ImageFilter.GaussianBlur(w*.14)))
ic=vignette(L('icon'))
for n,s in [('icon-512',512),('icon-192',192),('apple-touch-icon',180),('favicon',64)]: ic.resize((s,s),Image.LANCZOS).save(I+n+'.png',optimize=True)
L('wide').save(I+'hero-wide.webp',quality=84);L('tall').save(I+'hero-tall.webp',quality=84)
og=L('wide').resize((1200,675),Image.LANCZOS).crop((0,22,1200,652))
g=Image.linear_gradient('L').rotate(-90).resize((700,630));sh=Image.new('L',(1200,630),0);sh.paste(g.point(lambda v:int(v*.92)),(0,0))
og=Image.composite(Image.new('RGB',og.size,(8,6,5)),og,sh)
F='/home/claude/deps/node_modules/@fontsource/'
d=ImageDraw.Draw(og)
d.text((62,240),'五目並べ',font=ImageFont.truetype(F+'yuji-boku/files/yuji-boku-japanese-400-normal.woff2',96),fill=(236,231,220))
d.text((70,372),'斜めの一手で、勝負が決まる',font=ImageFont.truetype(F+'shippori-mincho/files/shippori-mincho-japanese-600-normal.woff2',27),fill=(220,168,102))
og.save(I+'og.jpg',quality=88)
ic.resize((512,512),Image.LANCZOS).save('art/gomoku.webp',quality=90)
vignette(L('card'),.3).resize((960,540),Image.LANCZOS).save('art/gomoku-c.webp',quality=86)
