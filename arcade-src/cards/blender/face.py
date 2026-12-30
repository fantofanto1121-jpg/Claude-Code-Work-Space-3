# 札の表と裏をSVGで組み、1枚の絵に並べる
import math,asyncio,base64,glob,subprocess
from playwright.async_api import async_playwright
N='/home/claude/dl/npm/node_modules/@fontsource/';ft=lambda n,f:f"@font-face{{font-family:{n};src:url(data:font/woff2;base64,{base64.b64encode(open(N+f,'rb').read()).decode()})}}"
CSS=ft('P','playfair-display/files/playfair-display-latin-900-normal.woff2')
W,H=240,336
SP={0:'M50 4C62 26 94 42 94 66C94 82 82 90 70 90C62 90 56 86 53 80C54 88 58 94 64 98L36 98C42 94 46 88 47 80C44 86 38 90 30 90C18 90 6 82 6 66C6 42 38 26 50 4Z',1:'M50 94C44 80 6 58 6 32C6 16 18 6 30 6C40 6 47 12 50 22C53 12 60 6 70 6C82 6 94 16 94 32C94 58 56 80 50 94Z',2:'M50 2C60 22 74 38 90 50C74 62 60 78 50 98C40 78 26 62 10 50C26 38 40 22 50 2Z',3:'M50 4C62 4 71 13 71 25C71 33 67 39 62 43C66 40 71 39 75 39C87 39 96 48 96 60C96 72 87 81 75 81C65 81 57 76 53 67C53 80 57 92 65 98L35 98C43 92 47 80 47 67C43 76 35 81 25 81C13 81 4 72 4 60C4 48 13 39 25 39C29 39 34 40 38 43C33 39 29 33 29 25C29 13 38 4 50 4Z'}
C2=['#1d232b','#b3202c','#b3202c','#1d232b'];C4=['#1d232b','#b3202c','#1f5fa8','#1f7a48'];G='#b98a3c';IV='#fbf6e9'
pip=lambda s,x,y,z,c,r=0:f'<path d="{SP[s]}" fill="{c}" transform="translate({x-z/2} {y-z/2}) rotate({r} {z/2} {z/2}) scale({z/100})"/>'
R=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
def rays(cx,cy,r0,r1,n,c,a0=0,w=.5):
    o=''
    for i in range(n):
        a=(a0+i*360/n)*math.pi/180;b=a+w*2*math.pi/n;o+=f'<path d="M{cx+math.cos(a)*r0} {cy+math.sin(a)*r0}L{cx+math.cos(a)*r1} {cy+math.sin(a)*r1}L{cx+math.cos(b)*r1} {cy+math.sin(b)*r1}L{cx+math.cos(b)*r0} {cy+math.sin(b)*r0}Z" fill="{c}"/>'
    return o
def emblem(k,c):
    # 100x100 の紋章
    if k==10: # 車掌の帽子
        return f'<path d="M14 44C10 26 28 16 50 16C72 16 90 26 86 44C80 50 66 52 50 52C34 52 20 50 14 44Z" fill="{c}"/><path d="M20 47C30 53 70 53 80 47L79 62C68 68 32 68 21 62Z" fill="{G}"/><path d="M20 62C32 69 68 69 80 62C86 70 78 82 50 84C22 82 14 70 20 62Z" fill="{c}"/><path d="M26 70C36 75 64 75 74 70" stroke="{IV}" stroke-width="2" fill="none" opacity=".55"/><path d="M50 28L54 37L64 38L56.500 44L59 53L50 48L41 53L43.500 44L36 38L46 37Z" fill="{G}" stroke="{IV}" stroke-width="1.500"/><path d="M18 34C28 24 40 21 50 21" stroke="{IV}" stroke-width="1.800" fill="none" opacity=".45"/>'
    if k==11: # 羽根の扇
        o=''
        for i in range(9):a=-76+i*19;o+=f'<g transform="rotate({a} 50 84)"><path d="M50 84C42 60 42 30 50 12C58 30 58 60 50 84Z" fill="{c if i%2==0 else G}"/><path d="M50 78L50 24" stroke="{IV}" stroke-width="1.300" opacity=".7"/><circle cx="50" cy="24" r="3.200" fill="{IV}" opacity=".85"/></g>'
        return o+f'<circle cx="50" cy="84" r="8" fill="{G}"/><circle cx="50" cy="84" r="4" fill="{IV}"/>'
    return f'<path d="M10 34L28 54L36 22L50 48L64 22L72 54L90 34L82 76L18 76Z" fill="{G}"/><path d="M18 78L82 78L82 88L18 88Z" fill="{c}"/><path d="M22 72L78 72" stroke="{c}" stroke-width="3"/><circle cx="10" cy="32" r="5" fill="{c}"/><circle cx="90" cy="32" r="5" fill="{c}"/><circle cx="36" cy="19" r="5" fill="{c}"/><circle cx="64" cy="19" r="5" fill="{c}"/><path d="M50 52L57 61L50 70L43 61Z" fill="{c}"/><circle cx="32" cy="63" r="3" fill="{IV}"/><circle cx="68" cy="63" r="3" fill="{IV}"/><path d="M26 83L74 83" stroke="{IV}" stroke-width="1.600" stroke-dasharray="3 4"/>'
