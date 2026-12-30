const P='arc:jong:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SK=[{n:'翡翠',d:'淡い緑の背',p:0,c:'#2f8a63',f:'#fbf5e6'},{n:'紅玉',d:'深い赤の背',p:250,c:'#a3242c',f:'#fdf3e4'},{n:'瑠璃',d:'夜空の青',p:450,c:'#23539a',f:'#f7f5ee'},{n:'琥珀',d:'蜂蜜色に透ける背',p:750,c:'#d08a1f',f:'#fff6df'},{n:'紫檀',d:'磨いた木の背',p:1100,c:'#5a2c1e',f:'#f8ecd6'},{n:'墨',d:'白黒の静けさ',p:1600,c:'#22262b',f:'#f4f2ec'},{n:'桜',d:'春だけの薄紅',p:2300,c:'#e07f9b',f:'#fff4f2'},{n:'黄金',d:'宮殿の遊び道具',p:3400,c:'#d9a336',f:'#fff8e2'}];
export const SHN=['段丘','亀','菱','輪','双塔','橋','門','蝶','十字','波','花','城'];
export const SCN=[['そのまま','消えた所はあいたまま'],['下へ','上の牌が落ちてくる'],['左へ','右の牌が寄ってくる'],['真ん中へ','左右から寄ってくる'],['上下へ','上と下に分かれて寄る']];
export const NS=60;
const Q=[['clr','{n}面をとく',[2,5,10,18,28,40],1],['pair','{n}組をとる',[80,250,600,1200,2200,3600],1],['s3','星3つを{n}回とる',[1,3,6,10,16,25],1],['nh','ヒントなしで{n}面とく',[1,3,6,10,16,25],1],['sis','四川省を{n}面とく',[1,3,6,10,16,25],1],['cb','{n}組続けてすばやくとる',[4,6,8,10,12,15]],['day','今日の一面を{n}回とく',[1,2,3,5,8,12],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,s:{},hp:3,sf:3,set:0,prog:[0,0,0],at:0,day:'',op:{dim:1,time:1}},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  star(m,i){return this.d.s[m+i]||0}
  open(m){let i=0;while(i<NS&&this.star(m,i))i++;return Math.min(NS-1,i+2)}
  total(){return Object.values(this.d.s).reduce((a,b)=>a+b,0)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;return true}return false}}
