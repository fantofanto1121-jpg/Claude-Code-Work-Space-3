const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],G=JSON.parse($('#d').textContent);
// ギアドラフトの招待リンクは、サイトの先頭に ?room= が付いて届く
{const r=new URLSearchParams(location.search).get('room')||'';if(location.pathname==='/'&&/^\d{4}[a-z0-9]{6}$/.test(r))location.replace('/play/gear/?room='+r)}
const toast=t=>{$('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.role='status';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2200)};
// 大きな絵
const R=$('.reel');
if(R){const b=$$('.pick button');let k=0;
  R.addEventListener('scroll',()=>{const n=Math.round(R.scrollLeft/R.clientWidth);if(n!==k){k=n;b.forEach((x,i)=>x.setAttribute('aria-current',i===k))}},{passive:true});
  b.forEach((x,i)=>x.onclick=()=>R.scrollTo({left:i*R.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}))}
// さがす
const D=$('dialog'),I=D.querySelector('input'),H=D.querySelector('.hits'),chips=[...D.querySelectorAll('.chips button')];let cat='';
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・]/g,'');
const find=()=>{const q=norm(I.value),l=G.filter(g=>(!cat||g.k.includes(cat))&&norm(g.name+g.sub+g.words).includes(q));
  H.replaceChildren(...l.map(g=>{const li=document.createElement('li'),a=document.createElement('a'),i=new Image(104,59),s=document.createElement('span'),b=document.createElement('b'),m=document.createElement('small');a.href=`/play/${g.id}/`;i.src=`/img/${g.id}-c.webp?8dc836`;i.alt='';b.textContent=g.name;m.textContent=g.sub;s.append(b,m);a.append(i,s);li.append(a);return li}));
  D.querySelector('.none').hidden=l.length>0;chips.forEach(c=>c.setAttribute('aria-pressed',c.dataset.f===cat))};
$('.find').onclick=()=>{I.value='';cat='';find();D.showModal();I.focus()};
I.oninput=find;chips.forEach(c=>c.onclick=()=>{cat=c.dataset.f;find()});
D.querySelector('.x').onclick=()=>D.close();D.onclick=e=>{if(e.target===D)D.close()};
// 遊ぶページ
const V=$('.view');
if(V){const g=G.find(x=>x.id===document.body.dataset.game),W=$('.wait'),say=(b,p)=>{W.querySelector('b').textContent=b;W.querySelector('p').textContent=p};
  const put=()=>{const f=document.createElement('iframe');f.title=g.name;f.allow='autoplay; fullscreen; clipboard-write; web-share; gyroscope; accelerometer';f.allowFullscreen=true;f.onload=()=>{V.classList.add('on');f.contentWindow?.focus()};f.src=g.url+location.search;V.append(f)};
  // サーバーが眠っているゲームは、起きるのを待ってから開く
  const wake=async()=>{const t=Date.now();W.classList.remove('bad');W.querySelector('button')?.remove();const s=setTimeout(()=>say('ゲームを準備しています','はじめに開くときは、1分ほどかかることがあります'),1500);
    while(Date.now()-t<150000){try{const r=await fetch(g.url,{cache:'no-store',signal:AbortSignal.timeout?.(70000)});r.body?.cancel();if(r.ok){clearTimeout(s);return put()}}catch{}await new Promise(r=>setTimeout(r,3000))}
    clearTimeout(s);W.classList.add('bad');say('ゲームを開けませんでした','通信を確かめて、もう一度押してください');const b=document.createElement('button');b.className='go';b.textContent='もう一度';b.onclick=wake;W.append(b)};
  g.mode==='live'?wake():put();
  const max=v=>{document.documentElement.classList.toggle('max',v);if(v)scrollTo(0,0)};
  $('.fs').onclick=()=>{const q=V.requestFullscreen||V.webkitRequestFullscreen;if(document.fullscreenElement)return document.exitFullscreen();if(!q)return max(true);try{Promise.resolve(q.call(V)).catch(()=>max(true))}catch{max(true)}};
  $('.back').onclick=()=>max(false);
  $('.share').onclick=async()=>{const u=location.origin+`/play/${g.id}/`;try{if(navigator.share)await navigator.share({title:g.name+' | LapBit',url:u});else{await navigator.clipboard.writeText(u);toast('リンクをコピーしました')}}catch(e){if(e.name!=='AbortError')toast('リンクをコピーできませんでした')}}}
