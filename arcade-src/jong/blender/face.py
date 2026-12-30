# 牌の絵をSVGで描き、1枚に並べる
import math,asyncio,base64,glob,re
from playwright.async_api import async_playwright
from PIL import Image,ImageFilter
import numpy as np
tau=math.tau;W,H=200,272;R_,G_,B_,K_='#b5241c','#1f7a4a','#1d4f8f','#1c2126'
FD='/home/claude/dl/npm/node_modules/@fontsource/yuji-syuku/files/'
css=open('/home/claude/dl/npm/node_modules/@fontsource/yuji-syuku/index.css').read();css=re.sub(r"url\(\./files/([^)]+\.woff2)\)[^;]*;",lambda m:"url(data:font/woff2;base64,"+base64.b64encode(open(FD+m[1],'rb').read()).decode()+");",css)
t=lambda s,x,y,z,c,w=2.2:f'<text x="{x}" y="{y}" font-family="Yuji Syuku" font-size="{z}" text-anchor="middle" dominant-baseline="central" fill="{c}" stroke="{c}" stroke-width="{w}">{s}</text>'
def ring(x,y,r,c,c2=R_):
    o=f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/><circle cx="{x}" cy="{y}" r="{r*.80}" fill="#fbf7ec"/><circle cx="{x}" cy="{y}" r="{r*.66}" fill="{c}"/><circle cx="{x}" cy="{y}" r="{r*.40}" fill="#fbf7ec"/><circle cx="{x}" cy="{y}" r="{r*.27}" fill="{c2}"/>'
    if r>24:o+=''.join(f'<circle cx="{x+math.cos(a)*r*.73}" cy="{y+math.sin(a)*r*.73}" r="{r*.055}" fill="{c2}"/>' for a in[k*tau/8 for k in range(8)])
    return o
def pin(n):
    if n==1:
        o=f'<circle cx="100" cy="136" r="78" fill="{B_}"/><circle cx="100" cy="136" r="68" fill="#fbf7ec"/>'+''.join(f'<ellipse cx="100" cy="86" rx="13" ry="24" fill="{G_}" transform="rotate({k*30} 100 136)"/>' for k in range(12))+f'<circle cx="100" cy="136" r="36" fill="{R_}"/><circle cx="100" cy="136" r="27" fill="#fbf7ec"/>'+''.join(f'<ellipse cx="100" cy="121" rx="6" ry="12" fill="{R_}" transform="rotate({k*60} 100 136)"/>' for k in range(6))+f'<circle cx="100" cy="136" r="6" fill="{B_}"/>';return o
    P={2:[(100,74,B_),(100,198,G_)],3:[(48,62,B_),(100,136,R_),(152,210,G_)],4:[(56,78,B_),(144,78,G_),(56,194,G_),(144,194,B_)],5:[(48,62,B_),(152,62,G_),(100,136,R_),(48,210,G_),(152,210,B_)],6:[(58,58,G_),(142,58,G_),(58,142,R_),(142,142,R_),(58,214,R_),(142,214,R_)],7:[(42,44,G_),(100,70,G_),(158,96,G_),(60,158,R_),(140,158,R_),(60,224,R_),(140,224,R_)],8:[(x,y,B_) for y in(42,105,167,230) for x in(60,140)],9:[(x,y,c) for y,c in((54,G_),(136,R_),(218,B_)) for x in(42,100,158)]}[n]
    r={2:46,3:36,4:39,5:34,6:32,7:27,8:29,9:27}[n];return ''.join(ring(x,y,r,c,R_ if c!=R_ else G_) for x,y,c in P)
def stick(x,y,c,h=74,w=19,rot=0):
    q=h/2;return f'<g transform="translate({x} {y}) rotate({rot})"><rect x="{-w/2}" y="{-q}" width="{w}" height="{h*.47}" rx="{w*.42}" fill="{c}"/><rect x="{-w/2}" y="{h*.03}" width="{w}" height="{h*.47}" rx="{w*.42}" fill="{c}"/><rect x="{-w*.62}" y="{-h*.055}" width="{w*1.24}" height="{h*.11}" rx="{h*.05}" fill="{c}"/><rect x="{-w*.12}" y="{-q+7}" width="{w*.22}" height="{h*.47-14}" rx="2" fill="#fff" opacity=".55"/><rect x="{-w*.12}" y="{h*.03+7}" width="{w*.22}" height="{h*.47-14}" rx="2" fill="#fff" opacity=".55"/></g>'
