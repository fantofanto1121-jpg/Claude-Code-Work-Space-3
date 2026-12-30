// タップビート: 4レーンのリズムゲーム。曲はその場で演奏するので、音と譜面がずれない
import {boot,clamp,sprite,sfx,vibrate,text,audio,bus,store,settings,TAU} from '../core.js';
const SONGS=[
 {name:'さんぽみち',level:'やさしい',bpm:100,root:60,prog:[[0,4,7],[7,11,14],[9,12,16],[5,9,12]],mel:['0.2.4.2.','6.4.2...','4.2.4.5.','4...2...','0.2.4.6.','7.6.4...','5.4.2.4.','0.......'],dens:2},
 {name:'ゆうやけ通り',level:'ふつう',bpm:118,root:57,prog:[[0,3,7],[8,12,15],[3,7,10],[10,14,17]],mel:['0.242.4.','6.5.4.2.','4.464.2.','3.2.0...','7.6.7.9.','8.6.4.6.','4.2.0.24','2.0.....'],dens:1},
 {name:'ほしまつり',level:'むずかしい',bpm:138,root:62,prog:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],mel:['04204275','4.7.9754','02420424','5.4.2.0.','79767542','4.5.7.9.','b9754245','7.4.0...'],dens:1}];
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],LW=170,LX=20,COL=['#ff4a3a','#ffb02e','#35c98a','#4a8cff'],images={bg:'img/bg.webp'},LANE=(G,l,s)=>360+(LX+l*LW+LW/2-360)*s,LOOK=1.7;
for(let i=0;i<4;i++){images['n'+i]=`img/n${i}.webp`;for(const d of[0,1])images['p'+i+d]=`img/p${i}${d}.webp`}
let started,song,events,notes,t0,dur,ei,combo,maxc,counts,flash,judge,raw,total,held=[0,0,0,0],finished,noise;
const HY=G=>G.H-230,now=()=>audio().currentTime-t0;
const freq=m=>440*Math.pow(2,(m-69)/12);
function compose(s){const beat=60/s.bpm,e=[],n=[],scale=s.prog[0][1]===3?MIN:MAJ,BARS=34;let last=-1,lane=1;
  for(let bar=0;bar<BARS;bar++){const ch=s.prog[bar%4],T=bar*4*beat+beat*4,intro=bar<1,end=bar===BARS-1;
    for(let b=0;b<4;b++){const t=T+b*beat;if(end&&b)break;e.push([t,b%2?'snare':'kick']);for(let h=0;h<2;h++)e.push([t+h*beat/2,'hat']);e.push([t,'bass',s.root-24+ch[0]+(b===2?7:0),beat*.8])}
    e.push([T,'pad',ch.map(v=>s.root-12+v),end?beat*3:beat*3.8]);
    if(intro||end)continue;const m=s.mel[(bar-1)%8],hi=bar>=18&&bar<26?12:0;
    for(let i=0;i<8;i++){const ch2=m[i];if(ch2==='.')continue;const d=parseInt(ch2,36),note=s.root+scale[d%7]+12*Math.floor(d/7)+hi,t=T+i*beat/2;e.push([t,'lead',note,beat*.45]);
      if(s.dens===2&&i%2)continue;let l=last<0?1:d>last?Math.min(3,lane+1+(d-last>3?1:0)):d<last?Math.max(0,lane-1-(last-d>3?1:0)):(lane+(i%2?1:3))%4;if(l===lane&&d!==last)l=(l+2)%4;lane=l;last=d;n.push({t,l});
      if(s.dens===1&&i===0&&bar%4===2)n.push({t,l:(l+2)%4})}
    if(s.bpm>130&&bar>=10&&bar%2)n.push({t:T+3.5*beat,l:(lane+2)%4})}
  e.sort((a,b)=>a[0]-b[0]);n.sort((a,b)=>a.t-b.t);return{e,n,dur:(BARS*4+6)*beat}}
function play(ev){const ac=audio(),[tt,k,p,len]=ev,t=t0+tt,out=bus('bgm');const g=ac.createGain();g.connect(out);
  const osc=(type,f,v,L,a=.008)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;const q=ac.createGain();q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+a);q.gain.exponentialRampToValueAtTime(.001,t+L);o.connect(q).connect(g);o.start(t);o.stop(t+L+.02);return o};
  const nz=(v,L,hp)=>{const s=ac.createBufferSource();s.buffer=noise;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const q=ac.createGain();q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+L);s.connect(f).connect(q).connect(g);s.start(t);s.stop(t+L)};
  if(k==='kick')osc('sine',150,.9,.22,.002).frequency.exponentialRampToValueAtTime(45,t+.15);else if(k==='snare'){nz(.35,.16,1400);osc('triangle',190,.25,.1)}else if(k==='hat')nz(.1,.05,7000);
  else if(k==='bass')osc('triangle',freq(p),.5,len);else if(k==='pad')for(const m of p)osc('sine',freq(m),.09,len,.1);else{osc('square',freq(p),.1,len);osc('triangle',freq(p),.3,len*1.4)}}
