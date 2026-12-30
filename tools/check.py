# 画面の確認: python3 tools/check.py  (組み立て済みの toride/ をスマホの大きさで操作して撮る)
import threading,http.server,functools,os
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(Q,directory=root+'/toride'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':390,'height':693},device_scale_factor=2,has_touch=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.on('pageerror',lambda e:print('pageerr',e))
    pg.goto('http://localhost:8766/');pg.wait_for_selector('body[data-s=title]',timeout=20000);pg.wait_for_timeout(600);pg.screenshot(path='/tmp/s1.png')
    pg.click('#start');pg.wait_for_timeout(300)
    for t in ['knight','knight','bow','bow','axe']:
        if pg.is_enabled(f'#hire [data-t={t}]'):pg.click(f'#hire [data-t={t}]');pg.wait_for_timeout(120)
    pg.wait_for_timeout(2200);pg.screenshot(path='/tmp/s1.png')
    # 指で重ねて合体できるか
    r=pg.evaluate('''()=>{const {S,G}=window.__t;S.units.fill(null);S.units[0]={t:'bow',lv:2};S.units[1]={t:'bow',lv:2};const c=document.querySelector('#cv').getBoundingClientRect();return[0,1].map(i=>{const[x,y]=G.slotXY(i);return[c.left+x/720*c.width,c.top+y/1280*c.height]})}''')
    pg.mouse.move(*r[0]);pg.mouse.down();pg.mouse.move(*r[1],steps=8);pg.mouse.up();pg.wait_for_timeout(200)
    print('merge',pg.evaluate('()=>{const u=window.__t.S.units;return[u[0],u[1]?.lv]}'))
    pg.evaluate('''()=>{const {S,G}=window.__t;const T=['knight','knight','axe','knight','axe',null,'knight','axe',null,null,'bow','fire','ice','fire','bow'];T.forEach((t,i)=>S.units[i]=t?{t,lv:2+i%3}:null);S.wave=15;S.army=G.formation(S)}''');pg.wait_for_timeout(1500);pg.screenshot(path='/tmp/s2.png')
    pg.click('#fight');pg.wait_for_timeout(1700);pg.screenshot(path='/tmp/f1.png');pg.wait_for_timeout(600);pg.screenshot(path='/tmp/s3.png');pg.wait_for_timeout(500);pg.screenshot(path='/tmp/f2.png');print('tracks',pg.evaluate('performance.getEntriesByType("resource").filter(r=>r.name.endsWith(".mp3")).length'))
    pg.click('#rally');pg.wait_for_timeout(2200);pg.screenshot(path='/tmp/s4.png')
    pg.click('#fast');pg.click('#fast');pg.wait_for_function('window.__t.S.phase==="plan"',timeout=60000);pg.wait_for_timeout(700)
    print('after',pg.evaluate('()=>{const S=window.__t.S;return[S.wave,S.lives,S.gold,S.offer]}'))
    pg.screenshot(path='/tmp/s5.png')
    if pg.is_visible('.card >> nth=0'):pg.click('.card >> nth=0')
    pg.click('#pause');pg.click('#quit');pg.click('#cont');pg.wait_for_timeout(300);print('resume',pg.evaluate('window.__t.S.wave'))
    pg.evaluate('''()=>{const S=window.__t.S;S.lives=1;S.units.fill(null);S.units[0]={t:'bow',lv:1}}''');pg.click('#fight');pg.wait_for_selector('#result[open]',timeout=60000);pg.screenshot(path='/tmp/s6.png')
    pg.click('#home');pg.wait_for_timeout(500);pg.screenshot(path='/tmp/s7.png')
    pg.set_viewport_size({'width':900,'height':600});pg.wait_for_timeout(300);pg.screenshot(path='/tmp/s8.png')
    print('errors',errs)
    b.close()
srv.shutdown()
from PIL import Image
ims=[Image.open(f'/tmp/s{i}.png').convert('RGB').resize((390,693)) for i in range(1,8)]
c=Image.new('RGB',(1590,1396),'white')
for i,im in enumerate(ims):c.paste(im,((i%4)*400,(i//4)*703))
c.save('/tmp/shots.jpg',quality=85)
