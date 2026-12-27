
import asyncio,base64,json,re
from playwright.async_api import async_playwright
import sys
M=json.load(open('meta2.json')) if len(sys.argv)>1 else json.load(open('meta.json'))
JS="""async id=>{const d=await(await fetch('d/'+id+'.json')).json(),u=0;
const L=document.createElement('canvas');L.width=d.w;L.height=d.h;const g=L.getContext('2d');g.lineWidth=4.4;g.lineJoin='round';g.fillStyle='#fff';g.fillRect(0,0,d.w,d.h);const T=['#f7f8f9','#eff2f4','#e6ebee','#dce3e7','#d1dae0'],B=document.createElement('canvas');B.width=d.w;B.height=d.h;const h=B.getContext('2d');h.fillStyle='#fff';h.fillRect(0,0,d.w,d.h);
for(const [x,lw] of [[g,4.4],[h,6]]){x.lineJoin='round';x.lineWidth=lw;for(const r of d.regs){const p=new Path2D(r[8]);if(x==g){x.fillStyle=x.strokeStyle='#'+d.pal[r[0]];x.fill(p,'evenodd');x.stroke(p)}else{x.strokeStyle='#2b3038';x.fillStyle='#fff';x.stroke(p);x.fill(p,'evenodd')}}x.lineWidth=1.6;for(const [c,q] of d.ink){const p=new Path2D(q);x.fillStyle=x.strokeStyle='#'+c;x.fill(p,'evenodd');x.stroke(p)}}
const c=document.createElement('canvas');c.width=720;c.height=360;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,720,360);const z=(360-(id[0]=='c'?24:0))/Math.max(d.w,d.h);x.imageSmoothingQuality='high';x.drawImage(L,360+(360-d.w*z)/2,(360-d.h*z)/2,d.w*z,d.h*z);x.drawImage(B,(360-d.w*z)/2,(360-d.h*z)/2,d.w*z,d.h*z);return c.toDataURL('image/webp',.8)}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=await b.new_page(); await g.goto('http://localhost:8123/SOURCES.txt')
    for k in M:
      try: u=await g.evaluate(JS,k[0])
      except Exception as e: print(k[0],str(e)[:90]); continue
      open(f'site/t/{k[0]}.webp','wb').write(base64.b64decode(u.split(',')[1]))
    await b.close()
asyncio.run(m())
