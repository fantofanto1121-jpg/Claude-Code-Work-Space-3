import {NS} from './levels.js';export {NS};
const P='arc:lamp:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
// 花火の色と形
export const SK=[{n:'菊',d:'尾を引いて丸く開く',p:0,s:0},{n:'牡丹',d:'光の粒が丸く開く',p:250,s:1},{n:'柳',d:'金の糸がしだれる',p:450,s:2},{n:'千輪',d:'小さな花がいくつも咲く',p:750,s:3},{n:'蜂',d:'くるくる飛びまわる',p:1100,s:4},{n:'土星',d:'輪のかかった花火',p:1600,s:5},{n:'心',d:'心の形に開く',p:2300,s:6},{n:'錦冠',d:'空をおおう金の冠',p:3400,s:7}];
const Q=[['clr','{n}夜をクリア',[2,5,10,18,28,40],1],['pop','提灯を{n}個消す',[100,350,900,1800,3200,5000],1],['drop','つり下がった提灯を{n}個はなす',[30,100,250,500,900,1400],1],['s3','星3つを{n}回とる',[1,3,6,10,15,22],1],['sp','祭りの玉を{n}回つかう',[2,6,14,25,40,60],1],['cb','{n}回続けて消す',[4,6,8,10,12,15]],['big','一度に{n}個はなす',[8,12,16,20,26,32]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,s:{},sc:{},set:0,prog:[0,0,0],at:0,op:{line:1}},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  star(i){return this.d.s[i]||0}
  next(){let i=0;while(i<NS&&this.star(i))i++;return Math.min(NS-1,i)}
  total(){return Object.values(this.d.sc).reduce((a,b)=>a+b,0)}
  stars(){return Object.values(this.d.s).reduce((a,b)=>a+b,0)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;return true}return false}}
