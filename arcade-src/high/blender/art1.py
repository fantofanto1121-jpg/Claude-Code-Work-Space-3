# アール・デコの札、卓、顔、題字をSVGで
import math,asyncio,base64,sys
from playwright.async_api import async_playwright
from PIL import Image
sys.argv=['x'];src=open('/home/claude/cards/b/face.py').read().split('async def main')[0].split('def back(')[0];exec(src)
N='/home/claude/dl/npm/node_modules/@fontsource/';CSS=ft('P','limelight/files/limelight-latin-400-normal.woff2')
O='/home/claude/high/';IV='#fbf5e6';G='#b8892e';NV='#10303c'
CC=['#142a36','#c02a3a','#c02a3a','#142a36']
def fan(cx,cy,r,n,c,a0=-90,sp=180,w=1.6):return ''.join(f'<path d="M{cx} {cy}L{cx+math.cos(math.radians(a0-sp/2+i*sp/(n-1)))*r} {cy+math.sin(math.radians(a0-sp/2+i*sp/(n-1)))*r}" stroke="{c}" stroke-width="{w}"/>' for i in range(n))
# 絵札: 縁どりの中に、上下でむかい合う人物
def head(k,c):
    sk='#efd2b0';h='#142a36'
    if k==10:return f'<path d="M22 100C22 78 36 72 50 72C64 72 78 78 78 100Z" fill="{c}"/><path d="M44 66L56 66L56 78L50 86L44 78Z" fill="{sk}"/><path d="M34 40C34 62 42 71 50 71C58 71 66 62 66 40Z" fill="{sk}"/><path d="M30 34L70 34L70 42L30 42Z" fill="{h}"/><path d="M34 12L66 12L64 34L36 34Z" fill="{h}"/><path d="M35 27L65 27L64.500 34L35.500 34Z" fill="{G}"/><circle cx="58" cy="50" r="5.500" fill="none" stroke="{G}" stroke-width="2"/><circle cx="42" cy="50" r="1.900" fill="{h}"/><circle cx="58" cy="50" r="1.900" fill="{h}"/><path d="M40 60C44 57 48 58 50 60C52 58 56 57 60 60C57 63 53 63 50 61C47 63 43 63 40 60Z" fill="{h}"/><path d="M50 78L44 88L50 100L56 88Z" fill="{G}"/>'
    if k==11:return f'<path d="M20 100C22 80 36 76 50 76C64 76 78 80 80 100Z" fill="{c}"/><path d="M26 44C24 20 38 12 50 12C62 12 76 20 74 44C74 58 72 64 66 66L34 66C28 64 26 58 26 44Z" fill="{h}"/><path d="M44 62L56 62L57 80L50 86L43 80Z" fill="{sk}"/><path d="M34 40C34 62 42 71 50 71C58 71 66 62 66 40C60 34 52 32 40 34Z" fill="{sk}"/><path d="M25 32C40 24 60 24 75 32L75 38C60 30 40 30 25 38Z" fill="{G}"/><path d="M68 30C80 20 82 6 74 0C66 8 64 20 68 30Z" fill="{c}" stroke="{G}" stroke-width="1.500"/><path d="M39 49L46 49M54 49L61 49" stroke="{h}" stroke-width="2.200"/><path d="M46 61C48 59.500 52 59.500 54 61C52 64.500 48 64.500 46 61Z" fill="#c02a3a"/><circle cx="31" cy="64" r="3" fill="{G}"/><circle cx="69" cy="64" r="3" fill="{G}"/><path d="M34 82C42 92 58 92 66 82" fill="none" stroke="{IV}" stroke-width="3.500" stroke-dasharray=".1 5" stroke-linecap="round"/>'
    return f'<path d="M16 100C18 78 34 74 50 74C66 74 82 78 84 100Z" fill="{c}"/><path d="M28 78L50 100L72 78L64 74L36 74Z" fill="{IV}"/><path d="M32 40C32 74 42 86 50 88C58 86 68 74 68 40Z" fill="{h}"/><path d="M35 40C35 56 40 62 50 62C60 62 65 56 65 40Z" fill="{sk}"/><path d="M28 38L26 12L38 24L50 6L62 24L74 12L72 38Z" fill="{G}"/><path d="M28 32L72 32L72 39L28 39Z" fill="{c}"/><circle cx="50" cy="35.500" r="2.500" fill="{IV}"/><circle cx="42" cy="48" r="1.900" fill="{h}"/><circle cx="58" cy="48" r="1.900" fill="{h}"/><path d="M40 60C46 56 54 56 60 60L60 64L40 64Z" fill="{h}"/><path d="M46 64L54 64" stroke="{sk}" stroke-width="1.500"/>'
