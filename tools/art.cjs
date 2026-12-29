const {serve,open}=require('./shot.cjs'),fs=require('fs');(async()=>{const s=await serve('park-out',8766);const b=await open(),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));
await p.goto('http://localhost:8766/_art.html');await p.waitForFunction('window.done',null,{timeout:60000});
for(const[n,...a]of[['icon','icon',1024,1024,[7.2,4.6,4.4],[1.9,.15,-.5],26],['wide','wide',1920,1080,[5.5,8,8.5],[.4,0,-.4],34]]){const u=await p.evaluate(a=>art(...a),a);fs.writeFileSync('art-'+n+'.png',Buffer.from(u.split(',')[1],'base64'))}
await b.close();s.close()})();
