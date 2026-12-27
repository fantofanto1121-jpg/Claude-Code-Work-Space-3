
import asyncio,base64,json,re
from playwright.async_api import async_playwright
M=json.load(open('meta.json'))
JS="""async id=>{const d=await(await fetch('d/'+id+'.json')).json(),im=new Image;im.src='a/'+id+'.webp';await im.decode();const o=new Image;o.src='t/'+id+'.webp';await o.decode();
const L=document.createElement('canvas');L.width=d.w;L.height=d.h;const g=L.getContext('2d');g.lineWidth=2.4;g.lineJoin='round';g.fillStyle='#fff';g.fillRect(0,0,d.w,d.h);if(d.ink){const k=new Path2D(d.ink);g.fillStyle=g.strokeStyle=g.createPattern(im,'no-repeat');g.fill(k,'evenodd');g.stroke(k)}
for(const r of d.regs){const p=new Path2D(r[8]);g.fillStyle=g.strokeStyle='#'+d.pal[r[0]];g.fill(p,'evenodd');g.stroke(p)}
const c=document.createElement('canvas');c.width=720;c.height=360;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,720,360);x.drawImage(o,0,0,360,360,0,0,360,360);const z=(360-(id[0]=='c'?24:0))/Math.max(d.w,d.h);x.imageSmoothingQuality='high';x.drawImage(L,360+(360-d.w*z)/2,(360-d.h*z)/2,d.w*z,d.h*z);return c.toDataURL('image/webp',.8)}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=await b.new_page(); await g.goto('http://localhost:8123/SOURCES.txt')
    for k in M:
      try: u=await g.evaluate(JS,k[0])
      except Exception as e: print(k[0],str(e)[:90]); continue
      open(f'site/t/{k[0]}.webp','wb').write(base64.b64decode(u.split(',')[1]))
    await b.close()
asyncio.run(m())
