from PIL import Image
import time,re
src=open('/home/claude/momo/art/play.py').read();MOCK=re.search(r'MOCK="""(.*?)"""',src,re.S).group(1)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']);g=b.new_page(viewport=dict(width=900,height=1200));g.add_init_script(MOCK);g.goto('http://localhost:8124/index.html');g.wait_for_function('window.__G',timeout=60000);time.sleep(3)
  g.evaluate("()=>{const G=__G;for(const o of[G.m.o,G.rope,G.aim,G.nM,G.cM,G.owl.o])Object.defineProperty(o,'visible',{get:()=>false,set(){}})}");g.add_style_tag(content='body *:not(#stage):not(#stage *){visibility:hidden!important}#stage,#stage *{visibility:visible!important}*::after,*::before{display:none!important}');time.sleep(1.5);g.screenshot(path='/home/claude/momo/r/po.png')
Image.open('/home/claude/momo/r/po.png').convert('RGB').save('/home/claude/momo/site/img/poster.webp',quality=72,method=6)
