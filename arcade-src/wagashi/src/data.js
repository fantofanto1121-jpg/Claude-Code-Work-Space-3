import OR from './orders.json';
const P='arc:wagashi:';export {OR};
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SW=['金平糖','てまり飴','琥珀糖','いちご大福','桜餅','どら焼き','菊の練りきり','最中','水まんじゅう','おはぎ','お月見まんじゅう'];
export const SK=[{n:'桐の箱',d:'白木の軽い箱',p:0},{n:'黒漆の箱',d:'金の線を引いた塗り箱',p:400},{n:'朱塗りの箱',d:'祝いの席の赤い箱',p:800},{n:'竹の箱',d:'青竹を編んだ箱',p:1200},{n:'白磁の箱',d:'藍の模様の焼き物',p:1800},{n:'青磁の箱',d:'淡い緑の焼き物',p:2500},{n:'藍の箱',d:'藍色に白い小紋',p:3300},{n:'金箔の箱',d:'金箔を貼った箱',p:5000}];
export const SE=['春','夏','秋','冬'];
const Q=[['mg','{n}回くっつける',[60,150,350,700,1200,2000],1],['sc','1回で{n}点とる',[800,1500,2200,3000,4000,5000]],['ch','{n}連鎖する',[3,4,5,5,6,7]],['k6','菊の練りきりを{n}個作る',[1,4,10,20,35,55],1],['or','注文を{n}件かなえる',[2,6,12,20,28,38],1],['k8','水まんじゅうを{n}個作る',[1,2,5,10,16,24],1],['gm','{n}回遊ぶ',[1,4,10,20,35,55],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,or:0,mx:0,tool:{pick:2,shake:2,swap:2},set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=60}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=180;return true}return false}}
