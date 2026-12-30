import {FISH,SPOT,UP,upc,TM,TL} from './levels.js';export {FISH,SPOT,UP,upc,TM,TL};
const P='arc:tide:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SK=[{n:'赤うき',d:'はじめの丸いうき',p:0},{n:'朱塗り',d:'黒と朱の塗りうき',p:300},{n:'青縞',d:'青い縞のうき',p:700},{n:'唐茶',d:'木を削ったうき',p:1200},{n:'黄帯',d:'黄色い帯が目立つ',p:2000},{n:'銀',d:'銀のうき',p:4000}];
const Q=[['ca','魚を{n}匹つる',[5,20,50,110,200,320],1],['kd','魚の種類を{n}にする',[3,8,14,20,27,34]],['cm','{n}cmの魚をつる',[30,50,70,90,120,180]],['ni','夜に{n}匹つる',[2,6,14,30,55,90],1],['ra','珍しい魚を{n}匹つる',[1,3,7,14,25,40],1],['mn','コイン{n}枚ぶんつる',[100,500,1600,4000,9000,20000],1],['st','{n}匹つづけてつる',[3,5,8,11,15,20]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,up:{rod:0,line:0,reel:0,bait:0},rec:{},sp:[0],cur:0,n:0,str:0,tm:0,set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.score();st.set('save',this.d)}
  // 図鑑の点: 種類ごとに 珍しさ と 最大の大きさ
  score(){let s=0;for(const i in this.d.rec){const f=FISH[i],r=this.d.rec[i];s+=Math.round([0,40,80,160,320,600][f.ra]*(.5+(r.m-f.lo)/(f.hi-f.lo)))}return s}
  kinds(){return Object.keys(this.d.rec).length}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,Math.floor(this.d.prog[i])),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=80}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=250;return true}return false}}
