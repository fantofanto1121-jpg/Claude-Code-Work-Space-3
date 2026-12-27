 import {Pos,Game,fromUsi,toUsi} from './shogi.js';
const pf=(p,d)=>{if(!d)return 1;let n=0;for(const m of p.legal()){p.make(m);n+=pf(p,d-1);p.unmake()}return n};
const p=new Pos();for(const d of[1,2,3]){const t=Date.now();console.log(d,pf(p,d),Date.now()-t,'ms')} // 30 900 25470
const g=new Game();for(const u of '7g7f 3c3d 8h2b+ 3a2b B*4e'.split(' ')){g.push(fromUsi(u))}console.log(g.names.join(' '));
const k=g.pos.key();const q=g.pos.clone();q.rehash();console.log(k===q.key());
// 千日手
const s=new Game();let r;for(let i=0;i<4&&!r;i++)for(const u of ['2h3h','8b7b','3h2h','7b8b']){s.push(fromUsi(u));r=s.result();if(r)break}console.log(r,s.moves.length);
// 頭金の詰み
const m=new Pos();m.b.fill(0);m.b[4]=-8;m.b[76]=8;m.b[22]=1;m.h[0][7]=1;m.rehash();m.make(fromUsi('G*5b'));console.log('mate',m.isMate());
// 打ち歩詰め
const w=new Pos();w.b.fill(0);w.b[0]=-8;w.b[1]=-3;w.b[76]=8;w.b[19]=7;w.b[10]=0;w.h[0][1]=1;w.b[9]=0;w.rehash();console.log('uchifu legal?',w.legal().some(x=>toUsi(x)==='P*9b'));
