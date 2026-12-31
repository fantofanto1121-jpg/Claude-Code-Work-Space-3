from playwright.sync_api import sync_playwright
from PIL import Image
JS="""([w,h,k])=>{const n=document.createElement('canvas');n.width=w;n.height=h;const g=n.getContext('2d');g.lineJoin=g.lineCap='round';g.fillStyle='#d9482f';g.fillRect(0,0,w,h);
const cx=w*(k?.72:.6),cy=h*.6;g.fillStyle='#f0c558';g.beginPath();g.ellipse(cx,cy,h*.62,h*.5,0,0,7);g.fill();g.fillStyle=INK;for(let i=0;i<46;i++){const a=(i+rnd(i)*.7)/46*6.2832,r=h*(.52+rnd(i*7)*.16),t=.008+rnd(i*3)*.016;g.beginPath();g.moveTo(cx+Math.cos(a)*r*1.15,cy+Math.sin(a)*r);g.lineTo(cx+Math.cos(a-t)*2000,cy+Math.sin(a-t)*2000);g.lineTo(cx+Math.cos(a+t)*2000,cy+Math.sin(a+t)*2000);g.fill()}
const gy=h*.8;g.fillStyle='#c79a5e';g.fillRect(-9,gy,w+18,h);g.strokeStyle=INK;g.lineWidth=h*.016;g.strokeRect(-9,gy,w+18,h);
g.save();g.translate(w*(k?.93:.93),h*.87);const s=h/(k?205:196);g.scale(s,s);for(let i=0;i<9;i++)E(g,-120-i*12-(i%3)*9,-8-(i*37%30),13+i%4*4,12+i%3*3,'#fbf3dc',3);E(g,-75,2,92,10,'rgba(20,12,5,.4)');salDogeza(g,{suit:SUITS[0],t:.3,wind:1,mood:'yell',lift:.72});
g.restore();
if(k){g.save();g.translate(w*.3,h*.3);g.rotate(-.08);bigText(g,'スライディング',0,-h*.12,h*.1,'#f6d25c',0,.3);bigText(g,'土下座',0,h*.09,h*.27,'#c73a26',0,.26);g.restore()}return n.toDataURL()}"""
import base64
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':390,'height':844}); g.goto('file:///home/claude/dogeza-branch/sliding-dogeza/index.html'); g.wait_for_timeout(1000)
    for n,a in [('icon-512.png',[512,512,0]),('thumb.png',[1200,630,1])]: open('sliding-dogeza/'+n,'wb').write(base64.b64decode(g.evaluate(JS,a).split(',')[1]))
Image.open('sliding-dogeza/icon-512.png').convert('RGB').resize((64,64),Image.LANCZOS).save('icon64.png')
