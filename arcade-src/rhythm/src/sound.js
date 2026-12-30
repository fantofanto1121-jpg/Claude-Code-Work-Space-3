import {st} from './data.js';
export const set=Object.assign({bgm:80,se:70,vib:true,off:0,spd:1,dr:75},st.get('set',{}));let ac,ms={},buf={};
export const saveSet=()=>{st.set('set',set);vol()};const NM={C:0,Ds:3,Fs:6,A:9},PS=[];for(const k in NM)for(let o=0;o<9;o++){const m=12*(o+1)+NM[k];if(m>=21&&m<=108&&!(k==='C'&&o===0))PS.push([m,`${k}${o}`])}PS.sort((a,b)=>a[0]-b[0]);
const LD=[36,48,60,72,84,96],BS=[28,40,52];let pn={},pl;
export function audio(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C({latencyHint:'interactive'});const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.connect(ac.destination);for(const k of['bgm','se','dr']){ms[k]=ac.createGain();ms[k].connect(k==='se'?ac.destination:cp)}
    // 低音の太鼓が鳴るたびに、ほかの音を一瞬さげて弾ませる
    ms.duck=ac.createGain();ms.duck.connect(ms.bgm);
    const D=ac.createDelay(1),fb=ac.createGain(),lp=ac.createBiquadFilter(),w=ac.createGain();D.delayTime.value=.25;ms.dl=D;fb.gain.value=.34;lp.type='lowpass';lp.frequency.value=2600;w.gain.value=.22;ms.ech=ac.createGain();ms.ech.connect(D);D.connect(lp);lp.connect(fb);fb.connect(D);lp.connect(w);w.connect(ms.bgm);
    const L=Math.floor(ac.sampleRate*1.6),b=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3)*.5}const cv=ac.createConvolver(),g=ac.createGain();cv.buffer=b;g.gain.value=.16;ms.duck.connect(cv);cv.connect(g);g.connect(ms.bgm);vol();['tap','ui','level_up','fanfare','lose','coin','start','whoosh'].forEach(n=>get(n));piano()}if(ac.state==='suspended')ac.resume();return ac}
