// タップビート: 4レーンのリズムゲーム。曲はその場で演奏するので、音と譜面がずれない
import {boot,rnd,clamp,pick,sfx,vibrate,text,audio,bus,store,settings,TAU} from '../core.js';
const SONGS=[
 {name:'さんぽみち',level:'やさしい',bpm:100,root:60,prog:[[0,4,7],[7,11,14],[9,12,16],[5,9,12]],mel:['0.2.4.2.','6.4.2...','4.2.4.5.','4...2...','0.2.4.6.','7.6.4...','5.4.2.4.','0.......'],dens:2},
 {name:'ゆうやけ通り',level:'ふつう',bpm:118,root:57,prog:[[0,3,7],[8,12,15],[3,7,10],[10,14,17]],mel:['0.242.4.','6.5.4.2.','4.464.2.','3.2.0...','7.6.7.9.','8.6.4.6.','4.2.0.24','2.0.....'],dens:1},
 {name:'ほしまつり',level:'むずかしい',bpm:138,root:62,prog:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],mel:['04204275','4.7.9754','02420424','5.4.2.0.','79767542','4.5.7.9.','b9754245','7.4.0...'],dens:1}];
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],LW=170,LX=20,COL=['#e8553d','#f2a007','#3fae6a','#3b82c4'],LOOK=1.7;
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
  if(!best){sfx('tap',1.5,.2);return}const d=Math.abs(best.t-t),j=d<.055?0:d<.105?1:2;best.done=true;counts[j]++;combo++;maxc=Math.max(maxc,combo);judge={t:.4,s:['ぴったり','いいね','おしい'][j],c:['#f2b705','#7fd0ff','#c9ced9'][j]};
  raw+=[1000,700,300][j]+Math.min(combo,50)*4;G.setScore(raw);if(j<2)G.fx.burst(LX+l*LW+LW/2,HY(G),COL[l],j?7:12,330,13);vibrate(8)}
const songNo=()=>store.get('rhythm:song',0)%3;
export default boot({id:'rhythm',name:'タップビート',lead:'流れてくる音を、線でタップ',how:'音が下の線に重なったら、そのレーンをタップします。キーボードは D F J K',unit:'点',music:()=>'',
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
draw(G,c){const g=c.createLinearGradient(0,0,0,G.H);g.addColorStop(0,'#3a4672');g.addColorStop(.6,'#6a5f8f');g.addColorStop(1,'#d98c78');c.fillStyle=g;c.fillRect(0,0,720,G.H);
  const beat=60/(song?.bpm||100),t=G.state==='play'||G.state==='pause'||G.state==='over'?now():G.t;const pulse=Math.max(0,1-((t%beat+beat)%beat)/beat*2.5);
  c.fillStyle='#fdf8ec';for(let i=0;i<40;i++){c.globalAlpha=.25+.3*Math.abs(Math.sin(i+G.t));c.fillRect((i*197)%720,(i*311)%(G.H*.5),4,4)}c.globalAlpha=1;
  c.fillStyle='#fde3b0';c.beginPath();c.arc(560,G.H*.2,60+pulse*6,0,TAU);c.fill();
  const hy=HY(G);c.fillStyle='rgba(22,29,48,.62)';c.fillRect(LX,0,LW*4,G.H);
  for(let i=0;i<4;i++){const x=LX+i*LW;if(flash[i]>0){const f=c.createLinearGradient(0,hy-420,0,hy);f.addColorStop(0,'transparent');f.addColorStop(1,COL[i]);c.globalAlpha=flash[i]*4;c.fillStyle=f;c.fillRect(x,hy-420,LW,420);c.globalAlpha=1}
    c.fillStyle='rgba(253,248,236,.16)';c.fillRect(x-1,0,3,G.H);c.fillStyle=flash[i]>0?COL[i]:'#fdf8ec';c.beginPath();c.roundRect(x+12,hy+34,LW-24,110+(flash[i]>0?-6:0),26);c.fill();c.fillStyle=flash[i]>0?'#fff':COL[i];c.beginPath();c.arc(x+LW/2,hy+89,24,0,TAU);c.fill()}
  c.fillStyle='#fdf8ec';c.fillRect(LX,hy-6,LW*4,12);
  if(G.state!=='home')for(const n of notes){const d=n.t-t;if(d>LOOK)break;if((n.done&&!n.miss)||d<-.4)continue;const y=hy-d/LOOK*(hy+40),x=LX+n.l*LW+10;c.globalAlpha=n.miss?.35:1;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.roundRect(x,y-22,LW-20,52,20);c.fill();c.fillStyle=COL[n.l];c.beginPath();c.roundRect(x,y-28,LW-20,52,20);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.roundRect(x+14,y-20,LW-48,13,7);c.fill();c.globalAlpha=1}
  if(G.state==='play'){if(t<beat*7&&!counts[0]&&!combo)text(c,'準備して',360,G.H*.42,52,{font:'Seed'});if(combo>2){text(c,String(combo),360,G.H*.34,90);text(c,'連続',360,G.H*.34+62,30,{font:'Seed'})}if(judge?.t>0)text(c,judge.s,360,hy-150,54+judge.t*20,{fill:judge.c,font:'Seed'})}}});
