const P='arc:mine:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
// 坑道: 名前、鉱石の色、岩の色、最初の費用、1段ごとの伸び、1往復の売上、往復の秒数
export const LV=[{n:'石炭',c:'#2a2d33',r:'#b08a68',p:4,g:1.07,v:1,t:.8,m:.25},{n:'銅',c:'#d0703a',r:'#a87a5c',p:60,g:1.15,v:40,t:2,m:.8},{n:'鉄',c:'#8c5a48',r:'#8e6a5a',p:720,g:1.14,v:360,t:4,m:.6},{n:'銀',c:'#dfe6ec',r:'#7c7c86',p:8640,g:1.13,v:2520,t:7,m:1},{n:'金',c:'#e8a018',r:'#86705a',p:103680,g:1.12,v:26000,t:12,m:1},{n:'翠玉',c:'#1fc27a',r:'#5a7468',p:1000000,g:1.11,v:170000,t:18,m:.3,x:1},{n:'紅玉',c:'#e02244',r:'#7a5458',p:9000000,g:1.10,v:1000000,t:26,m:.3,x:1},{n:'蒼玉',c:'#2f6ce8',r:'#56607c',p:85000000,g:1.09,v:6500000,t:38,m:.3,x:1},{n:'紫水晶',c:'#a24be0',r:'#62507a',p:850000000,g:1.08,v:42000000,t:55,m:.3,x:1},{n:'金剛石',c:'#d8f4ff',r:'#4a5468',p:9000000000,g:1.07,v:300000000,t:80,m:.5,x:1}];
// 現場監督: 一度やとうと、その坑道は自動で回り続ける
export const BOSS=[1e3,12e3,8e4,4e5,1.2e6,8e6,6e7,4e8,4e9,4e10];
export const MS=[10,25,50,75,100,150,200,250,300,400,500,600,700,800,900,1000];
export const LAMP=[{n:'石油ランプ',d:'坑道を照らす、いつもの明かり',p:0,c:'#ffb45a'},{n:'白熱灯',d:'たたいたときの稼ぎが1.5倍',p:500,c:'#ffe2b0',k:'tap'},{n:'緑の坑内灯',d:'光る鉱脈が見つかりやすい',p:1200,c:'#8af0a0',k:'vein'},{n:'青いアーク灯',d:'留守中の稼ぎが1.5倍',p:2400,c:'#8ac4ff',k:'away'},{n:'赤い警告灯',d:'発破の時間が5秒長い',p:4000,c:'#ff8a70',k:'blast'},{n:'黄金の灯',d:'すべての稼ぎが1.3倍',p:7500,c:'#ffd860',k:'all'}];
export const U_=[['万',1e4],['億',1e8],['兆',1e12],['京',1e16],['垓',1e20],['秭',1e24],['穣',1e28],['溝',1e32],['澗',1e36]];
// 日本の桁で読む
export const N=v=>{if(!isFinite(v))return'--';if(v<1e4)return v<10&&v%1>.05?v.toFixed(1):Math.floor(v).toLocaleString();let u=U_[0];for(const q of U_)if(v>=q[1])u=q;const x=v/u[1];return(x>=1e4?Math.floor(x).toLocaleString():x>=100?Math.floor(x):+(Math.floor(x*(x>=10?10:100))/(x>=10?10:100)).toFixed(2))+u[0]};
export const costN=(i,l,n)=>{const L=LV[i];return L.p*Math.pow(L.g,l)*(Math.pow(L.g,n)-1)/(L.g-1)};
export const maxN=(i,l,m)=>{const L=LV[i];return Math.max(0,Math.floor(Math.log(m*(L.g-1)/(L.p*Math.pow(L.g,l))+1)/Math.log(L.g)+1e-9))};
export const mile=l=>MS.reduce((a,m)=>a*(l>=m?(m===10?1.5:2):1),1);
export const goldFor=t=>Math.floor(Math.pow(t/3e9,.36)*10);
const Q=[['tap','{n}回たたく',[60,200,500,1000,2000,4000],1],['lvl','坑道の段を合計{n}上げる',[30,90,200,400,700,1200],1],['vein','光る鉱脈を{n}回掘る',[2,6,14,28,50,90],1],['open','坑道を{n}本開く',[2,4,5,6,8,10]],['blast','発破を{n}回かける',[1,4,10,20,40,80],1],['boss','監督を{n}人やとう',[1,3,4,5,7,9]],['top','1つの坑道を{n}段にする',[25,50,75,100,150,200]],['move','山を{n}回移る',[1,1,2,3,5,8],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,cash:0,tot:0,life:0,lv:LV.map((_,i)=>i?0:1),bs:LV.map(()=>0),ph:LV.map(()=>0),gold:0,mv:0,fuse:0,set:0,prog:[0,0,0],at:0,seen:0},st.get('save',{}));if(!this.d.lv)this.d.lv=LV.map((_,i)=>i?0:1)}
  write(){this.d.at=Date.now();this.d.seen=Date.now();st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  // 数えるものは増えた分だけ、到達するものは今の値を渡す
  add(k,v){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=60+this.d.set*10}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=200;return true}return false}}
