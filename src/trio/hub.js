// ---- ゲーム一覧
const Play=null,GS=[['shogi','将棋','次の一手'],['reversi','リバーシ',''],['chess','チェス',''],['go','囲碁','9・13・19路']];
let rates=null,hinv={},unH=null;
const hn=g=>(hinv[g]||[]).length;
V.home=()=>{
  if(me&&!unH){net.hubStats().then(r=>{rates=r;if(cur==='home'||cur==='account')draw()}).catch(()=>{});unH=net.hubInvites(l=>{const n=GS.find(([g])=>(l[g]||[]).some(x=>!(hinv[g]||[]).some(y=>y.id===x.id)));hinv=l;if(n){const x=l[n[0]].at(-1);toast(`${x.names[x.players.indexOf(x.host)]}さんから${n[1]}の申し込みです`)}refresh('home')})}
  const pend=friends.filter(f=>f.status==='pending'&&!f.mine).length;
  return h(`<div class="top"><div class="logo"><h1>${U.title}</h1></div><button class="chip" data-go="account">${avP(me)}<div><b>${esc(me.username)}</b><span>プロフィール</span></div></button></div>
  <nav class="games">${GS.map(([g,t,s])=>`<a href="${g}/${hn(g)?'#friends':''}"><img src="${g}/img/icon-512.png" alt="" width="256" height="256"><div><b>${t}</b><small class="num">${rates?grade(rates[g].rating):''}</small></div>${hn(g)?`<i class="badge">対局の申し込み ${hn(g)}件</i>`:''}</a>`).join('')}<button data-go="friends" class="wide2"><b>フレンド${pend?`<i class="badge">${pend}</i>`:''}</b><span>どのゲームでも共通です</span></button></nav>`,'home hub')};
const fr0=V.friends;V.friends=()=>{const e=fr0();
  // 段級位はゲームごとに違うので、ここではオンラインかどうかだけ出す
  const fix=()=>$$('[data-r]',e).forEach(x=>{const t=x.textContent.startsWith('オンライン')?'オンライン':'';if(x.textContent!==t)x.textContent=t});new MutationObserver(fix).observe(e,{childList:true,subtree:true,characterData:true});
  const st=new MutationObserver(()=>$$('#fr .g small',e).forEach(x=>x.remove()));st.observe($('#fr',e)||e,{childList:true,subtree:true});return e};
V.invite=uid=>{if(!uid){setTimeout(back);return h('')}return page('対局を申し込む',`<p>相手　<b>${esc(names[uid]||'')}</b></p><h3>ゲームを選ぶ</h3><nav class="games in">${GS.map(([g,t])=>`<a href="${g}/#i=${uid}"><img src="${g}/img/icon-512.png" alt=""><div><b>${t}</b></div></a>`).join('')}</nav>`)};
const ac0=V.account;V.account=()=>{const e=ac0();const p=$('.prof',e);if(p&&rates)p.outerHTML=`<div class="list">${GS.map(([g,t])=>{const r=rates[g];return `<div><img class="av" src="${g}/img/icon-192.png" alt=""><div class="g"><b>${t}</b><small class="num">${grade(r.rating)}　${r.wins}勝${r.losses}敗${r.draws?r.draws+'分':''}</small></div><div class="rate num">${r.rating}</div></div>`}).join('')}</div>`;else if(p)p.outerHTML='<p class="note">読み込んでいます</p>';const f=document.createElement('div');f.className='foot';f.innerHTML='<button data-go="credits">素材とライセンス</button>';$('.sub',e)?.append(f);return e};
PARENT.credits='account';
V.credits=()=>page('素材とライセンス',`<p class="note" style="margin-bottom:18px">すべて商用利用が認められている素材です。くわしい出典は、ゲームごとのページにあります。</p><div class="list">${GS.map(([g,t])=>`<div><div class="g"><b>${t}</b></div><a href="${g}/LICENSES.txt" style="color:var(--wood)">出典を見る</a></div>`).join('')}</div>`);
// ログアウトしたら見張りを止める
const go0=go;const stopHub=()=>{unH?.();unH=null;rates=null;hinv={}};
