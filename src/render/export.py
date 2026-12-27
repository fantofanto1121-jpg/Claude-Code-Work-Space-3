import os,json;from PIL import Image
D='/home/claude/claude-code-work-space-3/think-twice/';P='/home/claude/render/png/';sz={}
skip={'fridge','fridgeOpen','fridgeOpen2','pillowF','bear','bearB','toilet','oak','anvil','ball','tree_default','campfire','bookcaseClosed','fence_planks','donut','burger','fries','pizza','lantern','c_suv','eggCooked'}
for f in sorted(os.listdir(P)):
    n=f[:-4]
    if n in skip: continue
    im=Image.open(P+f);b=im.point(lambda v:v).getchannel('A').point(lambda a:255 if a>8 else 0).getbbox();im=im.crop(b)
    m=360 if n in('fridgeC','fridgeL','sun','snowman','door','doorframe','loungeSofa','cake','elephant') else 280
    if max(im.size)>m: im.thumbnail((m,m),1)
    im.save(D+'img/'+n+'.webp',quality=88,method=6);sz[n]=round(im.height/im.width,4)
open(D+'sizes.js','w').write('const SZ='+json.dumps(sz,separators=(',',':'))+';')
ic=Image.open('/home/claude/render/icon1.png').crop((40,24,1024-40,1024-56))
for s,n in((512,'icon-512'),(192,'icon-192'),(180,'apple-touch-icon'),(64,'favicon')): ic.resize((s,s),1).save(D+'img/'+n+'.png')
Image.open('/home/claude/render/icon1.png').resize((512,512),1).save(D+'img/icon-mask.png')
Image.open('/home/claude/render/hero.png').crop((190,90,834,930)).save(D+'img/hero.webp',quality=92)
og=Image.new('RGB',(1200,630),(242,173,34));h=Image.open('/home/claude/render/hero.png').crop((190,90,834,930));h.thumbnail((600,600),1);og.paste(h,(690,15));og.save('/home/claude/render/og.png')
print(len(sz),sum(os.path.getsize(D+'img/'+f) for f in os.listdir(D+'img')))