def frame():return f'<rect x="1.500" y="1.500" width="{W-3}" height="{H-3}" rx="17" fill="{IV}" stroke="#cfc4a8" stroke-width="2"/>'
def court(s,k,c,x,y,w,h):
    cx,cy=x+w/2,y+h/2;o=f'<clipPath id="c{s}{k}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8"/></clipPath><g clip-path="url(#c{s}{k})"><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f3e7c9"/>{rays(cx,cy,0,260,28,"#e9d6a6")}</g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="none" stroke="{G}" stroke-width="3"/><rect x="{x+6}" y="{y+6}" width="{w-12}" height="{h-12}" rx="4" fill="none" stroke="{c}" stroke-width="1.600"/>'
    z=min(w,h)*(.88 if w>150 else .92);o+=f'<circle cx="{cx}" cy="{cy}" r="{z*.56}" fill="{IV}" stroke="{G}" stroke-width="2.500"/><circle cx="{cx}" cy="{cy}" r="{z*.50}" fill="none" stroke="{c}" stroke-width="1.200"/><g transform="translate({cx-z*.40} {cy-z*.42}) scale({z*.80/100})">{emblem(k,c)}</g>'
    return o
PIP={1:[],2:[(1,0),(1,4)],3:[(1,0),(1,2),(1,4)],4:[(0,0),(2,0),(0,4),(2,4)],5:[(0,0),(2,0),(1,2),(0,4),(2,4)],6:[(0,0),(2,0),(0,2),(2,2),(0,4),(2,4)],7:[(0,0),(2,0),(1,1),(0,2),(2,2),(0,4),(2,4)],8:[(0,0),(2,0),(1,1),(0,2),(2,2),(1,3),(0,4),(2,4)],9:[(0,0),(2,0),(0,1.333),(2,1.333),(1,2),(0,2.667),(2,2.667),(0,4),(2,4)],10:[(0,0),(2,0),(1,.667),(0,1.333),(2,1.333),(0,2.667),(2,2.667),(1,3.333),(0,4),(2,4)]}
def big(s,k,c):
    r=R[k];tx=f'<text x="{16 if k!=9 else 8}" y="91" font-family="P" font-size="{100 if k!=9 else 90}" letter-spacing="{-9 if k==9 else 0}" fill="{c}">{r}</text>'
    o=frame()+tx+pip(s,W-54,57,78,c)
    return o+(court(s,k,c,24,118,W-48,H-142) if k>9 else (pip(s,W/2,220,150,c)+(f'<circle cx="{W/2}" cy="220" r="96" fill="none" stroke="{G}" stroke-width="2.500"/>'+rays(W/2,220,98,108,36,G) if k==0 else '')))
def std(s,k,c):
    r=R[k];ix=f'<text x="26" y="48" text-anchor="middle" font-family="P" font-size="{44 if k!=9 else 38}" letter-spacing="{-4 if k==9 else 0}" fill="{c}">{r}</text>{pip(s,26,72,30,c)}';o=frame()+ix+f'<g transform="rotate(180 {W/2} {H/2})">{ix}</g>'
    if k>9:return o+court(s,k,c,52,30,W-104,H-60)
    if k==0:return o+f'<circle cx="{W/2}" cy="{H/2}" r="74" fill="none" stroke="{G}" stroke-width="2.500"/>'+rays(W/2,H/2,78,90,36,G)+pip(s,W/2,H/2,104,c)
    for a,b in PIP[k+1]:y=62+b*(H-124)/4;o+=pip(s,76+a*44,y,48,c,180 if y>H/2+2 else 0)
    return o
