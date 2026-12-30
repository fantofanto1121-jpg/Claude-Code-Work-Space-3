import {st} from './data.js';
export const set=Object.assign({bgm:55,se:80,vib:true,q:'auto'},st.get('set',{}));let ac,ms={},buf={},mu;
export const saveSet=()=>{st.set('set',set);vol()};
export function audio(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();for(const k of['bgm','se']){ms[k]=ac.createGain();ms[k].connect(ac.destination)}ms.lp=ac.createBiquadFilter();ms.lp.type='lowpass';ms.lp.frequency.value=20000;ms.lp.connect(ms.bgm);vol();['coin','gem','big_kill','fanfare','hit','hurt','impact','dash','level_up','ui','jump','slide','tap','fanfare','lose','start','land','step','siren','whoosh'].forEach(n=>get(n));['card0','card1','card2','flip','bell','train','horn'].forEach(n=>get(n,`syn/${n}.wav`))}if(ac.state==='suspended')ac.resume();return ac}
function vol(){if(!ac)return;ms.bgm.gain.value=set.bgm/100*.6;ms.se.gain.value=set.se/100}
async function get(n,u){if(n in buf)return buf[n];buf[n]=null;try{const a=await(await fetch(u||`../snd/${n}.mp3`)).arrayBuffer();buf[n]=await new Promise((o,r)=>ac.decodeAudioData(a,o,r))}catch{}return buf[n]}
export function sfx(n,r=1,g=1,pan=0){if(!ac||!set.se||!buf[n])return;const s=ac.createBufferSource(),q=ac.createGain(),p=ac.createStereoPanner?.();s.buffer=buf[n];s.playbackRate.value=r;q.gain.value=g;if(p){p.pan.value=pan;s.connect(q).connect(p).connect(ms.se)}else s.connect(q).connect(ms.se);s.start()}
export async function music(n){stop();if(!ac)return;const b=await get(n,n==='bgm'?'syn/bgm.mp3':undefined);if(!b||mu)return;mu=ac.createBufferSource();mu.buffer=b;mu.loop=true;mu.connect(ms.lp);mu.start()}
export function stop(){try{mu?.stop()}catch{}mu=null}
export const muffle=on=>{if(ms.lp)ms.lp.frequency.setTargetAtTime(on?480:20000,ac.currentTime,.08)};
export const rate=r=>{if(mu)mu.playbackRate.value=r};
export const vib=n=>{if(set.vib)navigator.vibrate?.(n)};
export const hush=on=>on?ac?.suspend():ac?.resume();
// 走る列車の音。曲とは別に小さく流し続ける
let tr,tg;export async function train(on,v=.32){if(!on){try{tr?.stop()}catch{}tr=null;return}if(!ac||tr)return;const b=await get('train','syn/train.wav');if(!b||tr)return;tr=ac.createBufferSource();tr.buffer=b;tr.loop=true;tg=ac.createGain();tg.gain.value=v;tr.connect(tg).connect(ms.se);tr.start()}
