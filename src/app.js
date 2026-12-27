const $=s=>document.querySelector(s),G=JSON.parse($('#d').textContent);
// まんなかのボタン: 上の2枚を別のゲームに入れかえる
let q=[],turn=0;
const deal=()=>{if(q.length<2){const now=[...document.querySelectorAll('.sq')].map(a=>a.dataset.id);q=G.filter(g=>!now.includes(g[0])).sort(()=>Math.random()-.5)}return q.pop()};
const put=(k,g)=>{const a=$('.'+k),i=new Image();i.alt='';i.src=`img/${g[0]}.webp`;a.href=g[2];a.dataset.id=g[0];a.setAttribute('aria-label',g[1]+'で遊ぶ');$('.c'+k).textContent=g[3];
  i.decode().catch(()=>{}).then(()=>{if(a.dataset.id!==g[0])return;i.className='in';a.append(i);setTimeout(()=>{while(a.children.length>1&&a.lastChild===i)a.firstChild.remove()},520)})};
$('.pick').onclick=()=>{$('.pick svg').style.transform=`rotate(${++turn*180}deg)`;put('a',deal());put('b',deal())};
// しぼり込み
const bs=[...document.querySelectorAll('.fl button')],li=[...document.querySelectorAll('.grid li')];
const show=(f,move)=>{bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));li.forEach(l=>l.hidden=!!f&&!l.dataset.k.includes(f));if(move){const y=$('.grid').getBoundingClientRect().top+scrollY-80;if(scrollY>y)scrollTo({top:y,behavior:'instant'})}};
bs.forEach(b=>b.onclick=()=>{show(b.dataset.f,true);b.scrollIntoView({inline:'center',block:'nearest'})});
