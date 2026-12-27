from PIL import Image,ImageDraw,ImageFont
import os,json
R='/home/claude/game/r/';O='/home/claude/game/site/img/'
im=Image.open(R+'hero_icon.png').convert('RGB');im.resize((1024,1024),3).save(R+'icon-1024.png')
for a,z in(('icon-512',512),('icon-192',192),('apple-touch-icon',180),('favicon',64)):im.resize((z,z),3).save(O+a+'.png')
for m in('tall','wide'):
  i=Image.open(R+f'hero_{m}.png').convert('RGB');w,h=i.size
  # 文字が読めるように上下を少し沈める
  g=Image.new('L',(1,h));[g.putpixel((0,y),int((.30*max(0,1-y/(h*.3))+.42*max(0,(y/h-.5)/.5))*255)) for y in range(h)]
  i=Image.composite(Image.new('RGB',i.size,'#2a1710'),i,g.resize(i.size))
  if m=='wide':
    g=Image.new('L',(w,1));[g.putpixel((x,0),int(.38*max(0,1-x/(w*.6))*255)) for x in range(w)];i=Image.composite(Image.new('RGB',i.size,'#2a1710'),i,g.resize(i.size))
  i.save(O+f'hero-{m}.webp',quality=86)
og=Image.open(O+'hero-wide.webp').convert('RGB').resize((1200,675),3).crop((0,22,1200,652));L='/tmp/dela.ttf'
from fontTools.ttLib import TTFont
f=TTFont('/home/claude/game/site/font/logo.woff2');f.flavor=None;f.save(L);d=ImageDraw.Draw(og);F=ImageFont.truetype(L,150);x=70
for c in 'ぎりぎ':d.text((x,210),c,font=F,fill='#fff');x+=145
d.rectangle((70,385,x+4,400),fill='#f5b50a');t=Image.new('RGBA',(260,260));ImageDraw.Draw(t).text((40,40),'り',font=F,fill='#fff');og.paste(t.rotate(-17,resample=3,center=(40,216)),(x-24,176),t.rotate(-17,resample=3,center=(40,216)));og.save(O+'og.jpg',quality=88)
json.dump({"name":"ぎりぎり","short_name":"ぎりぎり","start_url":"./","display":"standalone","orientation":"any","background_color":"#1b1a18","theme_color":"#1b1a18","lang":"ja","icons":[{"src":"img/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"img/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open('/home/claude/game/site/manifest.webmanifest','w'),ensure_ascii=False)
