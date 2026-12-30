// アイコンと一覧の絵を作る。 NODE_PATH=... node tools/art.mjs
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire(process.env.NODE_PATH+'/')('playwright');
const root=new URL('..',import.meta.url).pathname,u=f=>'data:'+(f.endsWith('woff2')?'font/woff2':'image/webp')+';base64,'+fs.readFileSync(root+f).toString('base64');
const css=`@font-face{font-family:klee;src:url(${u('word-atlas/font/klee.woff2')})}@font-face{font-family:fr;src:url(${u('word-atlas/font/fraunces.woff2')})}@font-face{font-family:seed;font-weight:800;src:url(${u('word-atlas/font/seed-b.woff2')})}*{margin:0;padding:0;box-sizing:border-box}body{overflow:hidden}`;
// 盤: ななめに「ことば」
const L=['こ','き','み','そ','と','り','は','な','ば'];
const tile=(s,pad)=>`<div style="position:relative;width:${s}px;height:${s}px;background:#f6f0e2;border-radius:${s*.11}px;padding:${pad}px;box-shadow:0 ${s*.05}px ${s*.1}px rgba(8,12,24,.45)">
<div style="position:relative;width:100%;height:100%;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr)">
<svg viewBox="0 0 3 3" style="position:absolute;inset:0;overflow:visible"><line x1=".5" y1=".5" x2="2.5" y2="2.5" stroke="#a9503c" stroke-width=".82" stroke-linecap="round"/></svg>
${L.map((c,i)=>`<span style="position:relative;display:grid;place-items:center;font:600 ${s*.19}px klee;color:${i%4===0?'#fff8ee':'#2b2f3a'}">${c}</span>`).join('')}</div></div>`;
const bg=`background:url(${u('word-atlas/img/p5.webp')}) center/cover`;
const icon=`<div style="width:512px;height:512px;${bg};position:relative"><div style="position:absolute;inset:0;background:rgba(34,44,69,.68)"></div><div style="position:absolute;left:66px;top:66px;transform:rotate(-5deg)">${tile(380,30)}</div></div>`;
const post=(p,x,y,r,w)=>`<div style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${r}deg);background:#fffdf7;padding:9px 9px 30px;box-shadow:0 14px 28px rgba(8,12,24,.4)"><img src="${u(`word-atlas/img/p${p}.webp`)}" style="display:block;width:${w}px;height:${w*.75}px"></div>`;
const banner=`<div style="width:960px;height:540px;${bg};position:relative;overflow:hidden"><div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(34,44,69,.92) 30%,rgba(34,44,69,.45))"></div>
${post(31,640,40,7,250)}${post(32,690,300,-5,240)}<div style="position:absolute;left:400px;top:110px;transform:rotate(-6deg)">${tile(320,24)}</div>
<div style="position:absolute;left:52px;top:150px;color:#f6f0e2"><div style="font:700 76px/1 fr;letter-spacing:3px">WORD<br>ATLAS</div><div style="margin-top:22px;font:800 24px seed;letter-spacing:7px;color:#e4cd97">ことばの地図帳</div></div></div>`;
const b=await chromium.launch();const pg=await b.newPage();
async function shot(html,w,h,out,scale=1){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:scale});await p.setContent(`<style>${css}</style>${html}`);await p.evaluate(()=>Promise.all([...document.fonts].map(f=>f.load())));await p.waitForTimeout(150);await p.screenshot({path:root+out});await p.close()}
await shot(icon,512,512,'word-atlas/icon-512.png');await shot(icon,512,512,'word-atlas/icon-192.png',192/512);await shot(icon,512,512,'word-atlas/apple-touch-icon.png',180/512);
await shot(banner,960,540,'art/wordatlas-c.png');await b.close();