def back(i):
    A=[('#0f4a3a','#d8b25a'),('#6a1420','#e0bb6a'),('#173a7a','#d9dfe8'),('#17171a','#d8a840'),('#efe4c8','#9a6a2a'),('#5a2f1c','#e09a5a'),('#0f1a3c','#f0dc9a'),('#0b4a5a','#62c2a8')];b,g=A[i];M=14;o=f'<rect x="1.500" y="1.500" width="{W-3}" height="{H-3}" rx="17" fill="{IV}" stroke="#cfc4a8" stroke-width="2"/><clipPath id="b{i}"><rect x="{M}" y="{M}" width="{W-2*M}" height="{H-2*M}" rx="8"/></clipPath><g clip-path="url(#b{i})"><rect width="{W}" height="{H}" fill="{b}"/>'
    if i in(0,7):
        z=36 if i==0 else 42
        for r in range(int(H/(z/2))+3):
            for q in range(-1,8):
                x=q*z+(z/2 if r%2 else 0);y=r*z/2
                if i==0:o+=f'<circle cx="{x}" cy="{y}" r="{z/2}" fill="{b}"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="{z/2*t}" fill="none" stroke="{g}" stroke-width="{w}"/>' for t,w in((.96,2.2),(.66,1.4),(.36,1.4)))
                else:o+=f'<circle cx="{x}" cy="{y}" r="{z/2}" fill="{b}"/><circle cx="{x}" cy="{y}" r="{z/2*.95}" fill="none" stroke="{g}" stroke-width="1.800"/><circle cx="{x}" cy="{y+5}" r="11" fill="{g}"/><circle cx="{x}" cy="{y+6}" r="7.500" fill="#d9a83a"/><circle cx="{x}" cy="{y+7}" r="4.500" fill="#12244a"/>'
    elif i==1:o+=rays(W/2,H/2,0,300,40,g,0,.28)+f'<circle cx="{W/2}" cy="{H/2}" r="58" fill="{b}" stroke="{g}" stroke-width="4"/><circle cx="{W/2}" cy="{H/2}" r="48" fill="none" stroke="{g}" stroke-width="1.500"/><g transform="translate({W/2-32} {H/2-34}) scale(.64)">{emblem(12,g).replace(IV,b)}</g>'
    elif i==2:
        for x in range(-1,9):
            for y in range(-1,13):cx,cy=x*30+(15 if y%2 else 0),y*30;o+=f'<path d="M{cx} {cy-30}L{cx+15} {cy}L{cx} {cy+30}L{cx-15} {cy}Z" fill="none" stroke="{g}" stroke-width="1.800"/><path d="M{cx} {cy-14}L{cx+7} {cy}L{cx} {cy+14}L{cx-7} {cy}Z" fill="{g}"/>'
    elif i==3:
        for y in range(-2,24):o+=f'<path d="M-10 {y*18+60}L{W/2} {y*18}L{W+10} {y*18+60}" fill="none" stroke="{g}" stroke-width="{6 if y%3==0 else 1.6}"/>'
        o+=f'<path d="M{W/2} {M}L{W/2} {H-M}" stroke="{g}" stroke-width="2"/>'
    elif i==4:
        for x in range(0,7):
            for y in range(0,10):cx,cy=x*40,y*40-10;o+=f'<g transform="translate({cx} {cy})"><path d="M0 -20L20 0L0 20L-20 0Z" fill="{["#c98a3c","#7a2a22","#1f4a4a"][(x+y)%3]}"/><path d="M0 -10L10 0L0 10L-10 0Z" fill="{b}"/><circle r="3" fill="{g}"/></g>'
    elif i==5:
        for x,y,r,n in((60,80,46,12),(168,118,58,16),(92,214,60,16),(196,254,42,12),(28,300,40,12),(150,20,34,10)):o+=rays(x,y,r*.8,r,n,g,x,.5)+f'<circle cx="{x}" cy="{y}" r="{r*.82}" fill="{g}"/><circle cx="{x}" cy="{y}" r="{r*.64}" fill="{b}"/><circle cx="{x}" cy="{y}" r="{r*.22}" fill="{g}"/>'+''.join(f'<path d="M{x} {y}L{x+math.cos(a)*r*.7} {y+math.sin(a)*r*.7}" stroke="{g}" stroke-width="5"/>' for a in[k*math.tau/6 for k in range(6)])
    else:
        import random;q=random.Random(4);P=[(q.uniform(20,W-20),q.uniform(20,H-20)) for _ in range(46)]
        o+=f'<circle cx="{W/2}" cy="{H/2-10}" r="56" fill="{g}"/><circle cx="{W/2+22}" cy="{H/2-22}" r="50" fill="{b}"/>'+rays(W/2,H/2-10,70,82,48,g,0,.2)
        for a in range(0,18,3):o+=f'<path d="M{P[a][0]} {P[a][1]}L{P[a+1][0]} {P[a+1][1]}L{P[a+2][0]} {P[a+2][1]}" stroke="{g}" stroke-width=".9" fill="none" opacity=".5"/>'
        o+=''.join(f'<path d="M{x} {y-r}L{x+r*.28} {y-r*.28}L{x+r} {y}L{x+r*.28} {y+r*.28}L{x} {y+r}L{x-r*.28} {y+r*.28}L{x-r} {y}L{x-r*.28} {y-r*.28}Z" fill="{g}"/>' for j,(x,y) in enumerate(P) for r in[(7 if j%5==0 else 3.4)])
    return o+f'</g><rect x="{M}" y="{M}" width="{W-2*M}" height="{H-2*M}" rx="8" fill="none" stroke="{b}" stroke-width="3"/>'+(f'<rect x="{M+6}" y="{M+6}" width="{W-2*M-12}" height="{H-2*M-12}" rx="4" fill="none" stroke="{g}" stroke-width="2"/>')
