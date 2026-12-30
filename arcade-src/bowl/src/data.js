const P='arc:bowl:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
// h 曲がりやすさ
export const SK=[{n:'紅大理石',d:'まっすぐ転がる',p:0,h:.75},{n:'テラゾー',d:'少し曲がる',p:300,h:.88},{n:'群青',d:'よく曲がる',p:600,h:1.0},{n:'年輪',d:'やさしく曲がる',p:900,h:.82},{n:'翡翠',d:'奥でぐっと曲がる',p:1300,h:1.1},{n:'黒玉',d:'ほとんど曲がらない',p:1800,h:.5},{n:'白大理石',d:'よく曲がる',p:2500,h:1.05},{n:'紫雲',d:'大きく曲がる',p:3400,h:1.25}];
// 対戦の相手 e: ねらいのぶれ
export const CPU=[{n:'ロイ',d:'今日はじめての人',e:6.4},{n:'メイ',d:'週末だけ来る',e:5.4},{n:'トム',d:'力まかせに投げる',e:4.5},{n:'ベス',d:'食堂の看板娘',e:3.7},{n:'ジョー',d:'配達の帰りに一投',e:3.0},{n:'リンダ',d:'スペアがうまい',e:2.4},{n:'サム',d:'工場チームの主将',e:1.9},{n:'グレース',d:'静かに曲げる',e:1.4},{n:'フランク',d:'州の代表',e:1.0},{n:'キング',d:'この店の持ち主',e:.6}];
// スペアの練習: 残すピン(0〜9 = 1番〜10番)
export const DR=[[0],[4],[2],[6],[9],[0,1],[1,3],[2,5],[1,4],[5,9],[3,6],[2,9],[1,2],[0,2,5],[1,3,6],[2,5,9],[1,4,7],[1,3,4],[2,4,5],[3,4],[7,8],[2,6],[1,9],[4,6],[1,3,4,7],[0,1,3,6],[0,2,5,9],[2,4,5,8],[3,6,9],[6,9]];
const Q=[['st','ストライクを{n}回とる',[3,12,30,60,120,200],1],['sp','スペアを{n}回とる',[3,10,25,50,90,150],1],['tk','{n}回続けてストライク',[2,3,3,4,4,5]],['sc','1回で{n}点とる',[90,120,140,160,180,200]],['wn','対戦で{n}回勝つ',[1,3,6,10,15,22],1],['dr','スペア練習を{n}問とく',[3,8,16,28,40,60],1],['gm','{n}回さいごまで投げる',[1,4,10,20,35,55],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,cpu:0,dr:{},set:0,prog:[0,0,0],at:0,tut:0,hist:[]},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;return true}return false}}
