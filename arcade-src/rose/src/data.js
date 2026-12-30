import {NS} from './levels.js';export {NS};
const P='arc:rose:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SK=[{n:'朝の色',d:'はじめからある色ガラス',p:0,h:0,s:1,b:1},{n:'夕焼け',d:'赤と金に寄せた色',p:300,h:-18,s:1.15,b:1.04},{n:'深海',d:'青と緑の静かな色',p:550,h:34,s:.95,b:.96},{n:'春',d:'うすくやさしい色',p:900,h:-6,s:.62,b:1.18},{n:'秋',d:'木の葉の色',p:1300,h:14,s:.80,b:.90},{n:'宝石箱',d:'濃くて強い色',p:1800,h:4,s:1.45,b:.95},{n:'霧',d:'くすんだ静かな色',p:2500,h:0,s:.42,b:1.02},{n:'黄昏',d:'紫にしずむ色',p:3500,h:-42,s:1.1,b:.95}];
// 薔薇窓。消した列の数だけ光がともる
export const WN=[['朝',8,4,60],['雪',6,5,80],['蓮',12,4,100],['星',10,5,120],['水',16,4,140],['炎',8,6,160],['森',12,5,180],['月',14,5,200],['鳥',9,6,230],['冠',16,5,260],['海',18,5,300],['太陽',20,6,360]];
const Q=[['ln','列を{n}本そろえる',[15,50,120,250,450,700],1],['pl','組を{n}回おく',[40,120,300,600,1000,1600],1],['cb','{n}連続でそろえる',[3,5,7,9,11,13]],['mt','一度に{n}列そろえる',[2,3,4,4,5,5]],['clr','面を{n}回クリア',[1,4,8,15,25,40],1],['sc','1回で{n}点とる',[1500,4000,8000,14000,20000,30000]],['s3','星3つを{n}回とる',[1,3,6,10,15,22],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,s:{},h:2,r:2,w:0,wl:0,set:0,prog:[0,0,0],at:0,tut:0,run:null},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  star(i){return this.d.s[i]||0}
  next(){let i=0;while(i<NS&&this.star(i))i++;return Math.min(NS-1,i)}
  stars(){return Object.values(this.d.s).reduce((a,b)=>a+b,0)}
  light(n){const d=this.d;if(d.w>=WN.length)return null;d.wl+=n;if(d.wl>=WN[d.w][3]){d.wl-=WN[d.w][3];d.w++;d.coins+=120;return WN[d.w-1][0]}return null}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;return true}return false}}