def sheet(cells,cols):
    n=len(cells);rows=math.ceil(n/cols);return cols*W,rows*H,f'<svg xmlns="http://www.w3.org/2000/svg" width="{cols*W}" height="{rows*H}">'+''.join(f'<svg x="{i%cols*W}" y="{i//cols*H}" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{c}</svg>' for i,c in enumerate(cells))+'</svg>'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();J=[('big2',[big(s,k,C2[s]) for s in range(4) for k in range(13)],13),('std2',[std(s,k,C2[s]) for s in range(4) for k in range(13)],13),('big4',[big(s,k,C4[s]) for s in range(4) for k in range(13)],13),('std4',[std(s,k,C4[s]) for s in range(4) for k in range(13)],13),('back',[back(i) for i in range(8)],8)]
        for n,c,q in J:
            w,h,s=sheet(c,q);pg=await b.new_page(viewport={'width':w,'height':h});await pg.set_content(f'<style>{CSS}*{{margin:0}}body{{background:transparent}}svg{{display:block}}text{{font-variant-numeric:lining-nums;font-feature-settings:"lnum" 1}}</style>{s}<span style="font-family:P">A</span>');await pg.evaluate("document.fonts.ready");await pg.wait_for_timeout(300);await pg.screenshot(path=f'/home/claude/cards/art/{n}.png',omit_background=True,clip=dict(x=0,y=0,width=w,height=h));await pg.close()
        await b.close()
asyncio.run(main())
from PIL import Image
for n in('big2','std2','big4','std4','back'):
    i=Image.open(f'/home/claude/cards/art/{n}.png');i.resize((int(i.width*200/240),int(i.height*200/240)),1).save(f'/home/claude/cards/pub/t/{n}.webp',quality=86,method=6)
o=Image.new('RGB',(1500,1500),(20,60,45))
for j,n in enumerate(('big2','std2','back')):i=Image.open(f'/home/claude/cards/art/{n}.png');k=1500/(13*240);i=i.resize((int(i.width*k),int(i.height*k)),1);o.paste(i,(0,j*660),i)
o.save('/home/claude/shots/f.png')
