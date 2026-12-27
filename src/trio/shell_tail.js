// ---- 起動
cur=ON?'welcome':'home';history.replaceState({n:cur},'');draw();
const sp=$('#splash');if(sessionStorage.nm_s)sp.remove();else{sessionStorage.nm_s=1;setTimeout(()=>{sp.classList.add('off');setTimeout(()=>sp.remove(),600)},1500)}
initNet();
window.__nm={go,Play,get view(){return view}};
