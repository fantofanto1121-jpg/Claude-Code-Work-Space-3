const P='arc:tall:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const LAST=40,SK=[{n:'赤れんが',d:'屋上に水のタンク',p:0},{n:'ガラス',d:'最上階はヘリポート',p:300},{n:'アール・デコ',d:'緑と金の尖塔',p:800},{n:'木の楼閣',d:'瓦と提灯の天守',p:1500}];
const Q=[['fl','合わせて{n}階積む',[40,100,200,400,700,1000],1],['pf','ぴったりを{n}回',[10,25,50,100,160,240],1],['cb','続けて{n}回ぴったり',[3,4,5,6,8,10]],['hi','1回で{n}階まで積む',[12,20,30,40,55,70]],['pp','1回で住人{n}人',[40,80,120,180,260,360]],['od','注文を{n}件こなす',[2,3,4,5,6,8],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,hi:0,pop:0,lv:1,cr:{},fl:0,tut:0,set:0,prog:[0,0,0],at:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.d.hi;st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=200;return true}return false}}
