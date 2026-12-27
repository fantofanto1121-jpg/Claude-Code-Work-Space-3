import json,asyncio,base64
from playwright.async_api import async_playwright
def art(k): return 'data:image/webp;base64,'+base64.b64encode(open(f'site/a/{k}.webp','rb').read()).decode()
def D(k): return json.load(open(f'site/d/{k}.json'))
def half(k,box,bg,split,lw,nums=(),inkcol='#14213a',mult=False):
    d=D(k);x,y,s=box
    L=''.join(f'<path d="{r[8]}"/>' for r in d['regs'])
    ink=f'<path d="{d["ink"]}" fill="{inkcol}" fill-rule="evenodd"/>' if d['ink'] else ''
    t=''.join(f'<text x="{a}" y="{b}" font-size="{z}" text-anchor="middle" dominant-baseline="central" font-family="Bowlby One" fill="{inkcol}">{n}</text>' for n,a,b,z in nums)
    fills=''.join(f'<path d="{r[8]}"/>' for r in d['regs'])
    return f'''<svg viewBox="{x} {y} {s} {s}"><defs><clipPath id="s{k}"><path d="{split}"/></clipPath><pattern id="p{k}" patternUnits="userSpaceOnUse" width="{d['w']}" height="{d['h']}"><image href="{art(k)}" width="{d['w']}" height="{d['h']}"/></pattern></defs>
<rect x="{x}" y="{y}" width="{s}" height="{s}" fill="{bg}"/><g fill="#fff" fill-rule="evenodd" stroke="{inkcol}" stroke-width="{lw}" stroke-linejoin="round">{L}</g>{ink}
<g clip-path="url(#s{k})"><g fill="url(#p{k})" stroke="url(#p{k})" stroke-width="3" fill-rule="evenodd">{fills}</g>{ink}</g>{t}</svg>'''
d=D('c217');W,H=d['w'],d['h']; print(W,H,D('a2')['w'],D('a2')['h'])
A=half('c217',(-90,-90+(H-W)/2,W+180),'#1f8a80',f'M{W/2} -200H{W+200}V{H+200}H{W/2}z',7)
B=half('a2',(150,60,900),'#fff','M130 980L1070 40H130z',5)
# 色が広がる瞬間
C='''<svg viewBox="0 0 512 512"><defs><clipPath id="m"><path d="M150 -20L392 -20L352 214L444 372L236 452L92 300Z"/></clipPath><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a5c"/><stop offset="1" stop-color="#e2402f"/></linearGradient></defs>
<rect width="512" height="512" fill="#fff"/><path d="M-20 -20H150L92 300L-20 340Z" fill="#ffc93f"/><path d="M392 -20H540V350L444 372L352 214Z" fill="#2c6fd1"/><path d="M-20 340L92 300L236 452L214 540H-20Z" fill="#16a08c"/><path d="M236 452L444 372L540 350V540H214Z" fill="#fff"/>
<g clip-path="url(#m)"><circle cx="262" cy="262" r="150" fill="url(#g)"/><circle cx="262" cy="262" r="176" fill="none" stroke="#f0563f" stroke-opacity=".35" stroke-width="16"/></g>
<g fill="none" stroke="#14213a" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"><path d="M150 -20L92 300L236 452L444 372L352 214L392 -20M92 300L-20 340M236 452L214 540M444 372L540 350"/></g></svg>'''
d=D('a85'); w,h=d['w'],d['h']
E_=half('a85',(w-772,12,760),'#fff',f'M{w-792} 792L{w+8} -8V792z',6)
S=[('A','トラ',A),('B','北斎の波',B),('C','色が広がる瞬間',C),('D','星月夜',E_)]
html='<meta charset=utf-8><style>@font-face{font-family:"Bowlby One";src:url(site/bowlby.woff2)}body{margin:0;background:#e9edf0;font:700 30px "Noto Sans CJK JP",sans-serif;color:#14213a;padding:44px;width:1112px;display:grid;grid-template-columns:1fr 1fr;gap:44px}svg{display:block;width:100%;height:100%}.b{width:380px;height:380px;border-radius:86px;overflow:hidden;box-shadow:0 14px 30px #0003}.s{width:96px;height:96px;border-radius:22px;overflow:hidden;box-shadow:0 4px 10px #0003}.r{display:flex;gap:26px;align-items:flex-end}</style>'+''.join(f'<div><div class=r><div class=b>{s}</div><div class=s>{s}</div></div><p style="margin:16px 6px 0">{a} {n}</p></div>' for a,n,s in S)
open('icons.html','w').write(html); json.dump({a:s for a,n,s in S},open('icons.json','w'))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=await b.new_page(viewport={'width':1200,'height':1060}); await g.goto('file:///home/claude/work/icons.html'); await g.wait_for_timeout(1000); await g.screenshot(path='icon-options.png',full_page=True); await b.close()
async def n():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=await b.new_page(viewport={'width':512,'height':512}); await g.set_content('<style>*{margin:0}svg{display:block;width:512px;height:512px}</style>'+E_); await g.wait_for_timeout(800); await g.screenshot(path='icon.png'); await b.close()
asyncio.run(n())