def sou(n):
    if n==1: # 孔雀
        o='<g transform="translate(12 34) scale(.86)">'
        for i in range(9):a=-74+i*18.5;c=[G_,B_,R_][i%3];o+=f'<g transform="rotate({a} 104 196)"><path d="M104 196C92 140 92 96 104 52C116 96 116 140 104 196Z" fill="{c}"/><ellipse cx="104" cy="66" rx="13" ry="17" fill="{c}"/><circle cx="104" cy="66" r="8" fill="#e8b23a"/><circle cx="104" cy="67" r="4.500" fill="{B_}"/></g>'
        return o+f'<path d="M66 226C70 186 92 182 98 158C102 142 94 134 98 122C104 108 124 112 124 126C124 146 138 164 134 192C130 218 104 232 84 230Z" fill="{G_}"/><path d="M98 124L78 130L97 134Z" fill="#e8b23a"/><circle cx="108" cy="124" r="4" fill="#fff"/><circle cx="107" cy="124" r="2" fill="#111"/><path d="M112 110L108 92M116 110L118 90M119 112L128 96" stroke="{R_}" stroke-width="4" stroke-linecap="round"/><path d="M92 196C104 206 120 202 130 186" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/><path d="M96 228L92 250M112 226L114 250" stroke="{R_}" stroke-width="6" stroke-linecap="round"/></g>'
    L={2:[(100,80,G_),(100,192,G_)],3:[(100,80,G_),(56,192,G_),(144,192,G_)],4:[(60,80,G_),(140,80,G_),(60,192,G_),(140,192,G_)],5:[(44,80,G_),(156,80,G_),(100,136,R_),(44,192,G_),(156,192,G_)],6:[(x,y,G_) for y in(80,192) for x in(44,100,156)],9:[(x,y,c) for y in(50,136,222) for x,c in((44,G_),(100,R_),(156,G_))],7:[(100,48,R_)]+[(x,y,G_) for y in(136,222) for x in(44,100,156)]}
    if n==8:return stick(40,80,G_,92)+stick(160,80,G_,92)+stick(80,84,G_,84,18,-32)+stick(120,84,G_,84,18,32)+stick(40,192,G_,92)+stick(160,192,G_,92)+stick(80,188,G_,84,18,32)+stick(120,188,G_,84,18,-32)
    h={2:100,3:100,4:100,5:92,6:100,7:78,9:78}[n];return ''.join(stick(x,y,c,h,24 if n<6 else 22) for x,y,c in L[n])
def petals(x,y,n,rx,ry,d,c,rot=0):return ''.join(f'<ellipse cx="{x}" cy="{y-d}" rx="{rx}" ry="{ry}" fill="{c}" transform="rotate({rot+k*360/n} {x} {y})"/>' for k in range(n))
def flower(i):
    if i==0:
        o=f'<path d="M34 250C60 200 84 180 98 128C106 98 132 74 168 52" stroke="#5a3a22" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M92 156C70 138 58 118 52 92" stroke="#5a3a22" stroke-width="6" fill="none" stroke-linecap="round"/>'
        for x,y,s in((116,112,1.15),(56,92,.85),(150,64,.8),(74,186,.9),(132,176,.0)):
            if s:o+=petals(x,y,5,15*s,17*s,18*s,'#d13a52')+f'<circle cx="{x}" cy="{y}" r="{8*s}" fill="#f6d25a"/>'
        return o+t('梅',160,226,54,K_,1)
    if i==1:return ''.join(f'<path d="M96 246C{96+a*.3} {190} {96+a*.8} {130} {96+a*1.5} {b}C{96+a*.9+9} {136} {96+a*.3+13} {196} 104 246Z" fill="{G_}"/>' for a,b in((-52,96),(-26,60),(6,48),(34,72),(56,118)))+petals(112,102,5,10,24,22,'#7a4aa8',20)+f'<circle cx="112" cy="102" r="7" fill="#f6d25a"/>'+petals(66,140,5,8,19,18,'#9a6ac4',0)+f'<circle cx="66" cy="140" r="5" fill="#f6d25a"/>'+t('蘭',160,226,54,K_,1)
    if i==2:return f'<path d="M96 250C92 214 96 180 98 150" stroke="{G_}" stroke-width="8" fill="none"/><path d="M96 214C70 214 50 200 40 180C66 180 88 190 96 214Z" fill="{G_}"/>'+petals(98,102,18,8,30,38,'#e0902a')+petals(98,102,14,7,22,24,'#f2b83c',10)+petals(98,102,9,5,13,11,'#fbd968',0)+'<circle cx="98" cy="102" r="6" fill="#b5601c"/>'+t('菊',160,226,54,K_,1)
    if i==3:return ''.join(stick(x,y,G_,86,w) for x,y,w in((60,70,20),(60,160,20),(108,96,15),(108,186,15)))+''.join(f'<path d="M{x} {y}C{x+a*.4} {y-16} {x+a*.8} {y-10} {x+a} {y+b}C{x+a*.7} {y+8} {x+a*.3} {y+8} {x} {y}Z" fill="#2f9a5a"/>' for x,y,a,b in((60,116,58,-18),(60,116,-46,16),(108,60,60,10),(108,142,64,-14),(108,142,54,26),(60,44,56,-14)))+t('竹',160,226,54,K_,1)
