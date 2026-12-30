import {NS} from './levels.js';export {NS};
const P='arc:fjord:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
// 鍛冶の強化
export const UP={bal:['弩の弦','弩の強さ'],cat:['重い岩','投石機の強さ'],fire:['鯨の油','かがり火の強さ'],rune:['古い文字','氷の碑の強さ'],mjol:['雷神の加護','雷の槌の強さ'],gold:['村の蓄え','はじめの金 +15'],life:['見張りの灯','守れる灯 +1'],spell:['巫女の祈り','矢の雨と氷結を早く、強く']},UM=10,UC=[40,70,110,160,220,290,370,460,560,680];
const Q=[['clr','{n}面を守りぬく',[1,3,6,10,16,24],1],['kill','船を{n}そう沈める',[60,200,500,1000,2000,3500],1],['pf','灯をへらさずに{n}面守る',[1,2,4,7,11,16],1],['bld','塔を{n}基たてる',[10,30,70,130,220,350],1],['l4','塔を最高段まで{n}回きたえる',[1,4,10,20,35,55],1],['early','波を{n}回早く呼ぶ',[3,10,25,50,80,120],1],['cast','祈りを{n}回つかう',[3,10,25,50,80,120],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,s:{},up:{},set:0,prog:[0,0,0],at:0,sp:1},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  star(i){return this.d.s[i]||0}
  next(){let i=0;while(i<NS&&this.star(i))i++;return Math.min(NS-1,i)}
  stars(){return Object.values(this.d.s).reduce((a,b)=>a+b,0)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;return true}return false}}
