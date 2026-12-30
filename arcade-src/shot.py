# ラン用のアイコンと横長の絵を、実際の3D画面から撮る
import asyncio,threading,functools,http.server
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(Q,directory='/home/claude/arc/out'));threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        for n,(w,h) in {'s':(512,512),'w':(960,540)}.items():
            pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2)
            await pg.goto('http://127.0.0.1:8766/run/');await pg.wait_for_selector('[data-a=go]',timeout=60000)
            # 画面いっぱいにして、走っている瞬間を撮る
            await pg.add_style_tag(content=f'#app{{width:{w}px!important;height:{h}px!important;box-shadow:none!important}}#hud,#ui{{display:none!important}}#cv{{width:{w}px!important;height:{h}px!important}}')
            await pg.click('[data-a=go]',force=True) if False else await pg.evaluate("__G.start()")
            await pg.wait_for_timeout(2500)
            await pg.evaluate(f"(()=>{{const G=__G;G.resize&&0;}})()")
            await pg.set_viewport_size({'width':w,'height':h});await pg.evaluate("dispatchEvent(new Event('resize'))")
            await pg.evaluate("window.__art=1")
            await pg.wait_for_timeout(600);await pg.screenshot(path=f'/home/claude/arc/art/run-shot-{n}.png');await pg.close()
        await b.close()
asyncio.run(main())