function vol(){if(!ac)return;ms.bgm.gain.value=set.bgm/100;ms.dr.gain.value=set.bgm/100*set.dr/100;ms.se.gain.value=set.se/100*.8}
async function get(n,u){if(n in buf)return buf[n];buf[n]=null;try{const a=await(await fetch(u||`../snd/${n}.mp3`)).arrayBuffer();buf[n]=await new Promise((o,r)=>ac.decodeAudioData(a,o,r))}catch{}return buf[n]}
export function piano(){return pl||=Promise.all([...PS.map(async([m,n])=>{const b=await get('p'+m,`pn/${n}.mp3`);if(b)pn[m]=b}),...[...LD.map(m=>'l'+m),...BS.map(m=>'b'+m),'kick','clap','hat','ohat','crash','drop'].map(n=>get(n,`syn/${n}.wav`))])}
export const now=()=>ac?ac.currentTime:0,lat=()=>ac?(ac.outputLatency||ac.baseLatency||0):0,beatLen=s=>{if(ms.dl)ms.dl.delayTime.value=Math.min(.9,s*.75)};
const live=new Set(),near=(A,p)=>A.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a);
function one(b,m,p,a,t,d,out){if(!b)return null;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=b;s.playbackRate.value=Math.pow(2,(p-m)/12);q.gain.setValueAtTime(a,t);const e=t+Math.max(.1,d);q.gain.setValueAtTime(a,e);q.gain.exponentialRampToValueAtTime(.0008,e+.22);s.connect(q);q.connect(ms.duck);if(out)q.connect(ms.ech);s.start(t);s.stop(e+.26);const o={s,q};live.add(o);s.onended=()=>live.delete(o);return o}
// 1つの音 = ピアノ + 電子音。lead: 自分で弾いた旋律は前に出す
export function key(p,d,v=90,at=0,g=1,lead=1){if(!ac)return null;const t=Math.max(ac.currentTime,at||0),k=Math.pow(v/110,1.2)*g,o=[];const pm=near(Object.keys(pn).map(Number).concat(999),p);if(pn[pm])o.push(one(pn[pm],pm,p,k*(lead?.30:.26),t,d));if(p<50){const m=near(BS,p);o.push(one(buf['b'+m],m,p,k*.34,t,Math.min(d,.9)))}else{const m=near(LD,p);o.push(one(buf['l'+m],m,p,k*(lead?.36:.13)*(p>84?.7:1),t,Math.min(d,1.1),lead))}return o.filter(Boolean)}
export function drum(n,at,g=1,r=1){if(!ac||!buf[n])return;const t=Math.max(ac.currentTime,at),s=ac.createBufferSource(),q=ac.createGain();s.buffer=buf[n];s.playbackRate.value=r;q.gain.value=g;s.connect(q).connect(ms.dr);s.start(t);const o={s,q};live.add(o);s.onended=()=>live.delete(o);if(n==='kick'&&set.dr>0){const a=ms.duck.gain;a.setValueAtTime(1,t);a.linearRampToValueAtTime(.62,t+.012);a.linearRampToValueAtTime(1,t+.20)}}
// 拍の表から太鼓の並びを作る。速い曲は間引き、8小節ごとに盛り上げる
export function pattern(b,m){const E=[];if(b.length<4)return E;let bar=-1;for(let i=0;i<b.length;i++){const[ms_,q]=b[i],t=ms_/1000,nx=(b[i+1]?.[0]??ms_+(b[i][0]-b[i-1][0]))/1000,L=nx-t;if(q===0)bar++;if(bar<2){if(bar===1)E.push([t,'hat',.35]);continue}const ph=bar%16,full=ph>=4,fast=L<.42;const add=(o,n,g,r)=>E.push([t+L*o,n,g,r]);if(q===0&&(bar-2)%8===0)add(0,'crash',.30);
  if(m===3){if(q===0)add(0,'kick',.85);else if(q===2&&full&&!fast)add(0,'clap',.42);else if(q===1&&full&&fast&&bar%2)add(0,'clap',.40);add(0,'hat',q?.40:.2);if(!fast&&full)add(.5,'hat',.24)}
  else if(m===2){add(0,'kick',.85);if(q===1&&full)add(0,'clap',.5);add(.5,ph>=8?'ohat':'hat',ph>=8?.30:.42);if(full){add(.25,'hat',.2);add(.75,'hat',.2)}}
  else if(fast){if(q%2===0)add(0,'kick',.85);if(q===2&&full)add(0,'clap',.45);if(q%2)add(0,ph>=8?'ohat':'hat',.34);else add(.5,'hat',.18);if(full&&q%2)add(.5,'hat',.2)}
  else{add(0,'kick',q%2?.6:.85);if(q%2&&full)add(0,'clap',.48);add(.5,ph>=8?'ohat':'hat',.34);if(full){add(.25,'hat',.18);add(.75,'hat',.18)}if(q===3&&ph%4===3)add(.75,'kick',.6)}
  if(ph===15&&q===m-1)for(const o of[0,.25,.5,.75])add(o,'clap',.22+o*.25)}return E.sort((a,b)=>a[0]-b[0])}
export function damp(o,t=.12){if(!o)return;if(Array.isArray(o))return o.forEach(x=>damp(x,t));try{const n=ac.currentTime;o.q.gain.cancelScheduledValues(n);o.q.gain.setTargetAtTime(.0001,n,t/3);o.s.stop(n+t+.1)}catch{}}
export function hushAll(){for(const o of live)damp(o,.2);if(ac){ms.duck.gain.cancelScheduledValues(ac.currentTime);ms.duck.gain.setValueAtTime(1,ac.currentTime)}}
export function sfx(n,r=1,g=1){if(!ac||!set.se||!buf[n])return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=buf[n];s.playbackRate.value=r;q.gain.value=g;s.connect(q).connect(ms.se);s.start();return s}
export const vib=n=>{if(set.vib)navigator.vibrate?.(n)};
export const music=()=>{},stop=()=>{},rate=()=>{};
