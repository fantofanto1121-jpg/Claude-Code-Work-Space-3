const P='arc:io:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SK=[{n:'ジャングル',d:'樹上の狩人',p:0},{n:'サンゴ',d:'赤と黒の警告色',p:300},{n:'ダイヤ',d:'砂に潜む',p:600},{n:'ニシキ',d:'黒と金のまだら',p:1000},{n:'青の毒牙',d:'島に住む幻の色',p:1600},{n:'マンバ',d:'最速の黒',p:2400},{n:'アルビノ',d:'白と黄のまだら',p:3400},{n:'紅蓮',d:'燃える鱗',p:4800},{n:'黒曜',d:'金の輪をまとう王',p:7000},{n:'黄金',d:'遺跡の守り神',p:12000}];
export const PW={magnet:{n:'磁石',d:'まわりのえさを引き寄せる',t:[7,9,11,13,16,20],c:'#d8452f'},wind:{n:'疾風',d:'小さくならずに加速できる',t:[6,7.5,9,11,13,16],c:'#3f8fc4'},twice:{n:'大食い',d:'食べた分の成長が2倍になる',t:[8,10,12,15,18,22],c:'#e2a02b'},guard:{n:'鉄の鱗',d:'ぶつかっても1回だけ助かる',t:[14,18,22,28,35,45],c:'#8d99a6'}};
export const COST=[250,700,1500,3000,5500];
export const NAMES=['スナアラシ','ハブマル','クロガネ','アオダイ','ミズチ','ヤマカガ','オロチ','キバ','シマヘビ','トグロ','ガラガラ','コブラン','ヒバカリ','ウロコ','サイドワ','ツチノコ','ナーガ','バジリ','パイソン','アナコン','ドクガ','ハヤテ','サソリ','ジャララ','ニシキ','カゲロウ','ルビー','モグラ','デューン','ファング','ザラメ','ゲンブ'];
const M=[['eat','えさを{n}個食べる',[80,200,400,800,1400,2200],1],['kill','{n}匹倒す',[3,8,15,28,45,70],1],['size','1回で大きさ{n}になる',[80,200,450,800,1300,2000]],['rat','ネズミを{n}匹捕まえる',[2,5,10,18,30,50],1],['graze','かすめを{n}回',[5,15,30,60,100,160],1],['vase','壺を{n}個割る',[3,8,16,28,45,70],1],['time','1回で{n}秒生き残る',[60,120,180,270,360,480]],['multi','1回で{n}匹倒す',[2,4,7,11,16,22]],['rank','1位を合計{n}秒守る',[10,30,60,120,200,300],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,lv:{magnet:0,wind:0,twice:0,guard:0},set:0,prog:[0,0,0],wins:0,at:0},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  get start(){return 10+Math.min(60,this.d.set*4)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%M.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%M.length)}return u.map((j,i)=>{const m=M[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  track(run){const out=[];this.missions().forEach((m,i)=>{if(m.done)return;const v=run[m.k]||0;if(m.sum){this.d.prog[i]+=v-(run['_'+i]||0);run['_'+i]=v}else this.d.prog[i]=Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){out.push(m.t);this.d.coins+=60+this.d.set*10}});return out}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=200;return true}return false}}
