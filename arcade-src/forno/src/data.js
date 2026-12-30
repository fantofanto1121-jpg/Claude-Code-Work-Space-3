import {ING,REC,DAYS,SODA,day,stat,goal,price} from './core.js';export {ING,REC,DAYS,SODA,day,stat,goal,price};
const P='arc:forno:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const CITY=['ナポリ','シチリア','ローマ','ベネチア'];
export const SK=[{n:'赤の格子',d:'食堂の定番',p:0,c:['#c8352a','#f6efe2'],t:0},{n:'緑の格子',d:'バジルの色',p:250,c:['#4a7a3a','#f6efe2'],t:0},{n:'海の縞',d:'港の日よけと同じ布',p:500,c:['#2f62a8','#f4f4ee'],t:1},{n:'レモン柄',d:'シチリアのレモン',p:900,c:['#f4f0dc','#e8b828'],t:2},{n:'生成りの麻',d:'青いふち取り',p:1400,c:['#e8dcc4','#3a5a8a'],t:3},{n:'黒と金',d:'特別な夜の布',p:2400,c:['#1e1c20','#c89a3c'],t:3}];
export const UP=[{k:'bake',n:'火力',d:'早く焼ける',max:5},{k:'win',n:'火かげん',d:'こげにくくなる',max:5},{k:'slot',n:'窯の広さ',d:'焼ける枚数が増える',max:2},{k:'board',n:'作業台',d:'ならべて作れる',max:1},{k:'pat',n:'いす',d:'お客が長く待つ',max:5},{k:'pay',n:'評判',d:'値段が上がる',max:5}];
export const upc=(k,l)=>k==='slot'?[600,2600][l]:k==='board'?[1500][l]:l>=5?undefined:[150,400,900,1800,3400][l];
const Q=[['ok','お客{n}人に出しきる',[8,25,60,120,200,300],1],['co','1日で{n}コイン売る',[200,350,550,800,1100,1500]],['pz','ピザを{n}枚焼く',[10,30,80,150,250,400],1],['cb','{n}人続けて手早く出す',[2,3,4,5,6,7]],['st','星を{n}個もらう',[3,6,9,12,15,18],1],['nb','怒らせずに{n}日終える',[1,3,5,7,9,12],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,day:1,star:{},end:0,up:{bake:0,win:0,slot:0,board:0,pat:0,pay:0},set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.score();st.set('save',this.d)}
  stars(){return Object.values(this.d.star).reduce((a,b)=>a+b,0)}
  score(){return this.stars()*100+this.d.end}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=250;return true}return false}}
