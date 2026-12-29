const $=s=>document.querySelector(s),G=JSON.parse($('#d').textContent),wide=matchMedia('(min-width:1100px)');
// 画面が狭いときは枠に入れず、ゲームをそのまま全画面で開く
const href=g=>wide.matches?`/play/${g.id}/`:g.url;
const fix=()=>document.querySelectorAll('a[data-id]').forEach(a=>{const g=G.find(x=>x.id===a.dataset.id);a.href=href(g)});
fix();wide.addEventListener('change',fix);
const toast=t=>{document.querySelector('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.role='status';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2200)};
// おまかせ
document.querySelectorAll('.dice').forEach(b=>b.onclick=()=>{const l=G.filter(g=>g.id!==document.body.dataset.game);location.href=href(l[Math.random()*l.length|0])});
// さがす
const D=$('dialog'),I=D.querySelector('input'),H=D.querySelector('.hits'),chips=[...D.querySelectorAll('.chips button')];let cat='';
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・]/g,'');
const find=()=>{const q=norm(I.value),l=G.filter(g=>(!cat||g.k.includes(cat))&&norm(g.name+g.sub+g.words).includes(q));
  H.replaceChildren(...l.map(g=>{const li=document.createElement('li'),a=document.createElement('a'),i=new Image(58,58),s=document.createElement('span'),b=document.createElement('b'),m=document.createElement('small');a.href=href(g);i.src=`/img/${g.id}.webp`;i.alt='';b.textContent=g.name;m.textContent=g.sub;s.append(b,m);a.append(i,s);li.append(a);return li}));
  D.querySelector('.none').hidden=l.length>0;chips.forEach(c=>c.setAttribute('aria-pressed',c.dataset.f===cat))};
document.querySelectorAll('.find').forEach(b=>b.onclick=()=>{I.value='';cat='';find();D.showModal();I.focus()});
I.oninput=find;chips.forEach(c=>c.onclick=()=>{cat=c.dataset.f;find()});
D.querySelector('.x').onclick=()=>D.close();D.onclick=e=>{if(e.target===D)D.close()};
// 遊ぶページ
const V=$('.view');
if(V){const g=G.find(x=>x.id===document.body.dataset.game);
  const load=()=>{if(g.mode!=='in'||!wide.matches||V.querySelector('iframe'))return;const f=document.createElement('iframe');f.src=g.url;f.title=g.name;f.allow='autoplay; fullscreen; clipboard-write; web-share';V.append(f);f.onload=()=>f.contentWindow?.focus()};
  load();wide.addEventListener('change',load);
  if($('.fs'))$('.fs').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(V.requestFullscreen)V.requestFullscreen().catch(()=>location.href=g.url);else location.href=g.url};
  $('.share').onclick=async()=>{const u=location.origin+`/play/${g.id}/`;try{if(navigator.share)await navigator.share({title:g.name+' | LapBit',url:u});else{await navigator.clipboard.writeText(u);toast('リンクをコピーしました')}}catch(e){if(e.name!=='AbortError')toast('リンクをコピーできませんでした')}}}
