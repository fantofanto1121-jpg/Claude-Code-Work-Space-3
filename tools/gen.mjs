// 6x6の駐車場を作り、幅優先探索で最少手数を確定する
import fs from 'fs';
const N=6,EXIT=2;
let seed=20261229;const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32, ri=n=>Math.floor(rnd()*n);
function build(n,walls){
  const occ=new Uint8Array(36),cars=[],fix=[];
  const put=(cells)=>{if(cells.some(c=>occ[c]))return false;cells.forEach(c=>occ[c]=1);return true};
  const hx=ri(3);put([EXIT*6+hx,EXIT*6+hx+1]);cars.push({h:1,len:2,line:EXIT,pos:hx});
  for(let w=0;w<walls;){const c=ri(36);if((c/6|0)===EXIT)continue;if(put([c])){fix.push(c);w++}}
  for(let t=0;t<200&&cars.length<n;t++){
    const h=rnd()<.45?1:0,len=rnd()<.25?3:2,line=ri(6),pos=ri(7-len);
    if(h&&line===EXIT)continue;
    const cells=[...Array(len)].map((_,i)=>h?line*6+pos+i:(pos+i)*6+line);
    if(put(cells))cars.push({h,len,line,pos});
  }
  return {cars,fix};
}
function solve({cars,fix}){
  const n=cars.length,P=Array.from({length:n},(_,i)=>7**i);
  const code=a=>a.reduce((s,v,i)=>s+v*P[i],0);
  const nb=(a,f)=>{const occ=new Uint8Array(36);fix.forEach(c=>occ[c]=1);
    cars.forEach((c,i)=>{for(let k=0;k<c.len;k++)occ[c.h?c.line*6+a[i]+k:(a[i]+k)*6+c.line]=1});
    cars.forEach((c,i)=>{for(const d of[-1,1]){let p=a[i];for(;;){const q=p+d,e=d<0?q:q+c.len-1;if(e<0||e>5)break;if(occ[c.h?c.line*6+e:e*6+c.line])break;p=q;const b=a.slice();b[i]=p;f(b)}}})};
  const start=cars.map(c=>c.pos),all=new Map([[code(start),start]]),q=[start];
  for(let i=0;i<q.length;i++){nb(q[i],b=>{const k=code(b);if(!all.has(k)){all.set(k,b);q.push(b)}});if(q.length>60000)return null}
  const dist=new Map(),g=[];for(const[k,a]of all)if(a[0]===4){dist.set(k,0);g.push(a)}
  if(!g.length)return null;
  for(let i=0;i<g.length;i++){const d=dist.get(code(g[i]));nb(g[i],b=>{const k=code(b);if(!dist.has(k)){dist.set(k,d+1);g.push(b)}})}
  const byD=[];for(const a of g)(byD[dist.get(code(a))]??=a);
  return byD; // byD[d] = 最少d手の配置の1つ
}
// ステージごとの目標手数(1→60で段々むずかしく)
const target=[2,3,3,4,4,5,5,6,6,7,7,8,8,9,9, 9,10,10,11,11,12,12,13,13,14,14,15,15,16,16, 16,17,17,18,18,19,19,20,20,21,21,22,22,23,24, 23,23,24,24,25,25,26,26,27,28,29,30,31,32,34];
const found=Array(60).fill(null),seen=new Set();
const t0=Date.now(),pool=[];
// むずかしい配置は車を足し引きして、さらにむずかしくする
function mutate(b){const occ=new Uint8Array(36);const cars=b.cars.map(c=>({...c}));if(rnd()<.7&&cars.length>5)cars.splice(1+ri(cars.length-1),1);
  const cells=c=>[...Array(c.len)].map((_,i)=>c.h?c.line*6+c.pos+i:(c.pos+i)*6+c.line);b.fix.forEach(c=>occ[c]=1);cars.forEach(c=>cells(c).forEach(x=>occ[x]=1));
  for(let t=0;t<60;t++){const h=rnd()<.45?1:0,len=rnd()<.25?3:2,c={h,len,line:ri(6),pos:ri(7-len)};if(h&&c.line===EXIT)continue;if(cells(c).some(x=>occ[x]))continue;cells(c).forEach(x=>occ[x]=1);cars.push(c);if(cars.length>=13||rnd()<.6)break}
  return {cars,fix:b.fix}}
while(found.includes(null)&&Date.now()-t0<150000){
  const need=found.indexOf(null),tg=target[need];
  const n=tg<5?5+ri(3):tg<10?7+ri(3):tg<16?9+ri(3):10+ri(4), walls=need>=20&&rnd()<.35?1+(rnd()<.25):0;
  const b=pool.length&&tg>12&&rnd()<.8?mutate(pool[ri(pool.length)].b):build(n,walls),r=solve(b);if(!r)continue;
  const dm=r.length-1;if(dm>=12){const at=r[dm];pool.push({d:dm,b:{fix:b.fix,cars:b.cars.map((c,j)=>({...c,pos:at[j]}))}});pool.sort((a,b)=>b.d-a.d);if(pool.length>40)pool.pop()}
  // 一番むずかしい空き枠から埋める
  for(let i=59;i>=0;i--){if(found[i]||!r[target[i]])continue;
    const a=r[target[i]];if(a[0]>2)continue;
    found[i]={p:target[i],w:b.fix,c:b.cars.map((c,j)=>[c.h,c.len,c.line,a[j]])};break}
}
const miss=found.filter(x=>!x).length;
console.log('missing',miss,'max',Math.max(...found.filter(Boolean).map(x=>x.p)),(Date.now()-t0)/1000);
const list=found.filter(Boolean).sort((a,b)=>a.p-b.p);
while(list.length<60)throw new Error('not enough '+list.length);
fs.writeFileSync('src/levels.js','export default '+JSON.stringify(list)+';\n');
console.log(list.map(x=>x.p).join(','));
