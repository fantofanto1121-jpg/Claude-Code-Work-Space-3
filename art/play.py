import sys,time
from playwright.sync_api import sync_playwright
W,H,tag=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
MOCK="""sessionStorage.mg_s=1;(()=>{const U={uid:'u1',email:'a@example.com',username:'テスト',icon:'pug',settings:{quality:'light',nuts:90,coat:0},st:{best:300,plays:5,dist:200}};const P={u1:U,u2:{uid:'u2',username:'さくら',icon:'neko'},u3:{uid:'u3',username:'ken',icon:'tora'}},B={u1:300,u2:1430,u3:95};window.__calls=[];
window.__net={init(cb){setTimeout(()=>cb(window.__out?null:U),50)},watchFriends(cb){cb([{id:'a',status:'accepted',mine:true,uid:'u2'}]);return()=>{}},ping(){},saveSettings(s){__calls.push(['set',s.nuts,s.coat])},profile:async u=>P[u],stat:async u=>({best:B[u],plays:1,dist:B[u]/3|0}),save:async(s,k)=>{__calls.push(['save',s,k])},ranking:async k=>({list:[P.u2,P.u1,P.u3].map(p=>({...p,best:B[p.uid],dist:B[p.uid]/3|0})),mine:{best:300,dist:100},rank:2}),rivals:async()=>[{...P.u3,dist:40}],nextChange:()=>null,msg:e=>String(e?.jp||e),avatar:async()=>''}})();"""
if 'out' in tag:MOCK='window.__out=1;'+MOCK
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']);g=b.new_page(viewport={'width':W,'height':H});g.on('console',lambda m:print('C',m.text[:300]) if m.type=='error' and '404' not in m.text else 0);g.on('response',lambda r:print(r.status,r.url) if r.status>=400 else 0);g.on('pageerror',lambda e:print('E',e));g.add_init_script(MOCK);g.goto('http://localhost:8124/index.html')
  def s(n):g.screenshot(path=f'/home/claude/momo/r/{tag}_{n}.jpg',type='jpeg',quality=85)
  g.wait_for_function('window.__G',timeout=60000);time.sleep(4);s('first')
  if 'out' in tag:g.click('#gs');time.sleep(1);s('home');g.click('[data-go=ranking]');time.sleep(.4);s('rk');sys.exit()
  for v in sys.argv[4].split(',') if len(sys.argv)>4 and sys.argv[4] else []:g.click(f'.nav [data-go={v}]');time.sleep(.6);s(v);g.click('.back');time.sleep(.3)
  if len(sys.argv)>5:
    g.click('#st');g.wait_for_function("__mg.view&&__mg.view.live",timeout=60000);g.evaluate("localStorage.setItem(\"mg_tuto\",1)");time.sleep(.5);s('start')
    g.evaluate("""()=>{const v=__mg.view;window.__b=setInterval(()=>{const s=__G.s;if(!s||s.dead)return;if(!__G.run||s.p.vy<1&&s.target()&&!s.hold&&!s.a)v.down();else if(s.a&&(s.good()&&s.p.x-s.a.x>.8||s.p.x-s.a.x>5))v.up();else if(s.hold&&!s.a)v.up()},8)}""")
    for i in range(int(sys.argv[5])):time.sleep(5);s(f'p{i}')
    print(g.evaluate('[__G.s.p.x,__G.s.dead,__G.tm,__G.s.combo]'));g.evaluate('clearInterval(__b);__mg.view.up();__G.s.a=null;__G.s.p.y=2;__G.s.p.vy=-9');g.wait_for_selector('.res',timeout=60000);time.sleep(.6);s('end');print(g.evaluate('JSON.stringify(__calls)'));g.click('[data-v=again]');time.sleep(2);s('again');print(g.evaluate('[__G.s.p.x,__G.run,__G.pause]'))
