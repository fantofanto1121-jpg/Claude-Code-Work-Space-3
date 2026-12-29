// 1) /live/<ゲーム>/ … サーバーを使うゲームを Render から中継して、このサイトの中で遊べるようにする
// 2) 毎日1回、各ゲームの最新版を取り込むために公開し直す
// それ以外はファイルを返すだけ
const LIVE = {
  gear: 'https://parts-draft-minirace.onrender.com',
  neko: 'https://minna-no-neko-niwa.onrender.com',
  desktoy: 'https://desktoy-battle.onrender.com',
  arrow: 'https://arrow-battle.onrender.com',
};
// ゲームは「サイトの先頭にある」つもりで作られているので、通信の行き先と保存の名前だけ合わせる
const fit = g => `<script>(()=>{const B='/live/${g}',N='${g}:',L=location,fx=(u,w)=>{try{const x=new URL(u,document.baseURI);if(x.host===L.host&&!x.pathname.startsWith('/live/')){x.pathname=B+x.pathname;return x.href}if(w)return x.href}catch{}return u};
const W=window.WebSocket;window.WebSocket=class extends W{constructor(u,p){u=fx(String(u).replace(/^ws/,'http'),1).replace(/^http/,'ws');p===undefined?super(u):super(u,p)}};
const F=window.fetch;window.fetch=(u,o)=>F(typeof u==='string'?fx(u):u,o);
const S=Storage.prototype;for(const k of['getItem','setItem','removeItem']){const f=S[k];S[k]=function(n,...a){return f.call(this,N+n,...a)}}
if(navigator.serviceWorker)navigator.serviceWorker.register=()=>Promise.reject(new Error('off'))})()</script>`;
const root = g => ({ element(e) { for (const a of ['src', 'href']) { const v = e.getAttribute(a); if (v && /^\/(?!\/|live\/)/.test(v)) e.setAttribute(a, `/live/${g}${v}`); } } });

async function live(req, env, url) {
  const m = /^\/live\/([a-z]+)(\/.*)?$/.exec(url.pathname), g = m && m[1];
  if (!g || !Object.hasOwn(LIVE, g)) return env.ASSETS.fetch(req);
  if (req.headers.get('upgrade') !== 'websocket' && (!m[2] || m[2] === '/' || m[2] === '/app')) return Response.redirect(`${url.origin}/live/${g}/app/${url.search}`, 302);
  const base = env['LIVE_' + g.toUpperCase()] || LIVE[g], to = new URL(base + (m[2] || '/').replace(/^\/app\//, '/') + url.search), h = new Headers(req.headers);
  h.delete('host'); h.delete('cookie');
  if (h.has('origin')) h.set('origin', h.get('origin') === url.origin ? to.origin : 'null');
  if (h.has('cf-connecting-ip')) h.set('x-forwarded-for', h.get('cf-connecting-ip'));
  let r;
  try { r = await fetch(to, { method: req.method, headers: h, body: req.body, redirect: 'manual' }); }
  catch { return new Response('ゲームのサーバーにつながりませんでした。少し待って開き直してください。', { status: 502, headers: { 'content-type': 'text/plain; charset=utf-8' } }); }
  if (r.webSocket || !/text\/html/.test(r.headers.get('content-type') || '') || r.status !== 200) return r;
  return new HTMLRewriter().on('head', { element(e) { e.prepend(fit(g), { html: true }); } })
    .on('script[src]', root(g)).on('link[href]', root(g)).on('img[src]', root(g)).on('a[href]', root(g)).transform(r);
}

export default {
  fetch(req, env) {
    const url = new URL(req.url);
    return url.pathname.startsWith('/live/') ? live(req, env, url) : env.ASSETS.fetch(req);
  },
  async scheduled(_, env) {
    if (!env.DEPLOY_HOOK) return;
    const r = await fetch(env.DEPLOY_HOOK, { method: 'POST' });
    if (!r.ok) throw new Error('deploy hook ' + r.status);
  },
};
