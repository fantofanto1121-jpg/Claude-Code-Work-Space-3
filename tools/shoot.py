# python3 tools/shoot.py <KayKitを置いたフォルダ> <node_modules>  … 撮影して toride/img/ と art/ に書き出す
import sys,os,io,base64,json,subprocess,threading,http.server,functools
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));assets,NM=map(os.path.abspath,sys.argv[1:3]);only=sys.argv[3:]
os.makedirs('/tmp/studio',exist_ok=True)
subprocess.run([NM+'/.bin/esbuild',root+'/tools/studio.js','--bundle','--format=esm','--outfile=/tmp/studio/s.js','--log-level=warning'],check=True,env={**os.environ,'NODE_PATH':NM})
open('/tmp/studio/index.html','w').write('<script type=module src=s.js></script>')
class Hd(http.server.SimpleHTTPRequestHandler):
    def translate_path(self,p):
        p=p.split('?')[0]
        base,rel=(assets,p[3:]) if p.startswith('/a/') else ('/tmp/studio',p.lstrip('/') or 'index.html')
        return os.path.join(base,os.path.normpath('/'+rel).lstrip('/'))
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),Hd);threading.Thread(target=srv.serve_forever,daemon=True).start()
LAY=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{LAY}} from '{root}/src/logic.js';console.log(JSON.stringify(LAY))"]))
def data(u):return base64.b64decode(u.split(',',1)[1])
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page();pg.on('console',lambda m:print('page:',m.text));pg.on('pageerror',lambda e:print('err:',e))
    pg.goto('http://127.0.0.1:8765/');pg.wait_for_function('window.ready')
    def save(name,url):open(root+'/toride/img/'+name,'wb').write(data(url));print(name,os.path.getsize(root+'/toride/img/'+name))
    if not only or 'units' in only:
        for k in ['bow','fire','ice','axe','knight']:
            for t in range(4):save(f'u-{k}{"-"+str(t) if t else ""}.webp',pg.evaluate(f'unitSheet("{k}",{t})'))
        for k in ['minion','runner','tank','mage','boss']:save(f'e-{k}.webp',pg.evaluate(f'foeSheet("{k}")'))
        save('base.webp',pg.evaluate('pedestals()'))
    if not only or 'bg' in only:save('field.webp',pg.evaluate('p=>background(p)',LAY))
    if not only or 'art' in only:
        FONT=NM+'/@fontsource/dela-gothic-one/files/'
        from fontTools.ttLib import TTFont
        from fontTools import merge,subset
        def font(text,size):
            import glob,tempfile
            fs=[];need={ord(c) for c in text}
            for f in sorted(glob.glob(FONT+'dela-gothic-one-*-400-normal.woff2')):
                t=TTFont(f);have=need&set(t.getBestCmap())
                if not have:continue
                need-=have;o=subset.Options();s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);t.flavor=None;q=tempfile.mktemp('.ttf');t.save(q);fs.append(q)
            m=merge.Merger().merge(fs) if len(fs)>1 else TTFont(fs[0]);q=tempfile.mktemp('.ttf');m.save(q);return ImageFont.truetype(q,size)
        def title(im,text,size,cy,cx=None):
            d=ImageDraw.Draw(im);f=font(text,size);cx=cx or im.width//2
            sh=Image.new('RGBA',im.size);ImageDraw.Draw(sh).text((cx,cy+size*.09),text,font=f,anchor='mm',fill=(8,12,28,190),stroke_width=int(size*.13),stroke_fill=(8,12,28,190))
            im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(size*.03)))
            d=ImageDraw.Draw(im);d.text((cx,cy),text,font=f,anchor='mm',fill=(255,226,150),stroke_width=int(size*.11),stroke_fill=(70,38,18))
        def pic(w,h,kind):return Image.open(io.BytesIO(data(pg.evaluate(f'hero({w},{h},"{kind}")')))).convert('RGBA')
        def glow(im):
            g=Image.new('L',im.size,0);ImageDraw.Draw(g).ellipse([-im.width*.3,-im.height*.45,im.width*1.3,im.height*.8],fill=255)
            return g.filter(ImageFilter.GaussianBlur(im.width*.12))
        ic=pic(1024,1024,'icon');title(ic,'TITAN',165,745);title(ic,'STACK',165,900)
        for n,s in [('icon-512.png',512),('icon-192.png',192),('apple-touch-icon.png',180)]:ic.convert('RGB').resize((s,s),Image.LANCZOS).save(root+'/toride/img/'+n)
        ic.convert('RGB').resize((600,600),Image.LANCZOS).save(root+'/art/toride.webp',quality=88)
        w=pic(1920,1080,'wide');title(w,'TITAN STACK',170,900);w.convert('RGB').resize((960,540),Image.LANCZOS).save(root+'/art/toride-c.webp',quality=88)
        t=pic(1440,900,'wide');t.convert('RGB').resize((720,450),Image.LANCZOS).save(root+'/toride/img/title.webp',quality=86)
    b.close()
srv.shutdown()
