const P='arc:drive:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SK=[{n:'ロッソ',d:'小さくて軽い赤いクーペ',p:0,m:'p0',c:'#c8241c',s:{top:0,acc:.6,han:.6,tb:0}},{n:'ソレイユ',d:'屋根のない海岸の車',p:600,m:'p1',c:'#2f8f9a',s:{top:1.5,acc:1,han:.6,tb:.01}},{n:'グラベル',d:'曲がりに強いラリー車',p:1500,m:'p2',c:'#1f52a8',s:{top:2,acc:1.6,han:2.4,tb:.005}},{n:'バイソン',d:'加速が自慢の大排気量',p:3000,m:'p3',c:'#d88a18',s:{top:4.5,acc:3,han:.2,tb:.01}},{n:'モナーク',d:'100年近く前の古典車。ターボがたまりやすい',p:4500,m:'p5',c:'#24406a',s:{top:3.5,acc:1.8,han:1.2,tb:.045}},{n:'ファルコ',d:'いちばん速い',p:8000,m:'p4',c:'#e8b81c',s:{top:8,acc:3,han:2.2,tb:.02}}];
export const UP=[{k:'top',n:'エンジン',d:'最高速が上がる',max:6},{k:'acc',n:'加速',d:'早く速度がのる',max:6},{k:'han',n:'タイヤ',d:'すばやく車線を変える',max:6},{k:'tb',n:'ターボ',d:'追いこしで多くたまる',max:6}];
export const upc=l=>l>=6?undefined:[120,280,600,1200,2200,3800][l];
const Q=[['km','あわせて{n}km走る',[5,15,40,80,150,250],1],['ps','{n}台追いこす',[40,150,400,900,1600,2500],1],['cb','すれすれを{n}連続',[3,6,9,13,18,25]],['ds','1回で{n}km走る',[2,3,4,6,8,10]],['cn','道のコインを{n}枚とる',[30,100,250,500,900,1500],1],['tu','ターボを{n}回使う',[3,10,25,50,90,150],1],['sp','時速{n}kmを出す',[190,220,250,280,310,330]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,up:{top:0,acc:0,han:0,tb:0},tot:0,set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?+(this.d.prog[i]+v).toFixed(2):Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=250;return true}return false}}
