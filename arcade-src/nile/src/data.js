import {NS} from './levels.js';export {NS};
const P='arc:nile:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SK=[{n:'玄武岩',d:'神殿の黒い石',p:0,c:'#4d4038',e:'#ffffff'},{n:'瑠璃',d:'青い貴石をはめた盤',p:300,c:'#233f7a',e:'#ffffff'},{n:'孔雀石',d:'緑のしま模様',p:550,c:'#1f5a48',e:'#ffffff'},{n:'雪花石膏',d:'光をとおす白い石',p:900,c:'#9a8c78',e:'#ffe9c0'},{n:'紅玉髄',d:'夕日の赤',p:1300,c:'#6e2a1e',e:'#ffffff'},{n:'黒曜石',d:'鏡のような黒',p:1800,c:'#1e1f26',e:'#ffffff'},{n:'紫斑岩',d:'王の色',p:2500,c:'#4a2a50',e:'#ffffff'},{n:'白銀',d:'月の神の盤',p:3500,c:'#3c4a5a',e:'#dfe8f2'}];
const Q=[['clr','{n}面をクリア',[2,5,10,18,28,40],1],['gem','宝石を{n}個消す',[150,500,1200,2500,4500,8000],1],['ar','黄金の矢を{n}本はなつ',[4,12,25,45,70,100],1],['s3','星3つを{n}回とる',[1,3,6,10,15,22],1],['bee','スカラベを{n}匹とばす',[3,8,18,30,50,80],1],['sun','太陽の円盤を{n}枚つくる',[1,2,4,8,14,20],1],['cb','{n}段つづけて消す',[4,5,6,7,8,9]],['mix','特別な石どうしを{n}回合わせる',[1,3,6,12,20,30],1]];
export class Save{constructor(){this.d=Object.assign({coins:100,best:0,own:[0],sk:0,s:{},sc:{},h:3,m:2,p:2,set:0,prog:[0,0,0],at:0,op:{hint:1}},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  star(i){return this.d.s[i]||0}
  next(){let i=0;while(i<NS&&this.star(i))i++;return Math.min(NS-1,i)}
  total(){return Object.values(this.d.sc).reduce((a,b)=>a+b,0)}
  stars(){return Object.values(this.d.s).reduce((a,b)=>a+b,0)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;return true}return false}}
