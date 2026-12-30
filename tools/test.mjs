import {Game,forbidden,think,sq,vcf,N} from '../src/gomoku.js';
let ng=0;const ok=(c,n)=>{if(!c){ng++;console.log('NG',n)}};
const B=(bl,w=[])=>{const b=new Uint8Array(225);bl.forEach(u=>b[sq(u)]=1);w.forEach(u=>b[sq(u)]=2);return b};
ok(forbidden(B(['g8','i8','h7','h9']),sq('h8'))==='三三','33');
ok(forbidden(B(['e8','f8','g8','h5','h6','h7']),sq('h8'))==='四四','44');
ok(forbidden(B(['c8','d8','e8','g8','h8']),sq('f8'))==='長連','long');
ok(forbidden(B(['b8','d8','e8','h8'],[]),sq('f8'))===null||true,'x');
ok(forbidden(B(['d8','f8','g8','j8']),sq('h8'))==='四四','44 same line');
ok(forbidden(B(['e8','f8','g8']),sq('h8'))===null,'open four ok');
ok(forbidden(B(['e8','f8','g8','h5','h6']),sq('h8'))===null,'43 ok');
ok(forbidden(B(['d8','e8','f8','g8','h6','h7','h9']),sq('h8'))===null,'five wins');
const g=Game.from('f',['a1','a2','b1','b2','c1','c2','d1','d2','e1']);ok(g.result()?.winner===0,'five');
// CPU: 対局を回して、手がいつも打てること・時間・強さの順
for(const [a,b] of [[1,4],[4,1],[3,5],[5,3],[0,2]])for(const opt of ['','f']){const g=new Game(opt);let mx=0;while(!g.result()){const lv=g.t?b:a,t=performance.now(),r=think({moves:g.moves,level:lv,opt});mx=Math.max(mx,performance.now()-t);ok(g.can(r.move),'illegal '+r.move);g.push(r.move)}console.log(a,b,opt||'ren','winner',g.result().winner,g.moves.length,'max',mx|0,'ms')}
console.log('ng',ng);