def season(i):
    c=['#d8628a','#1f7a9a','#c8501c','#4a6aa8'][i];ch='春夏秋冬'[i]
    if i==0:a=''.join(petals(x,y,5,14*s,20*s,20*s,'#f0a0b8',r)+f'<circle cx="{x}" cy="{y}" r="{7*s}" fill="#c83a62"/>' for x,y,s,r in((66,78,1.2,0),(136,66,.8,30),(130,128,.95,12)))
    elif i==1:a=''.join(f'<path d="M100 132C{100+d*.5} {70-abs(d)*.0} {100+d} {60+abs(d)*.45} {100+d*1.1} {100+abs(d)*.18}C{100+d*.9} 124 {100+d*.4} 136 100 136Z" fill="{q}"/>' for d,q in((-62,'#f3a6bc'),(62,'#f3a6bc'),(-34,'#ec7f9f'),(34,'#ec7f9f'),(1,'#f7c3d0')))+'<path d="M100 134C80 100 86 66 100 44C114 66 120 100 100 134Z" fill="#f2b0c4"/><path d="M22 150C60 128 140 128 178 150C140 172 60 172 22 150Z" fill="#1f7a4a"/><path d="M40 150H160" stroke="#fff" stroke-width="3" opacity=".5"/>'
    elif i==2:
        lf=lambda x,y,s,r,q:f'<g transform="translate({x} {y}) rotate({r}) scale({s})"><path d="M0 -46L9 -22L30 -34L24 -10L46 -4L26 10L32 28L10 22L4 42H-4L-10 22L-32 28L-26 10L-46 -4L-24 -10L-30 -34L-9 -22Z" fill="{q}"/><path d="M0 34V-28M0 10L26 -4M0 10L-26 -4" stroke="#fff" stroke-width="2" opacity=".5"/></g>'
        a=lf(74,86,1.15,-14,'#d2451e')+lf(142,72,.72,24,'#e8902a')+lf(136,138,.9,8,'#b5301c')
    else:a=''.join(f'<g transform="translate({x} {y}) scale({s})">'+''.join(f'<g transform="rotate({k*60})"><path d="M0 0V-44M0 -20L-12 -32M0 -20L12 -32M0 -33L-8 -41M0 -33L8 -41" stroke="{c}" stroke-width="6" stroke-linecap="round"/></g>' for k in range(6))+'</g>' for x,y,s in((78,88,1.15),(146,70,.55),(144,132,.75)))
    return a+t(ch,100,218,74,c,1.6)
F=[t('一二三四五六七八九'[i],100,82,104,K_)+t('萬',100,192,104,R_) for i in range(9)]+[pin(i+1) for i in range(9)]+[sou(i+1) for i in range(9)]+[t(c,100,138,168,K_,3) for c in '東南西北']+[t('中',100,138,176,R_,3.5),t('發',100,138,164,G_,3),f'<rect x="26" y="30" width="148" height="212" rx="10" fill="none" stroke="{B_}" stroke-width="9"/><rect x="42" y="46" width="116" height="180" rx="5" fill="none" stroke="{B_}" stroke-width="4"/>']+[flower(i) for i in range(4)]+[season(i) for i in range(4)]
C,RW=7,6
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{C*W}" height="{RW*H}">'+''.join(f'<svg x="{i%C*W}" y="{i//C*H}" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{f}</svg>' for i,f in enumerate(F))+'</svg>'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':C*W,'height':RW*H});await pg.set_content(f'<style>{css}*{{margin:0}}body{{background:transparent}}svg{{display:block}}</style>{svg}');await pg.evaluate("Promise.all([...'一二三四五六七八九萬東南西北中發梅蘭菊竹春夏秋冬'].map(c=>document.fonts.load('40px \"Yuji Syuku\"',c)))");await pg.wait_for_timeout(500);await pg.screenshot(path='art/face.png',omit_background=True);await b.close()
asyncio.run(main())
i=Image.open('art/face.png').convert('RGBA');a=np.asarray(i).astype(float);al=a[...,3]/255
# 彫りの深さを絵の縁から作る
h=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.2))).astype(float)/255;dx=np.roll(h,-1,1)-np.roll(h,1,1);dy=np.roll(h,-1,0)-np.roll(h,1,0);n=np.stack([dx*2.6,-dy*2.6,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1)[...,None]
iv=np.array([250,245,232.]);rgb=iv*(1-al[...,None])+a[...,:3]*al[...,None];sh=1-.22*np.clip(np.roll(h,2,0)-h,0,1)[...,None]*al[...,None];out=Image.fromarray(np.clip(rgb*sh,0,255).astype('uint8'));out.save('pub/t/face.webp',quality=90,method=6);Image.fromarray(((n*.5+.5)*255).astype('uint8')).save('pub/t/facen.webp',quality=88);out.resize((1050,1224),1).save('/home/claude/shots/f.png')
