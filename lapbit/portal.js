{const r=new URLSearchParams(location.search).get('room')||'';if(/^\d{4}[a-z0-9]{6}$/.test(r))location.replace('/play/gear/?room='+r)}
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

// しぼり込みと検索
const pills=$$('.pills button'),li=$$('.grid li'),q=$('#q'),hit=$('.hit');
// ひらがなとカタカナ、全角と半角、大文字と小文字を区別しない
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[・、]/g,'');
const words=li.map(l=>norm(l.dataset.w));
let f='';
const show=()=>{
  const ks=norm(q.value).split(/\s+/).filter(Boolean);let c=0;
  li.forEach((l,i)=>{const ok=(!f||l.dataset.k.includes(f))&&ks.every(k=>words[i].includes(k));l.hidden=!ok;c+=ok});
  pills.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));
  hit.textContent=ks.length?`「${q.value.trim()}」に合うゲーム ${c}本`:f?`${c}本`:'';
  $('.none').hidden=c>0;
};
const toList=()=>$('#games').scrollIntoView({behavior:'instant',block:'start'});
pills.forEach(b=>b.onclick=()=>{f=b.dataset.f;show();b.scrollIntoView({inline:'center',block:'nearest'})});
q.oninput=()=>{if(q.value.trim())f='';show();if(q.value.trim())toList()};
$('.find').onsubmit=e=>{e.preventDefault();q.blur();toList()};
$('#reset').onclick=()=>{q.value='';f='';show()};

// 前に遊んだゲーム: この端末にだけ残す
const KEY='lapbit.recent';
const load=()=>{try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a:[]}catch{return[]}};
const recent=()=>{
  const src=load().map(id=>li.find(l=>l.firstChild.dataset.id===id)).filter(Boolean).slice(0,4);
  $('#recent').hidden=!src.length;
  $('#recent ul').replaceChildren(...src.map(l=>{
    const o=l.firstChild,a=document.createElement('a'),s=document.createElement('span'),x=document.createElement('li');
    a.href=o.href;a.dataset.id=o.dataset.id;
    s.append(o.querySelector('b').cloneNode(true),o.querySelector('b+small').cloneNode(true));
    a.append(o.querySelector('img').cloneNode(),s);x.append(a);return x}));
};
document.addEventListener('click',e=>{const a=e.target.closest('a[data-id]');if(!a)return;
  try{localStorage.setItem(KEY,JSON.stringify([a.dataset.id,...load().filter(i=>i!==a.dataset.id)].slice(0,8)))}catch{}});
addEventListener('pageshow',e=>{if(e.persisted)recent()});
recent();show();
}
