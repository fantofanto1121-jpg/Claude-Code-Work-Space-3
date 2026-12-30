import L from './lv.json';export const LV=L.lv,EX=L.ex,LAST=L.lv.length;
const P='arc:metro:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const COL=['#e0342c','#1f6fc4','#2f9a4a','#f08a1c','#7a3f9c','#14a3a8','#f2c81c','#e8659c','#7a5232','#8cc63f'],LET='ABCDEFGHIJ';
export const TILE=['t0','t1','t2','apt','office','park','pond','plaza','school','church','market','parking','court','farm'];
export const SK=[{n:'通勤電車',d:'毎日の足',p:0},{n:'路面電車',d:'街角を曲がる小さな車両',p:300},{n:'特急',d:'先のとがった流線形',p:700},{n:'蒸気機関車',d:'煙をはいて走る',p:1300},{n:'夜行列車',d:'青い寝台車',p:2200}];
export const AREA=[...new Set(LV.map(l=>l[0]))].map((n,i)=>({n,name:['下町','川ぞい','住宅街','駅前','新都心','湾岸'][i],a:LV.findIndex(l=>l[0]===n)+1,b:LV.length-[...LV].reverse().findIndex(l=>l[0]===n)}));
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 向きと色を変えて、同じ問題に見えないようにする
export function turn(n,L,R){const k=Math.floor(R()*8),f=c=>{let x=c%n,y=Math.floor(c/n);if(k&1)x=n-1-x;if(k&2)y=n-1-y;if(k&4)[x,y]=[y,x];return y*n+x};const o=L.map(p=>p.map(f));for(let i=o.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
const Q=[['cl','路線図を{n}枚仕上げる',[2,8,20,40,60,90],1],['ln','{n}本の線をつなぐ',[10,50,150,300,500,800],1],['pf','引き直しなしで{n}枚',[1,3,8,15,25,40],1],['nh','ヒントなしで{n}枚',[2,6,15,30,45,60],1],['tm','3分勝負で{n}枚',[2,4,6,8,10,12]],['da','今日の路線を{n}回',[1,2,3,5,7,10],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,lv:1,cr:{},hint:3,day:'',days:0,tm:0,set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.score();st.set('save',this.d)}
  score(){return(this.d.lv-1)*100+Object.keys(this.d.cr).length*40+this.d.tm*50+this.d.days*30}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;this.d.hint+=2;return true}return false}}
export const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
