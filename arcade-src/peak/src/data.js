import {ST,CARS} from './levels.js';
const P='arc:peak:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const UP=[{k:'pw',n:'エンジン',d:'坂を登る力'},{k:'vm',n:'変速機',d:'最高速'},{k:'sp',n:'ばね',d:'着地と揺れに強い'},{k:'gr',n:'タイヤ',d:'すべりにくい'},{k:'tk',n:'燃料',d:'長く走れる'}];
export const upc=(c,l)=>l>=10?undefined:Math.round([60,110,190,320,520,850,1400,2200,3400,5200][l]*[1,1.25,1.6,2.1,2.7,3.4][c]/10)*10;
const Q=[['mt','{n}m走る',[500,1500,3000,6000,10000,18000],1],['de','荷物を{n}個とどける',[10,25,50,100,160,260],1],['fl','宙返りを{n}回きめる',[1,3,6,12,20,32],1],['co','硬貨を{n}枚集める',[60,150,300,600,1000,1600],1],['fu','郵便局へ荷物を全部とどける {n}回',[1,3,6,10,16,24],1],['ds','1回で{n}m走る',[300,550,800,1100,1500,2000]],['ar','{n}秒つづけて飛ぶ',[1,2,2,3,3,4]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,up:{},stg:[0],cur:0,b:{},set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  lv(c=this.d.sk){return this.d.up[c]||(this.d.up[c]={pw:0,vm:0,sp:0,gr:0,tk:0})}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,Math.floor(this.d.prog[i])),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=100}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=300;return true}return false}}
export {ST,CARS};
