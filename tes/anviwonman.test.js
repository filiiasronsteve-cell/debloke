// Tès : menm app la chwazi bon baz la selon chemen an.
//   /ajan/ → baz TÈS (riutfmqffpffniutbhue), banyè jòn, done lokal "debloke-ajan"
//   /app/  → PWODIKSYON (fdsuyqbscrnityotpmbc), pa gen banyè, done lokal "debloke-app"
// Pou lanse : python3 -m http.server 8766 (nan rasin repo a)  epi  node tes/anviwonman.test.js
// Okenn demann pa rive sou Supabase : tout repons yo se fo repons lokal.
const { chromium } = require('playwright');
const BASE = 'http://localhost:8766';
const HOSTS = { tes: 'riutfmqffpffniutbhue.supabase.co', prod: 'fdsuyqbscrnityotpmbc.supabase.co' };

function mock(log) {
  return route => {
    const req = route.request(), url = new URL(req.url()), p = url.pathname, m = req.method();
    log.push(url.hostname + ' ' + m + ' ' + p);
    const j = (s, b) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(b), headers: { 'access-control-allow-origin': '*' } });
    if (m === 'OPTIONS') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (p === '/auth/v1/token') return j(200, { access_token: 'tok', refresh_token: 'ref', expires_in: 3600, user: { id: 'u1' } });
    if (p === '/rest/v1/debloke_personnel') return j(200, [{ user_id: 'u1', nom: 'Ajan', role: 'agent', telephone: '50937112233', actif: true }]);
    if (p.startsWith('/rest/v1/rpc/debloke_appareil')) return j(200, { ok: true, actif: true });
    if (p === '/rest/v1/debloke_baremes_frais') return j(200, [100, 150, 250, 350, 500, 750, 1000, 1250].map(f => ({ frais_journalier: f })));
    if (p.startsWith('/rest/v1/')) return j(200, []);
    return j(404, {});
  };
}

(async () => {
  const b = await chromium.launch();
  const R = []; const ok = (t, c, x) => R.push((c ? '✔ ' : '✘ ') + t + (x ? ' — ' + x : ''));
  for (const [chemen, env] of [['/ajan/', 'tes'], ['/app/', 'prod']]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const log = [];
    await ctx.route('https://*.supabase.co/**', mock(log));
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(BASE + chemen); await pg.waitForTimeout(800);
    ok(chemen + ' : anviwònman = ' + env, (await pg.evaluate(() => ENV)) === env);
    ok(chemen + ' : banyè tès ' + (env === 'tes' ? 'parèt' : 'pa parèt'), (await pg.isVisible('#testBanner')) === (env === 'tes'));
    await pg.fill('#lTel', '3711 2233'); await pg.fill('#lPwd', 'Modpas2026!'); await pg.click('#lBtn'); await pg.waitForTimeout(1500);
    ok(chemen + ' : koneksyon mache', await pg.isVisible('#vApp'));
    const hosts = [...new Set(log.map(l => l.split(' ')[0]))];
    ok(chemen + ' : tout demann yo ale sou ' + HOSTS[env], hosts.length === 1 && hosts[0] === HOSTS[env], hosts.join(', '));
    const dbs = await pg.evaluate(async () => (await indexedDB.databases()).map(d => d.name));
    ok(chemen + ' : done lokal nan "' + (env === 'prod' ? 'debloke-app' : 'debloke-ajan') + '"', dbs.includes(env === 'prod' ? 'debloke-app' : 'debloke-ajan') && !dbs.includes(env === 'prod' ? 'debloke-ajan' : 'debloke-app'), dbs.join(', '));
    ok(chemen + ' : pa gen erè JS', errs.length === 0, errs.join(' | '));
    await ctx.close();
  }
  console.log(R.join('\n'));
  await b.close();
  process.exit(R.some(l => l.startsWith('✘')) ? 1 : 0);
})();
