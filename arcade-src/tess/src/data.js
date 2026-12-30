import PIC from './pics.json';export {PIC};
const P='arc:tess:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const COL={k:'#2e2622',r:'#b23a28',o:'#d67a30',y:'#e2b144',g:'#6c8c3c',t:'#3c9a90',b:'#3c6ea8',w:'#f2e9d6',p:'#7c4c7c',n:'#8a5836',s:'#9c988e',d:'#1f3a5c'};
export const ROOM=['門の間','中庭','食堂','書庫','浴場','大広間'];// 7枚ずつ
export const SK=[{n:'青灰の石',d:'川原の石',p:0,c:'#6f7c88'},{n:'黒曜石',d:'火山のガラス',p:200,c:'#3a3640'},{n:'赤い斑岩',d:'皇帝の石',p:400,c:'#8a3a3a'},{n:'緑の蛇紋岩',d:'深い緑のつや',p:700,c:'#3f6e58'},{n:'瑠璃',d:'遠くの山から来た青',p:1100,c:'#2c4a9a'},{n:'金の石',d:'金箔をはさんだガラス',p:2000,c:'#c89a30'}];
const Q=[['pc','絵を{n}枚仕上げる',[1,4,10,18,28,42],1],['or','文様を{n}枚仕上げる',[1,3,8,16,30,50],1],['st','石を{n}個置く',[60,300,900,2000,4000,7000],1],['nh','ヒントなしで{n}枚仕上げる',[1,4,10,20,35,55],1],['fa','{n}秒以内に仕上げる',[90,80,70,60,50,45]],['ln','列を{n}本そろえる',[20,80,200,500,1000,1800],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,ok:{},orn:0,sz:10,hint:3,cur:null,ax:1,set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.score();st.set('save',this.d)}
  score(){let s=0;for(const i in this.d.ok)s+=100+(PIC[i].g.length>10?150:PIC[i].g.length>7?50:0)+(this.d.ok[i].h?0:50);return s+this.d.orn*60}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))],inv=m[0]==='fa';return{k:m[0],n:inv?1:n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(inv?1:n,this.d.prog[i]),done:this.d.prog[i]>=(inv?1:n),lim:n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;if(k==='fa'){if(v<=m.lim)this.d.prog[i]=1}else this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;this.d.hint+=2;return true}return false}}
