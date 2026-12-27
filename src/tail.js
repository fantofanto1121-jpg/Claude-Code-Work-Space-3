// ---- 起動
document.fonts?.load('italic 800 40px Logo');document.fonts?.load('700 40px Num');
if(ON){cur='welcome';history.replaceState({n:cur},'');draw()}else go('home',null,true);
const sp=$('#splash');if(sessionStorage.nm_s)sp.remove();else{sessionStorage.nm_s=1;setTimeout(()=>{sp.classList.add('off');setTimeout(()=>sp.remove(),600)},1500)}
initNet();window.__ns={go,get view(){return view}};
