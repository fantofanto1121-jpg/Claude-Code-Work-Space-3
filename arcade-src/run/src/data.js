// 成長と記録
const P='arc:run:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const CH=[{id:'c0',n:'カイ',d:'配達員',p:0,m:1},{id:'c1',n:'ミナ',d:'スケーター',p:600,m:0},{id:'c2',n:'レオ',d:'パルクール選手',p:1400,m:1},{id:'c3',n:'サラ',d:'陸上選手',p:2400,m:0},{id:'c4',n:'ダン',d:'バイク便',p:3800,m:1},{id:'c5',n:'ノア',d:'正体不明',p:6000,m:1}];
export const PW={magnet:{n:'マグネット',d:'近くのコインを引き寄せる',t:[8,10,12,15,18,22],c:'#e2432e'},double:{n:'得点2倍',d:'得点が2倍になる',t:[8,10,12,15,18,22],c:'#f0a92a'},shoes:{n:'スプリングシューズ',d:'バスの屋根まで跳べる',t:[8,10,12,15,18,22],c:'#2f9e6b'},drone:{n:'ドローン',d:'上空を飛んでコインを集める',t:[6,7,8,9.5,11,13],c:'#2f7fd6'}};
export const COST=[250,700,1500,3000,5500],BOARD=150;
const M=[['dist','1回で{n}m走る',[300,600,900,1300,1800,2500]],['coin','1回でコインを{n}枚集める',[40,80,130,200,300,420]],['near','ギリギリ回避を{n}回',[5,12,20,35,50,80],1],['roof','車の屋根を合計{n}m走る',[60,150,300,500,800,1200],1],['wall','壁を合計{n}m走る',[30,70,140,220,350,500],1],['jump','{n}回ジャンプ',[20,45,80,120,180,250],1],['slide','{n}回スライディング',[12,30,55,90,140,200],1],['power','アイテムを{n}個取る',[3,7,12,20,30,45],1],['combo','連続回避を{n}まで伸ばす',[3,5,7,9,12,15]],['score','1回で{n}点を取る',[1500,4000,9000,20000,40000,80000]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:['c0'],ch:'c0',lv:{magnet:0,double:0,shoes:0,drone:0},boards:3,set:0,prog:[0,0,0],runs:0,far:0,day:'',let:0,at:0},st.get('save',{}));}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  get mult(){return Math.min(30,this.d.set+1)}
  missions(){const s=this.d.set;return[0,1,2].map(i=>{const m=M[(s*3+i*(1+s%3)+i*2+s)%M.length],lv=Math.min(5,Math.floor(s/3)),n=m[2][lv];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}}).filter((m,i,a)=>a.findIndex(x=>x.k===m.k)===i||(m.k=m.k,true))}
  // 走っている間の値を渡す。達成した物を返す
  track(run){const out=[];this.missions().forEach((m,i)=>{if(m.done)return;const v=run[m.k]||0,old=this.d.prog[i];if(m.sum){const add=v-(run['_'+i]||0);run['_'+i]=v;this.d.prog[i]+=add}else this.d.prog[i]=Math.max(old,v);if(this.d.prog[i]>=m.n){out.push(m.t);this.d.coins+=60+this.d.set*10}});return out}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=200;return true}return false}
  daily(){const t=new Date().toLocaleDateString('sv');if(this.d.day!==t){this.d.day=t;this.d.let=0}return this.d.let}}
