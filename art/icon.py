from playwright.sync_api import sync_playwright
import time,subprocess
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
  g=b.new_page(viewport={'width':1024,'height':1024},device_scale_factor=2);g.add_init_script('window.SHELL=34');g.goto('http://localhost:8124/test.html');g.wait_for_function('window.ready');g.evaluate('go()');time.sleep(1.5)
  for c in('000','fff'):g.evaluate(f"cut('#{c}',10.7,-.4,-.02)");g.screenshot(path=f'/home/claude/momo/r/k{c}.png')
import numpy as np
from PIL import Image as I
from PIL import ImageFilter as IF
A=np.array(I.open('/home/claude/momo/r/k000.png').convert('RGB')).astype(float);B=np.array(I.open('/home/claude/momo/r/kfff.png').convert('RGB')).astype(float);al=np.clip(1-(B-A).mean(-1,keepdims=True)/255,0,1);rgb=np.where(al>.02,A/np.maximum(al,.02),0)
ch=I.fromarray(np.concatenate([np.clip(rgb,0,255),al*255],-1).astype('u1'))
def moon(W,H,cx,cy,R):
  y,x=np.mgrid[0:H,0:W].astype(float);t=(y/H)[...,None];c=np.array([13,52,66])*(1-t)+np.array([38,104,104])*t;d=np.hypot(x-cx,y-cy)[...,None];c+=np.array([120,130,95])*np.exp(-np.maximum(d-R,0)/(R*.38))*.55;m=np.clip((R-d)+.5,0,1);n=np.array(I.fromarray((np.random.default_rng(4).random((14,14))*255).astype('u1')).resize((W,H),3)).astype(float)[...,None]/255;c=c*(1-m)+(np.array([255,238,190])-np.array([26,30,38])*np.clip(n*1.6-.75,0,1))*m;return I.fromarray(np.clip(c,0,255).astype('u1')).convert('RGBA')
def comp(bg,ch,p):
  sh=I.new('RGBA',bg.size);k=I.new('RGBA',ch.size,(10,30,40,0));k.putalpha(ch.getchannel('A').point(lambda v:int(v*.38)));sh.paste(k,(p[0]+ch.width//60,p[1]+ch.width//32),k);sh=sh.filter(IF.GaussianBlur(ch.width/55));bg.alpha_composite(sh);l=I.new('RGBA',bg.size);l.paste(ch,p);bg.alpha_composite(l);return bg.convert('RGB')
comp(moon(2048,2048,1120,900,760),ch,(0,30)).save('/home/claude/momo/r/icon.png');comp(moon(2400,1260,1680,600,480),ch.resize((1500,1500),3),(930,-130)).save('/home/claude/momo/r/og.png')
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
im=Image.open('/home/claude/momo/r/icon.png').convert('RGB');O='/home/claude/momo/site/img/';im.resize((1024,1024),3).save('/home/claude/momo/r/icon-1024.png')
for a,z in(('icon-512',512),('icon-192',192),('apple-touch-icon',180),('favicon',64)):im.resize((z,z),3).save(O+a+'.png')
f=TTFont('/home/claude/momo/site/font/logo.woff2');f.flavor=None;f.save('/tmp/m.ttf');o=Image.open('/home/claude/momo/r/og.png').convert('RGB').resize((1200,630),3);d=ImageDraw.Draw(o);F=ImageFont.truetype('/tmp/m.ttf',112)
for t,x,y,c in(('ももんが',50,60,'#fff'),('スイング',110,190,'#ffcf40')):d.text((x,y+4),t,font=F,fill='#2b2118',stroke_width=5,stroke_fill='#2b2118');d.text((x,y),t,font=F,fill=c)
o.save(O+'og.jpg',quality=88);s=Image.new('RGB',(1200,512));s.paste(im.resize((512,512),3),(0,0));s.paste(im.resize((96,96),3),(530,20));s.paste(o.resize((650,341),3),(530,140));s.save('/home/claude/momo/r/I.jpg')
import json;json.dump({"name":"ももんがスイング","short_name":"ももんが","start_url":"./","display":"standalone","orientation":"any","background_color":"#2f3d2a","theme_color":"#2f3d2a","lang":"ja","icons":[{"src":"img/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"img/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open('/home/claude/momo/site/manifest.webmanifest','w'),ensure_ascii=False)
