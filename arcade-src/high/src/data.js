const P='arc:high:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SK=[{n:'孔雀の青',d:'金の放射線を引いた卓',p:0},{n:'葡萄酒',d:'深い赤の卓',p:400},{n:'常緑',d:'落ちついた緑の卓',p:900},{n:'黒曜石',d:'黒と銀の卓',p:1600}];
export const WHO=['あなた','男爵','夫人','教授'],LV=['やさしい','ふつう','つよい'];
export const RULE=[['e8','8切り','8を出すと場が流れて、続けて出せる'],['rv','革命','同じ数字4枚で、強さが逆になる'],['seq','階段','同じ柄の続き数字を3枚以上まとめて出せる'],['lk','しばり','同じ柄が続くと、その柄しか出せない'],['mk','都落ち','大富豪が1位になれないと、大貧民に落ちる']];
const Q=[['p1','{n}回1位であがる',[1,3,6,10,15,20],1],['e8','8切りを{n}回',[3,6,10,15,20,30],1],['rv','革命を{n}回',[1,1,2,3,4,5],1],['mt','{n}試合で優勝',[1,2,3,4,5,6],1],['sq','階段を{n}回出す',[1,3,5,8,12,16],1],['pt','1試合で{n}点とる',[8,10,12,15,17,20]]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,win:0,mat:0,tyc:0,lv:0,rule:{e8:true,rv:true,seq:true,lk:true,mk:true},tut:0,set:0,prog:[0,0,0],at:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.d.win;st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=200;return true}return false}}
