import sys,os,time
from playwright.sync_api import sync_playwright
W,H=int(sys.argv[1]),int(sys.argv[2]);L=sys.argv[3:]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']);g=b.new_page(viewport={'width':W,'height':H});g.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','warning') and 'GPU stall' not in m.text else 0);g.on('pageerror',lambda e:print('E',e))
  if os.environ.get('INIT'):g.add_init_script(os.environ['INIT'])
  g.goto('http://localhost:8124/test.html');g.wait_for_function('window.ready');g.evaluate('go()');time.sleep(1)
  for i,a in enumerate(L):print(a,g.evaluate(a));g.screenshot(path=f'/home/claude/momo/r/T{i}.jpg',type='jpeg',quality=90)
from PIL import Image
c=max(1,int(1960//W));im=Image.new('RGB',(c*W,((len(L)+c-1)//c)*H))
for i in range(len(L)):im.paste(Image.open(f'/home/claude/momo/r/T{i}.jpg'),(i%c*W,i//c*H))
im.save('/home/claude/momo/r/T.jpg',quality=88)
