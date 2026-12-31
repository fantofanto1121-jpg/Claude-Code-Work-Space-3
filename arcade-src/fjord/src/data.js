import {NS} from './bays.js';export {NS};
const P='arc:fjord2:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
// 灯台の手入れ
export const UP={wide:['磨いた鏡','光が広くなる','lamp'],fast:['油をさした軸','光が速く動く','arrow'],mem:['明るい油','照らした船が長く岩をよける','bulb'],aur:['巫女の祈り','極光が長くつづく','star'],val:['港の市','点とコイン +6%','coin2'],life:['見張りの火','3段と7段で火が1つ増える','u-life']},UM=10,UC=[40,70,110,160,220,290,370,460,560,680];
const Q=[['in','船を{n}そう港へ導く',[10,40,120,260,450,700],1],['kill','海賊船を{n}そう岩へさそう',[3,12,35,80,150,240],1],['pf','火をへらさずに{n}夜守る',[1,2,4,7,11,16],1],['ch','{n}そう続けて導く',[4,6,8,11,14,18]],['aur','極光を{n}回よぶ',[1,4,10,20,35,55],1],['clr','{n}夜を守りぬく',[1,3,6,10,16,24],1],['end','果てない夜で{n}点',[150,400,800,1400,2200,3200]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,s:{},up:{},set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  star(i){return this.d.s[i]||0}
  next(){let i=0;while(i<NS&&this.star(i))i++;return Math.min(NS-1,i)}
  stars(){return Object.values(this.d.s).reduce((a,b)=>a+b,0)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;return true}return false}}
