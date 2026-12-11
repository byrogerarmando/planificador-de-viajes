// Cloudflare Pages (modo avanzado): sirve la web y una pequeña API de tasas.
// GET /api/tasas → { bcv, binance, zelle, cop, at }
//   bcv:     tasa oficial del BCV (ve.dolarapi.com)
//   binance: Bs por USDT en Binance P2P (mediana de los anuncios de compra y de venta)
//   zelle:   Bs por cada dólar en Zelle = vender USDT por Bs ÷ comprar USDT pagando con Zelle
//   cop:     TRM oficial de Colombia (datos.gov.co)
// La respuesta se guarda 30 minutos en la caché de Cloudflare.

const P2P = 'https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search';

async function p2p(fiat, tradeType, payTypes = []) {
  const r = await fetch(P2P, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0' },
    body: JSON.stringify({ asset: 'USDT', fiat, tradeType, page: 1, rows: 15, payTypes, publisherType: null })
  });
  const j = await r.json();
  const prices = (j.data || []).map((x) => Number(x.adv && x.adv.price)).filter((n) => n > 0).sort((a, b) => a - b);
  if (prices.length < 3) return null;
  return prices[Math.floor(prices.length / 2)]; // mediana: ignora anuncios fuera de mercado
}

async function bcv() {
  const r = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
  const j = await r.json();
  return Number(j.promedio) || null;
}

async function trm() {
  const r = await fetch('https://www.datos.gov.co/resource/32sa-8pi3.json?$limit=1&$order=vigenciadesde%20DESC');
  const j = await r.json();
  return Number(j[0] && j[0].valor) || null;
}

async function tasas() {
  const [b, buyVes, sellVes, buyZelle, cop] = await Promise.allSettled([
    bcv(), p2p('VES', 'BUY'), p2p('VES', 'SELL'), p2p('USD', 'BUY', ['Zelle']), trm()
  ]).then((rs) => rs.map((x) => (x.status === 'fulfilled' ? x.value : null)));
  const binance = buyVes && sellVes ? (buyVes + sellVes) / 2 : buyVes || sellVes;
  const zelle = sellVes && buyZelle ? sellVes / buyZelle : null;
  const round = (n) => (n ? Math.round(n * 100) / 100 : null);
  return { bcv: round(b), binance: round(binance), zelle: round(zelle), cop: round(cop), at: Date.now() };
}

/* ---------------------------------------------------------------------
   Sincronización entre los dos teléfonos
   - El plan vive en D1 (binding DB): una fila por "espacio" compartido,
     con un número de versión para no pisar cambios.
   - Las fotos viven en KV (binding FOTOS), una clave por foto y tamaño.
   El código del espacio es largo y aleatorio: quien no lo tenga no puede leer nada.
   --------------------------------------------------------------------- */
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const SPACE_RE = /^[a-z0-9]{12,40}$/;
let tableReady = false;

async function db(env) {
  if (!tableReady) {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS spaces (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, state TEXT NOT NULL, at INTEGER NOT NULL)').run();
    tableReady = true;
  }
  return env.DB;
}

async function sync(request, env, space) {
  if (!env.DB) return json({ error: 'sin-configurar' }, 501);
  const DB = await db(env);
  if (request.method === 'GET') {
    const row = await DB.prepare('SELECT rev, state, at FROM spaces WHERE id = ?').bind(space).first();
    if (!row) return json({ rev: 0, state: null }, 404);
    const since = Number(new URL(request.url).searchParams.get('since'));
    if (since && since >= row.rev) return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
    return json({ rev: row.rev, at: row.at, state: JSON.parse(row.state) });
  }
  if (request.method === 'PUT') {
    const body = await request.json();
    const text = JSON.stringify(body.state);
    if (!body.state || text.length > 1800000) return json({ error: 'estado-invalido' }, 400);
    const now = Date.now();
    const base = Number(body.base) || 0;
    // Solo se guarda si nadie más guardó antes (misma versión de partida)
    let res = await DB.prepare('UPDATE spaces SET rev = rev + 1, state = ?, at = ? WHERE id = ? AND rev = ?').bind(text, now, space, base).run();
    if (!res.meta.changes && base === 0) res = await DB.prepare('INSERT OR IGNORE INTO spaces (id, rev, state, at) VALUES (?, 1, ?, ?)').bind(space, text, now).run();
    const row = await DB.prepare('SELECT rev, state, at FROM spaces WHERE id = ?').bind(space).first();
    if (!res.meta.changes) return json({ rev: row.rev, at: row.at, state: JSON.parse(row.state) }, 409);
    return json({ rev: row.rev, at: row.at });
  }
  return json({ error: 'metodo' }, 405);
}

async function photo(request, env, space, id, size) {
  if (!env.FOTOS) return json({ error: 'sin-configurar' }, 501);
  const key = `${space}:${id}:${size}`;
  if (request.method === 'GET') {
    const v = await env.FOTOS.get(key, { type: 'arrayBuffer' });
    if (!v) return new Response('no', { status: 404 });
    return new Response(v, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=31536000, immutable' } });
  }
  if (request.method === 'PUT') {
    const buf = await request.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > 20 * 1024 * 1024) return json({ error: 'tamano' }, 400);
    await env.FOTOS.put(key, buf);
    return json({ ok: true });
  }
  if (request.method === 'DELETE') { await env.FOTOS.delete(key); return json({ ok: true }); }
  return json({ error: 'metodo' }, 405);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/api\/sync\/([^/]+)$/);
    if (m) return SPACE_RE.test(m[1]) ? sync(request, env, m[1]) : json({ error: 'codigo' }, 400);
    const f = url.pathname.match(/^\/api\/foto\/([^/]+)\/([A-Za-z0-9_-]{4,40})\/(full|thumb)$/);
    if (f) return SPACE_RE.test(f[1]) ? photo(request, env, f[1], f[2], f[3]) : json({ error: 'codigo' }, 400);
    if (url.pathname === '/api/tasas') {
      const cache = caches.default;
      const key = new Request(url.origin + '/api/tasas');
      let res = await cache.match(key);
      if (!res) {
        const data = await tasas();
        res = new Response(JSON.stringify(data), {
          headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=1800', 'Access-Control-Allow-Origin': '*' }
        });
        if (data.bcv || data.binance) ctx.waitUntil(cache.put(key, res.clone()));
      }
      return res;
    }
    return env.ASSETS.fetch(request);
  }
};
