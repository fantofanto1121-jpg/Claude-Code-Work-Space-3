const P='arc:bolt:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const LAST=100,COL=['#d8382c','#2f78c8','#f2c12c','#2f9a5a','#e87a24','#7a4cb8','#f0ece0','#2a2c34'];
export const SK=[{n:'かばの合板',d:'明るい木の作業台',p:0},{n:'青図',d:'線を引いた設計図の上',p:400},{n:'しま鋼板',d:'工場の床の鉄板',p:900},{n:'赤茶の革',d:'道具箱の内ばり',p:1600}];
export const TOOL=[{k:'hl',n:'穴を足す',c:80},{k:'bx',n:'箱を足す',c:120},{k:'un',n:'もどす',c:40}];
export const today=()=>{const t=new Date();return t.getFullYear()*10000+(t.getMonth()+1)*100+t.getDate()};
const Q=[['bo','箱を{n}個満たす',[10,30,60,100,160,240],1],['lv','{n}台ばらす',[2,3,4,5,6,8],1],['pl','板を{n}枚落とす',[15,40,80,140,200,300],1],['ch','続けて{n}本を箱に入れる',[5,7,9,11,13,15]],['nt','道具なしで{n}台ばらす',[1,2,3,4,5,6],1],['zr','予備の穴を2つまでで{n}台ばらす',[1,1,2,2,3,4],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,lv:1,cr:{},hl:2,bx:1,un:3,day:0,tut:0,set:0,prog:[0,0,0],at:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.d.lv-1;st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;for(const t of TOOL)this.d[t.k]++;return true}return false}}