function hit(G,l){if(finished)return;const t=now()-store.get('rhythm:off',0)/1000;flash[l]=.18;let best=null;for(const n of notes){if(n.done||n.l!==l)continue;const d=Math.abs(n.t-t);if(d<.16&&(!best||d<Math.abs(best.t-t)))best=n;if(n.t>t+.2)break}
  if(!best){sfx('tap',1.5,.2);return}const d=Math.abs(best.t-t),j=d<.055?0:d<.105?1:2;best.done=true;counts[j]++;combo++;maxc=Math.max(maxc,combo);judge={t:.4,s:['ぴったり','いいね','おしい'][j],c:['#ffd15a','#9fd0ff','#c9ced9'][j]};
  raw+=[1000,700,300][j]+Math.min(combo,50)*4;G.setScore(raw);if(j<2){const x=LX+l*LW+LW/2,y=HY(G);G.fx.spark(x,y-10,j?14:30,j?600:1000,COL[l]);G.fx.ring(x,y,j?90:130,COL[l],.3);if(!j)G.fx.glow(x,y-20,150,'255,220,150',.2)}vibrate(8)}
const songNo=()=>store.get('rhythm:song',0)%3;
export default boot({id:'rhythm',name:'TAP BEAT',lead:'ステージの中央で、音を叩け',images,how:'音が手前のドラムに重なったら、そのレーンをタップします。キーボードは D F J K',unit:'点',hintTop:52,music:()=>'',
homeExtra:()=>`<button data-a="song">曲: ${SONGS[songNo()].name}(${SONGS[songNo()].level})</button>`,action(G,a,home){if(a==='song'){store.set('rhythm:song',(songNo()+1)%3);home()}},
settingsExtra:()=>`<label>タイミング調整<input type="range" id="off" min="-200" max="200" step="10" value="${store.get('rhythm:off',0)}"></label>`,setting(G,id,v){if(id==='off')store.set('rhythm:off',v)},
init(){},
reset(G){song=SONGS[songNo()];const c=compose(song);events=c.e;notes=c.n;dur=c.dur;total=notes.length;ei=0;combo=maxc=raw=0;counts=[0,0,0,0];flash=[0,0,0,0];judge=null;finished=false;started=false;const ac=G.state!=='home'&&G.state!=='load'?audio():null;
  if(ac){if(!noise){noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}t0=ac.currentTime+.3}},
pause(G,on){const ac=audio();if(!ac)return;if(on){this._p=ac.currentTime;bus('bgm').gain.value=0}else if(this._p){t0+=ac.currentTime-this._p;this._p=0;bus('bgm').gain.value=settings.bgm/100*.7}},
abort(){bus('bgm')&&(bus('bgm').gain.value=settings.bgm/100*.7)},
down(G,q){const l=clamp(Math.floor((q.x-LX)/LW),0,3);hit(G,l)},
key(G,c,d){const l=['KeyD','KeyF','KeyJ','KeyK'].indexOf(c);if(d&&l>=0)hit(G,l)},
update(G,dt,playing){for(let i=0;i<4;i++)flash[i]-=dt;if(judge)judge.t-=dt;if(!playing||finished)return;
  // start()は reset の後で状態を変えるので、最初のフレームで開始時刻を決める
  if(!started){const ac=audio();if(!noise){noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}t0=ac.currentTime+.3;started=true}
  const t=now();while(ei<events.length&&events[ei][0]<t+.25){if(events[ei][0]>t-.05)play(events[ei]);ei++}
  for(const n of notes){if(n.done)continue;if(n.t-t+store.get('rhythm:off',0)/1000<-.16){n.done=true;n.miss=true;counts[3]++;combo=0;judge={t:.4,s:'ミス',c:'#ff8f7a'}}else if(n.t>t)break}
  G.sub(`${song.name}　${Math.min(100,Math.max(0,Math.round(t/dur*100)))}%`);
  if(t>dur){finished=true;const acc=(counts[0]+counts[1]*.7+counts[2]*.3)/total;G.over({title:acc>.95?'評価 S':acc>.85?'評価 A':acc>.7?'評価 B':'評価 C',stats:[['ぴったり',counts[0]],['最大連続',maxc],['ミス',counts[3]]]})}},
draw(G,c){const beat=60/(song?.bpm||100),t=G.state==='play'||G.state==='pause'||G.state==='over'?now():G.t,ph=((t%beat+beat)%beat)/beat,pulse=Math.max(0,1-ph*2.2),bn=Math.floor(t/beat),hy=HY(G),z=1+pulse*.012;
  c.save();c.translate(360,G.H*.4);c.scale(z,z);c.translate(-360,-G.H*.4);c.drawImage(G.img.bg,0,(G.H-1600)*.35,720,1600);c.restore();
  // 拍に合わせて動く照明
  c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const on=(bn+i)%2?pulse*.34+.05:.07,x=90+i*135,a=Math.sin(t*.9+i*1.7)*.35,L=G.H*.8,g=c.createLinearGradient(x,0,x+Math.sin(a)*L,L);const k=['255,120,50','255,200,120','255,70,50','255,200,120','90,130,255'][i];g.addColorStop(0,`rgba(${k},${on*1.6})`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.beginPath();c.moveTo(x-8,0);c.lineTo(x+8,0);c.lineTo(x+Math.sin(a+.16)*L,L);c.lineTo(x+Math.sin(a-.16)*L,L);c.fill()}c.globalCompositeOperation='source-over';
  const V=G.H*.04,ps=u=>1/(1+(1-u)*2.3),Y=s=>V+(hy-V)*s,s0=ps(0),s1=(G.H+40-V)/(hy-V),ed=(x,s)=>360+(x-360)*s;
  const gr=c.createLinearGradient(0,Y(s0),0,G.H);gr.addColorStop(0,'rgba(8,8,12,.2)');gr.addColorStop(.35,'rgba(8,8,12,.78)');gr.addColorStop(1,'rgba(8,8,12,.9)');c.fillStyle=gr;c.beginPath();c.moveTo(ed(LX,s0),Y(s0));c.lineTo(ed(LX+LW*4,s0),Y(s0));c.lineTo(ed(LX+LW*4,s1),Y(s1));c.lineTo(ed(LX,s1),Y(s1));c.fill();
  for(let i=0;i<4;i++)if(flash[i]>0){c.globalCompositeOperation='lighter';c.globalAlpha=Math.max(0,flash[i]*3.6);const f=c.createLinearGradient(0,Y(s0),0,hy);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(1,COL[i]);c.fillStyle=f;c.beginPath();c.moveTo(ed(LX+i*LW,s0),Y(s0));c.lineTo(ed(LX+i*LW+LW,s0),Y(s0));c.lineTo(LX+i*LW+LW,hy);c.lineTo(LX+i*LW,hy);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  for(let i=0;i<5;i++){c.strokeStyle=i%4?'rgba(255,255,255,.22)':'#c99a4a';c.lineWidth=i%4?2:6;c.beginPath();c.moveTo(ed(LX+i*LW,s0),Y(s0));c.lineTo(ed(LX+i*LW,s1),Y(s1));c.stroke()}
  if(G.state!=='home'){c.strokeStyle='rgba(255,220,160,.25)';for(let k=0;k<8;k++){const d=(k+1-ph)*beat;if(d>LOOK)break;const s=ps(1-d/LOOK);c.lineWidth=2*s+.5;c.beginPath();c.moveTo(ed(LX,s),Y(s));c.lineTo(ed(LX+LW*4,s),Y(s));c.stroke()}}
  for(let i=0;i<4;i++){const h=flash[i]>0,w=(h?160:170)+pulse*3;sprite(c,G.img['p'+i+(h?1:0)],LX+i*LW+LW/2,hy+(h?6:0),w,w*1.9/2.4)}
  if(G.state!=='home'){const L=[];for(const n of notes){const d=n.t-t;if(d>LOOK)break;if((n.done&&!n.miss)||d<-.35)continue;L.push([n,d])}for(const[n,d]of L.reverse()){const s=d>=0?ps(1-d/LOOK):1+(-d)*1.6,w=158*s;c.globalAlpha=(n.miss?.35:1)*clamp((LOOK-d)*5,0,1);sprite(c,G.img['n'+n.l],LANE(G,n.l,s),Y(s)-10*s,w,w*1.6/2.3)}c.globalAlpha=1}
  if(G.state==='play'){if(t<beat*7&&!counts[0]&&!combo)text(c,'READY',360,G.H*.4,110);if(combo>2){text(c,String(combo),360,G.H*.36,150+pulse*10,{fill:combo>=30?'#ffd15a':'#fff'});text(c,'COMBO',360,G.H*.36+84,38,{fill:'#ffd48a'})}if(judge?.t>0)text(c,judge.s,360,hy-190,58+judge.t*26,{fill:judge.c,font:'Seed'})}}});
