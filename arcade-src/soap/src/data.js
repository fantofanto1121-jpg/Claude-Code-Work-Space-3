const P='arc:soap:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const LAST=100,COL=['#e0506c','#f2923a','#f4d440','#4cb06a','#3a92d4','#9068cc','#7a4a30','#3c3c46'];
export const SK=[{n:'水色のタイル',d:'朝の光と葉の影',p:0},{n:'ひのきの板',d:'木の香りの浴室',p:400},{n:'大理石',d:'水滴ののこる石',p:900},{n:'深緑のタイル',d:'六角をしきつめた床',p:1600}];
export const TOOL=[{k:'ws',n:'流す',c:80,h:'流す山をえらぶ'},{k:'mo',n:'動かす',c:60,h:'動かす山をえらぶ'},{k:'sw',n:'とりかえ',c:50}];
export const today=()=>{const t=new Date();return t.getFullYear()*10000+(t.getMonth()+1)*100+t.getDate()};
const Q=[['cl','{n}個を泡にする',[60,150,300,500,800,1200],1],['lv','{n}面クリア',[2,3,4,5,6,8],1],['bg','一度に{n}個を泡にする',[12,14,15,16,18,20]],['ch','1手で{n}回続けて泡にする',[2,2,3,3,4,4]],['nt','道具なしで{n}面クリア',[1,2,3,4,5,6],1],['un','木のふたを{n}つ開ける',[1,3,5,8,12,16],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,lv:1,cr:{},ws:2,mo:2,sw:2,end:0,day:0,tut:0,try:0,set:0,prog:[0,0,0],at:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.d.lv-1;st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;for(const t of TOOL)this.d[t.k]++;return true}return false}}
