const {serve,open}=require('./shot.cjs');(async()=>{const s=await serve('park-out',8765);const b=await open(),p=await b.newPage({viewport:{width:390,height:780},deviceScaleFactor:2,hasTouch:false});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8765/');await p.waitForFunction('window.po&&document.querySelector("#load").hidden',null,{timeout:60000});await p.waitForTimeout(1500);await p.screenshot({path:'s-home.png'});
await p.click('#tosel');await p.waitForTimeout(500);await p.screenshot({path:'s-sel.png'});
await p.evaluate(()=>po.start(0));await p.waitForTimeout(1500);await p.screenshot({path:'s-game.png'});
// 実際に指(マウス)で引いて1面をクリアする
let n=0;while(n++<20){const r=await p.evaluate(()=>{const m=po.solve();if(!m||po.state.busy)return null;const c=po.cars()[m.car],f=po.state.pos[m.car];const at=q=>po.screen(c.h?q+.5-3:c.line-2.5,c.h?c.line-2.5:q+.5-3);return{a:at(f),b:at(m.to)}});if(!r)break;await p.mouse.move(...r.a);await p.mouse.down();await p.mouse.move(...r.b,{steps:8});await p.mouse.up();await p.waitForTimeout(400)}
await p.waitForSelector('#res:not([hidden])',{timeout:30000}).catch(()=>errs.push('no result'));await p.waitForTimeout(800);await p.screenshot({path:'s-res.png'});
await p.click('#list');await p.evaluate(()=>po.start(33));await p.waitForTimeout(2500);await p.click('#hint');await p.waitForTimeout(600);await p.screenshot({path:'s-hard.png'});
await p.click('#game .gear');await p.waitForTimeout(500);await p.screenshot({path:'s-set.png'});
console.log('moves',JSON.stringify(await p.evaluate(()=>po.state)),'errors',errs);await b.close();s.close()})();
