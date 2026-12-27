import sys,json,base64,io,http.server,threading,functools
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def translate_path(s,p):
        import urllib.parse; p=urllib.parse.unquote(p.split('?')[0]); return '/home/claude'+p if p.startswith('/src3d') or p.startswith('/ref') else '/home/claude/render'+p
def serve():
    h=http.server.ThreadingHTTPServer(('127.0.0.1',8123),H);threading.Thread(target=h.serve_forever,daemon=True).start()
def shots(items,extra=None):
    serve();out=[]
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e))
        g.goto('http://127.0.0.1:8123/page.html');g.wait_for_function('window.ready')
        if extra:g.evaluate(extra)
        for o in items:
            try:u=g.evaluate('o=>shoot(o)',o);out.append((o,Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')))
            except Exception as e:print('FAIL',o.get('name'),str(e)[:150])
        b.close()
    return out
def contact(res,f,n=12,c=120,bg='#d9a441'):
    s=Image.new('RGB',(n*c,-(-len(res)//n)*(c+12)),bg);d=ImageDraw.Draw(s)
    for i,(o,im) in enumerate(res):
        t=im.resize((c,c));x,y=i%n*c,i//n*(c+12);s.paste(t,(x,y),t);d.text((x+2,y+c),o['name'][:19],fill='#000')
    s.save(f)