def court(s,k,c,x,y,w,h):
    cx,cy=x+w/2,y+h/2;d=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f0e2bd"/>'+fan(cx,cy,200,25,'#d8bd78',-90,360,2.2)
    H_=f'<g transform="translate({cx-w*.5} {cy-w*1.0+2}) scale({w/100})">{head(k,c)}</g>'
    return f'<clipPath id="u{s}{k}"><rect x="{x}" y="{y}" width="{w}" height="{h/2}"/></clipPath><clipPath id="v{s}{k}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6"/></clipPath><g clip-path="url(#v{s}{k})">{d}<g clip-path="url(#u{s}{k})">{H_}</g><g transform="rotate(180 {cx} {cy})"><g clip-path="url(#u{s}{k})">{H_}</g></g><rect x="{x}" y="{cy-4}" width="{w}" height="8" fill="{G}"/><rect x="{x}" y="{cy-1.5}" width="{w}" height="3" fill="{IV}"/></g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="none" stroke="{G}" stroke-width="3"/>'
def card(s,k):
    c=CC[s];r=R[k];fs=62 if k!=9 else 54
    ix=f'<text x="33" y="60" text-anchor="middle" font-family="P" font-size="{fs}" letter-spacing="{-5 if k==9 else 0}" fill="{c}">{r}</text>{pip(s,33,88,38,c)}'
    o=frame()+ix+f'<g transform="rotate(180 {W/2} {H/2})">{ix}</g>'
    if k>9:return o+court(s,k,c,62,26,W-124+4,H-52)
    if k==0:return o+fan(W/2,H/2,92,33,G,-90,360,2)+f'<circle cx="{W/2}" cy="{H/2}" r="66" fill="{IV}" stroke="{G}" stroke-width="3"/>'+pip(s,W/2,H/2,92,c)
    for a,b in PIP[k+1]:y=52+b*(H-104)/4;o+=pip(s,84+a*36,y,40,c,180 if y>H/2+2 else 0)
    return o
def joker():
    o=frame()+f'<clipPath id="jk"><rect x="16" y="16" width="{W-32}" height="{H-32}" rx="9"/></clipPath><g clip-path="url(#jk)"><rect width="{W}" height="{H}" fill="#12394a"/>{fan(W/2,H/2+10,260,37,"#1f5a6c",-90,360,5)}</g><rect x="16" y="16" width="{W-32}" height="{H-32}" rx="9" fill="none" stroke="{G}" stroke-width="3"/>'
    # 仮面
    o+=f'<g transform="translate(120 160)"><path d="M-78 -26C-50 -46 -22 -40 0 -22C22 -40 50 -46 78 -26C84 18 58 44 28 34C14 30 6 20 0 12C-6 20 -14 30 -28 34C-58 44 -84 18 -78 -26Z" fill="{G}" stroke="#f6dc9a" stroke-width="3"/><path d="M-56 -6C-44 -18 -26 -14 -18 2C-30 14 -50 12 -56 -6Z" fill="#0b2029"/><path d="M56 -6C44 -18 26 -14 18 2C30 14 50 12 56 -6Z" fill="#0b2029"/>'
    for i in range(7):a=-60+i*20;o+=f'<g transform="rotate({a} 0 -26) translate(0 -30)"><path d="M0 0C-13 -26 -11 -58 0 -80C11 -58 13 -26 0 0Z" fill="{["#c02a3a","#f0e2bd"][i%2]}" stroke="{G}" stroke-width="2"/></g>'
    return o+f'</g><text x="120" y="272" text-anchor="middle" font-family="P" font-size="40" fill="#f6dc9a">JOKER</text>'
def back():
    b,g='#0f3a48','#d8ae58';o=f'<rect x="1.500" y="1.500" width="{W-3}" height="{H-3}" rx="17" fill="{IV}" stroke="#cfc4a8" stroke-width="2"/><clipPath id="bk"><rect x="13" y="13" width="{W-26}" height="{H-26}" rx="9"/></clipPath><g clip-path="url(#bk)"><rect width="{W}" height="{H}" fill="{b}"/>'
    z=53.5
    for r in range(16):
        for q in range(-1,7):
            x=13+q*z+(z/2 if r%2 else 0);y=20+r*z*.44;o+=f'<circle cx="{x}" cy="{y}" r="{z/2}" fill="{b}"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="{z/2*t}" fill="none" stroke="{g}" stroke-width="{w}"/>' for t,w in((.95,2.4),(.72,1.2)))+fan(x,y,z/2*.62,7,g,-90,130,1.4)
    return o+f'</g><rect x="13" y="13" width="{W-26}" height="{H-26}" rx="9" fill="none" stroke="{g}" stroke-width="3"/>'
