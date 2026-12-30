import SC from './scn.json';export {SC};
const P='arc:look:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const ORD=['toys','kitchen','study','sewing','green','table','camp','wa','beach','snow','night'].filter(k=>SC[k]);
export const NM={toys:'おもちゃの棚',kitchen:'台所',study:'書斎の棚',sewing:'裁縫の机',green:'温室',table:'ピザの食卓',camp:'森のキャンプ',wa:'座敷',beach:'浜辺',snow:'雪の日の店先',night:'夜の天文台'};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const LAST=ORD.length*6;
// n番目の絵: 場面、かずち、時間、左右反転
export const stage=n=>{const i=(n-1)%ORD.length,v=Math.floor((n-1)/ORD.length),k=ORD[i],m=SC[k].length;return{n,k,v,c:Math.min(m,[4,5,5,6,6,7][v]),t:[90,85,75,75,65,60][v],flip:v%2===1,seed:n*131+7}};
// えらび方: 毎回ちがう組にする。小さい違いは後の段で多く出る
export function pick(o){const R=rng(o.seed),L=SC[o.k].map((d,i)=>({d,i,w:R()+(o.v<2?1:-1)*Math.min(1,Math.sqrt(d.a)/170)*.55}));L.sort((a,b)=>b.w-a.w);return L.slice(0,o.c).map(q=>({...q.d,i:q.i,up:R()<.5,f:0}))}
const Q=[['fi','違いを{n}個見つける',[10,40,100,200,350,500],1],['cl','絵を{n}枚仕上げる',[2,6,14,25,40,60],1],['nh','ヒントなしで{n}枚',[1,4,10,18,28,40],1],['nm','まちがえずに{n}枚',[1,3,8,14,22,32],1],['st','星を{n}個もらう',[4,8,12,18,24,30],1],['ru','続けて勝負で{n}個',[8,14,20,26,32,40]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,lv:1,star:{},hint:3,run:0,calm:0,set:0,prog:[0,0,0],at:0,tut:0,sk:0,own:[0]},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.score();st.set('save',this.d)}
  stars(){return Object.values(this.d.star).reduce((a,b)=>a+b,0)}
  score(){return this.stars()*50+this.d.run*20}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;this.d.hint+=2;return true}return false}}
