import {FR} from './core.js';export {FR};
const P='arc:cut:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SK=[{n:'鋼',d:'研ぎあげた刃の光',p:0,c:['#ffffff','#b8d0e8']},{n:'翡翠',d:'緑の石の光',p:300,c:['#f0fff4','#3ac88a']},{n:'朱',d:'漆のような赤',p:600,c:['#fff0ea','#f0482a']},{n:'瑠璃',d:'深い青',p:1000,c:['#eef4ff','#3a6af0']},{n:'金箔',d:'細かな金が散る',p:1800,c:['#fff8dc','#f0b428']},{n:'墨',d:'筆で引いたような黒',p:2600,c:['#2a2a30','#0a0a0e']}];
export const BGS=[{n:'黒い石',i:0},{n:'くるみの板',i:1},{n:'白い大理石',i:2},{n:'深緑の布',i:3}];
const Q=[['ct','{n}個切る',[50,200,600,1500,3000,5000],1],['cb','{n}個を一振りで切る',[3,4,5,6,7,8]],['sc','3回まで: {n}点',[80,200,400,700,1000,1500]],['tm','60秒勝負: {n}点',[120,200,300,400,500,600]],['cr','真ん中を{n}回切る',[2,8,20,40,70,100],1],['kd','1回で{n}種類切る',[5,7,9,10,11,12]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,bg:0,b:{cl:0,tm:0,ez:0},cnt:{},set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.d.b.cl+this.d.b.tm;st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=200;return true}return false}}
