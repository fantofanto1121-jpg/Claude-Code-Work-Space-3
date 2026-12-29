// ふだんはファイルを返すだけ。毎日1回、各ゲームの最新版を取り込むために公開し直す
export default {
  fetch: (req, env) => env.ASSETS.fetch(req),
  async scheduled(_, env) {
    if (!env.DEPLOY_HOOK) return;
    const r = await fetch(env.DEPLOY_HOOK, { method: 'POST' });
    if (!r.ok) throw new Error('deploy hook ' + r.status);
  },
};
