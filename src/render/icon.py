import sys,json,base64,io;from sheet import *
serve();o=json.loads(open(sys.argv[1]).read())
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.text) if m.type=='error' else 0)
    g.goto('http://127.0.0.1:8123/page.html');g.wait_for_function('window.ready');g.evaluate('()=>{'+open('icon.js').read()+'}')
    u=g.evaluate('o=>icon(o)',o);print(g.evaluate('window.info'));Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((1024,1024),1).save(sys.argv[2]);b.close()
