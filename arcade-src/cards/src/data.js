const P='arc:cards:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const BK=[{n:'一等車',d:'緑の客車に金の青海波',p:0},{n:'王冠',d:'食堂車の献立表の柄',p:200},{n:'青磁',d:'寝台車のタイル',p:350},{n:'矢羽根',d:'車掌の袖章',p:600},{n:'寄せ木',d:'展望車の床',p:900},{n:'歯車',d:'機関室の壁',p:1300},{n:'三日月',d:'真夜中の星図',p:1800},{n:'孔雀',d:'貴賓室の壁紙',p:2600}];
// 8つの路線。3勝ごとに次の駅へ進み、窓の景色が変わる
export const SC=['月夜の海','雪の山脈','都の夜景','極光の原野','砂漠の夕暮れ','桜の里','霧の湖','ラベンダーの丘'];
export const GM={kl1:{k:'kl',n:'クロンダイク',s:'1枚めくり',c:40,o:{d:1},sd:'k1'},kl3:{k:'kl',n:'クロンダイク',s:'3枚めくり',c:70,o:{d:3},sd:'k3'},fc:{k:'fc',n:'フリーセル',s:'',c:60,o:{},sd:'fc'},sp1:{k:'sp',n:'スパイダー',s:'1種類',c:60,o:{suits:1}},sp2:{k:'sp',n:'スパイダー',s:'2種類',c:120,o:{suits:2}},sp4:{k:'sp',n:'スパイダー',s:'4種類',c:220,o:{suits:4}}};
const Q=[['win','{n}回勝つ',[1,2,3,4,6,8]],['kl','クロンダイクで{n}回勝つ',[1,2,2,3,4,5]],['up','札を{n}枚、組札にのせる',[30,80,150,260,400,600]],['nou','「もどす」を使わずに{n}回勝つ',[1,1,2,2,3,4]],['fc','フリーセルで{n}回勝つ',[1,1,2,2,3,4]],['day','今日の一局に{n}回勝つ',[1,1,2,3,4,5]],['sp','スパイダーで{n}回勝つ',[1,1,1,2,2,3]],['quick','5分以内に{n}回勝つ',[1,1,2,2,3,4]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,w:{},p:{},t:{},run:0,mrun:0,scn:-1,day:'',days:0,set:0,prog:[0,0,0],at:0,kl:'kl1',sp:'sp1',cur:null,op:{big:1,four:0,auto:0,left:0,time:1}},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  get stop(){return Math.min(SC.length-1,this.d.best/3|0)}
  get scene(){return this.d.scn>=0?this.d.scn:(this.d.best/3|0)%SC.length}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,t:m[1].replace('{n}',n),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]+=v;if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;return true}return false}}