def table(w,h,c0,c1,g):
    cx,cy=w/2,h*.44;o=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}"><defs><radialGradient id="t" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="{c0}"/><stop offset="1" stop-color="{c1}"/></radialGradient></defs><rect width="{w}" height="{h}" fill="url(#t)"/><g fill="none">'
    m=min(w,h)
    o+=''.join(f'<path d="M{cx+math.cos(i*math.pi/36)*m*.30} {cy+math.sin(i*math.pi/36)*m*.30}L{cx+math.cos(i*math.pi/36)*m*1.3} {cy+math.sin(i*math.pi/36)*m*1.3}" stroke="{g}" stroke-width="{2.4 if i%3==0 else .9}" opacity="{.30 if i%3==0 else .20}"/>' for i in range(72))
    for r,a,sw in((.30,.75,3),(.315,.5,1.2),(.52,.28,1.4),(.535,.28,3)):o+=f'<circle cx="{cx}" cy="{cy}" r="{m*r}" stroke="{g}" stroke-width="{sw}" opacity="{a}"/>'
    o+='</g>'
    # 四すみの飾り
    for X,Y,sx,sy in((0,0,1,1),(w,0,-1,1),(0,h,1,-1),(w,h,-1,-1)):o+=f'<g transform="translate({X} {Y}) scale({sx} {sy})" stroke="{g}" fill="none" opacity=".62">'+''.join(f'<path d="M{18+q*13} {190-q*22}L{18+q*13} {18+q*13}L{190-q*22} {18+q*13}" stroke-width="{3 if q%2==0 else 1.2}"/>' for q in range(5))+f'<path d="M84 84L118 84M84 84L84 118M84 84L112 112" stroke-width="2"/></g>'
    return o+'</svg>'
def face(i):
    sk=['#efd2b0','#f2d6bc','#e2b98e','#efd2b0'][i];h=['#1c1a1c','#5a1f1a','#e8e2d4','#2a2026'][i];bg=['#7a2230','#c8892e','#2f5a48','#17445a'][i];o=f'<clipPath id="f"><circle cx="50" cy="50" r="46"/></clipPath><circle cx="50" cy="50" r="49" fill="{G}"/><circle cx="50" cy="50" r="46" fill="{bg}"/><g clip-path="url(#f)">{fan(50,58,80,19,"#ffffff22",-90,360,2.4)}'
    if i==0:o+=f'<path d="M14 100C16 80 32 76 50 76C68 76 84 80 86 100Z" fill="#141a22"/><path d="M40 74L50 100L60 74Z" fill="{IV}"/><path d="M42 78L58 86L58 78L42 86Z" fill="#c02a3a"/><path d="M32 40C32 64 40 78 50 78C60 78 68 64 68 40Z" fill="{sk}"/><path d="M26 34L74 34L74 41L26 41Z" fill="{h}"/><path d="M32 4L68 4L66 34L34 34Z" fill="{h}"/><path d="M33.500 26L66.500 26L66 34L34 34Z" fill="#c02a3a"/><circle cx="59" cy="51" r="7" fill="#ffffff33" stroke="{G}" stroke-width="2.200"/><path d="M66 54L70 78" stroke="{G}" stroke-width="1.200"/><circle cx="41" cy="51" r="2.300" fill="{h}"/><circle cx="59" cy="51" r="2.300" fill="{h}"/><path d="M32 64C38 58 46 60 50 64C54 60 62 58 68 64C62 70 54 69 50 66C46 69 38 70 32 64Z" fill="{h}"/>'
    if i==1:o+=f'<path d="M12 100C14 82 32 80 50 80C68 80 86 82 88 100Z" fill="#17706a"/><path d="M22 46C18 16 36 8 50 8C64 8 82 16 78 46C78 62 76 70 70 72L30 72C24 70 22 62 22 46Z" fill="{h}"/><path d="M43 66L57 66L59 84L50 92L41 84Z" fill="{sk}"/><path d="M32 40C32 64 40 76 50 76C60 76 68 64 68 40C60 34 50 33 38 36Z" fill="{sk}"/><path d="M21 32C38 22 62 22 79 32L79 39C62 29 38 29 21 39Z" fill="{G}"/><path d="M72 30C88 18 90 2 80 -6C70 4 66 18 72 30Z" fill="#e8f0ec" stroke="{G}" stroke-width="1.500"/><path d="M37 49C40 46 44 46 46 49M54 49C56 46 60 46 63 49" stroke="#2a1410" stroke-width="2.400" fill="none"/><path d="M45 64C48 61.500 52 61.500 55 64C52 69 48 69 45 64Z" fill="#c02a3a"/><circle cx="27" cy="70" r="4" fill="{IV}"/><circle cx="73" cy="70" r="4" fill="{IV}"/><path d="M34 88C42 98 58 98 66 88" fill="none" stroke="{IV}" stroke-width="5" stroke-dasharray=".1 7" stroke-linecap="round"/>'
    if i==2:o+=f'<path d="M10 100C12 80 30 78 50 78C70 78 88 80 90 100Z" fill="#3a2a22"/><path d="M38 78L50 100L62 78Z" fill="{IV}"/><path d="M46 84L54 84L52 100L48 100Z" fill="{G}"/><path d="M28 42C28 78 40 92 50 92C60 92 72 78 72 42Z" fill="{h}"/><path d="M30 38C30 18 40 12 50 12C60 12 70 18 70 38C70 58 62 66 50 66C38 66 30 58 30 38Z" fill="{sk}"/><path d="M29 44C24 30 28 22 33 20C31 28 31 36 32 44ZM71 44C76 30 72 22 67 20C69 28 69 36 68 44Z" fill="{h}"/><circle cx="40" cy="44" r="7.500" fill="#ffffff44" stroke="#1c1a1c" stroke-width="2.400"/><circle cx="60" cy="44" r="7.500" fill="#ffffff44" stroke="#1c1a1c" stroke-width="2.400"/><path d="M47.500 44L52.500 44" stroke="#1c1a1c" stroke-width="2.400"/><circle cx="40" cy="44" r="2" fill="#1c1a1c"/><circle cx="60" cy="44" r="2" fill="#1c1a1c"/><path d="M34 60C40 54 47 56 50 59C53 56 60 54 66 60C62 68 54 66 50 64C46 66 38 68 34 60Z" fill="{h}"/>'
    if i==3:o+=f'<path d="M12 100C14 82 32 78 50 78C68 78 86 82 88 100Z" fill="#2a2026"/><path d="M36 78L50 98L64 78L56 74L44 74Z" fill="{IV}"/><path d="M47 88L53 88L55 100L45 100Z" fill="#c02a3a"/><path d="M32 40C32 64 40 78 50 78C60 78 68 64 68 40Z" fill="{sk}"/><path d="M30 46C28 30 34 22 50 22C66 22 72 30 70 46C66 40 60 36 50 36C40 36 34 40 30 46Z" fill="{h}"/><path d="M16 36C30 28 70 28 84 36C70 42 30 42 16 36Z" fill="#b8892e"/><path d="M30 33C30 14 36 8 44 12C48 14 52 14 56 12C64 8 70 14 70 33C58 30 42 30 30 33Z" fill="#c89a3c"/><path d="M30 33C42 29 58 29 70 33L70 27C58 23 42 23 30 27Z" fill="#c02a3a"/><circle cx="42" cy="52" r="2.300" fill="{h}"/><circle cx="58" cy="52" r="2.300" fill="{h}"/><path d="M43 66C47 69 53 69 57 66" stroke="#8a3a2a" stroke-width="2.200" fill="none" stroke-linecap="round"/>'
    return o+f'</g><circle cx="50" cy="50" r="46" fill="none" stroke="#fff2c8" stroke-width="1.200"/>'
def title():
    w,h=1180,760;o=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8"/><stop offset=".45" stop-color="#ecc878"/><stop offset=".52" stop-color="#b8892e"/><stop offset="1" stop-color="#f2d490"/></linearGradient><filter id="d" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#021016" flood-opacity=".6"/></filter></defs><g filter="url(#d)">'
    o+=''.join(f'<path d="M590 420L{590+math.cos(math.radians(a))*r} {420+math.sin(math.radians(a))*r}" stroke="url(#g)" stroke-width="{7 if i%2==0 else 3}"/>' for i,a in enumerate(range(-168,-11,6)) for r in[(330 if i%2==0 else 290)+60*math.cos(math.radians(a+90))]).replace('M590 420','M590 420')
    o+=f'<path d="M60 210L1120 210L1160 440L1060 670L120 670L20 440Z" fill="#0c3240" stroke="url(#g)" stroke-width="10"/><path d="M80 230L1100 230L1136 440L1046 650L134 650L44 440Z" fill="none" stroke="#d8ae58" stroke-width="3"/><path d="M120 440L410 440M770 440L1060 440" stroke="url(#g)" stroke-width="5"/><path d="M590 412L618 440L590 468L562 440Z" fill="url(#g)"/><path d="M430 440L545 440M635 440L750 440" stroke="url(#g)" stroke-width="2.500"/>'
    return o+f'<text x="590" y="404" text-anchor="middle" font-family="P" font-size="196" letter-spacing="22" fill="url(#g)">HIGH</text><text x="590" y="628" text-anchor="middle" font-family="P" font-size="186" letter-spacing="10" fill="url(#g)">TABLE</text></g></svg>'
def sheet(cells,cols):
    rows=math.ceil(len(cells)/cols);return cols*W,rows*H,f'<svg xmlns="http://www.w3.org/2000/svg" width="{cols*W}" height="{rows*H}">'+''.join(f'<svg x="{i%cols*W}" y="{i//cols*H}" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{c}</svg>' for i,c in enumerate(cells))+'</svg>'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();od=[2]+list(range(3,13))+[0,1]
        J=[('cards',*sheet([card(s,k) for s in range(4) for k in od]+[joker(),back()],13)),('title',1180,760,title())]
        T_=[('#17566a','#07222c','#e0b860'),('#7a2432','#2c0a12','#e8c070'),('#26604a','#08241a','#e0c070'),('#3a3a44','#121218','#d8d0c0')]
        for i,t in enumerate(T_):J+=[(f'bgp{i}',900,1500,table(900,1500,*t)),(f'bgl{i}',1600,900,table(1600,900,*t))]
        for i in range(4):J.append((f'f{i}',240,240,f'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 100 100">{face(i)}</svg>'))
        for n,w,h,s in J:
            g=await b.new_page(viewport={'width':w,'height':h});await g.set_content(f'<style>{CSS}*{{margin:0}}body{{background:transparent}}svg{{display:block}}</style><span style="font-family:P;position:absolute;opacity:0">A</span>{s}');await g.evaluate("document.fonts.ready");await g.wait_for_timeout(250);await g.screenshot(path=f'{O}b/{n}.png',omit_background=True,clip=dict(x=0,y=0,width=w,height=h));await g.close()
        await b.close()
asyncio.run(main())
i=Image.open(O+'b/cards.png');i.resize((i.width*5//6,i.height*5//6),1).save(O+'pub/t/cards.webp',quality=88,method=6)
i=Image.open(O+'b/title.png').convert('RGBA');i=i.crop(i.getbbox());i.save('/home/claude/b/title/high.png');i.resize((900,900*i.height//i.width),1).save(O+'pub/title.webp',quality=93)
import numpy as np
for k in('p','l'):
    for n in range(4):
        a=np.asarray(Image.open(O+f'b/bg{k}{n}.png').convert('RGB'),float);r=np.random.default_rng(2);z=r.normal(0,1,a.shape[:2]);from PIL import ImageFilter as F
        q=np.asarray(Image.fromarray(((z-z.min())/(z.max()-z.min())*255).astype('uint8')).filter(F.GaussianBlur(1)),float);q=(q-q.mean())/q.std();a=a*(1+q[...,None]*.045);Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+f'pub/t/bg{k}{n}.webp',quality=80,method=6)
for n in range(4):Image.open(O+f'b/f{n}.png').save(O+f'pub/t/f{n}.webp',quality=92)
o=Image.new('RGB',(1950,1230),(20,60,75));c=Image.open(O+'b/cards.png').convert('RGBA');c=c.resize((1950,1950*c.height//c.width),1).crop((0,0,1950,1950*c.height//c.width));t=Image.new('RGBA',c.size,(20,60,75,255));t.alpha_composite(c)
o.paste(t.convert('RGB').crop((1300,0,1950,420)),(0,0));o.paste(t.convert('RGB').crop((0,t.height-215,400,t.height)),(660,0));o.paste(t.convert('RGB').crop((0,0,650,210)),(0,430))
i=Image.open(O+'b/title.png').convert('RGBA').resize((590,380));o.paste(i,(1100,0),i)
for n in range(4):i=Image.open(O+f'b/f{n}.png').convert('RGBA');o.paste(i,(660+n*250,400),i)
o.paste(Image.open(O+'pub/t/bgp0.webp').resize((330,550)),(0,660));o.paste(Image.open(O+'pub/t/bgl1.webp').resize((960,540)),(340,660));o.save('/home/claude/shots/c.png')
