const P='arc:hole:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
// 穴の縁。c:縁の色、c2:差し色、k:形
export const SK=[{n:'さざ波',d:'港の青を写した縁',p:0,c:'#1f7fb0',c2:'#e9f6fa',k:0},{n:'オレンジ',d:'輪切りの果実',p:300,c:'#f08a1c',c2:'#fff1d0',k:1},{n:'絵皿',d:'手描きの青い模様皿',p:600,c:'#f4f1e6',c2:'#1f4f9a',k:2},{n:'羅針盤',d:'真ちゅうの目盛り',p:1000,c:'#b8862e',c2:'#2a2018',k:3},{n:'ひまわり',d:'夏の花びら',p:1500,c:'#f5bd1f',c2:'#8a4a12',k:4},{n:'ステンドグラス',d:'教会の光',p:2200,c:'#7a3a9a',c2:'#f2c84a',k:5},{n:'日時計',d:'黒曜石と金の針',p:3000,c:'#23202a',c2:'#e8b84a',k:6},{n:'大渦',d:'水しぶきの立つ渦',p:4200,c:'#0f5a6e',c2:'#d6f6f2',k:7}];
export const UP={size:['はじめの大きさ','少し大きい穴から始まる',l=>`+${l*4}%`],fast:['足の速さ','動く速さが上がる',l=>`+${l*3}%`],coin:['コイン','もらえるコインが増える',l=>`+${l*12}%`],pull:['引きこむ力','縁の近くの物が落ちやすい',l=>`+${l*5}%`]},COST=[150,350,700,1200,2000];
export const NAMES=['LUCA','マリーナ','NOAH','そら','ELENA','タコ船長','ANTONIO','ミナト','SOFIA','ジョルノ','KAI','ナギ','BIANCA','オリーブ','ROCCO','カモメ','EMMA','レモン屋','MARCO','うみねこ'];
const Q=[['pt','1試合で{n}点とる',[400,900,1500,2200,3000,4000]],['eat','物を{n}個のみこむ',[150,400,800,1500,2500,4000],1],['ko','ほかの穴を{n}回のみこむ',[2,5,10,18,30,50],1],['win','対戦で{n}回1位になる',[1,2,3,4,6,8],1],['man','人を{n}人のみこむ',[20,50,90,150,240,360],1],['house','建物を{n}軒のみこむ',[4,12,25,45,70,110],1],['pct','ひとりじめで町の{n}%をのみこむ',[30,45,60,70,80,90]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,pct:0,own:[0],sk:0,up:{size:0,fast:0,coin:0,pull:0},set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=60}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=200;return true}return false}}
