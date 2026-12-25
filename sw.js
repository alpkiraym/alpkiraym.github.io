/* Giray Akademi · internetsiz çalışma (25 Aralık 2026)
   Açılan her ders cihaza kaydedilir; sonraki açılışta kayıttan hemen gelir, yenisi arkada indirilir.
   Yeni sürüm gelirse sayfaya haber verilir ("Yenile"). Ziyaret sayacı ve dış siteler hiç tutulmaz (yalnız Google yazı tipleri tutulur).
   Kayıt düzeni değişirse AD artırılır; eski kayıt silinir. */
const AD = 'ga-v1';
const YAZI = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const SAAT6 = 6 * 36e5;

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(AD).then(c => Promise.all(['/', '/araclar/dersler.json', '/sayac.js', '/icon-192.png'].map(u => c.add(u).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(x => x.startsWith('ga-') && x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));

function anahtar(url) {               // ?yeni=1 gibi ekler aynı sayfa sayılır; ?v=… sürüm bilgisidir, kalır
  const u = new URL(url); if (YAZI.test(url)) return url;
  return u.origin + u.pathname + (/^\?v=/.test(u.search) ? u.search : '');
}
const surum = r => r.headers.get('etag') || r.headers.get('last-modified') || '';

async function indir(k) {
  const r = await fetch(k, YAZI.test(k) ? {mode: 'cors', credentials: 'omit'} : {cache: 'no-cache'});
  if (r.ok && !r.redirected) {
    const c = await caches.open(AD);
    if (/\?v=/.test(k)) { const y = new URL(k).pathname; for (const e of await c.keys()) if (new URL(e.url).pathname === y && e.url !== k) await c.delete(e); }
    await c.put(k, r.clone()).catch(() => {});   // yer kalmadıysa sayfa yine çalışır
  }
  return r;
}
async function yenile(k, eski, istemci) {
  try {
    const r = await indir(k);
    if (istemci && r.ok && surum(eski) && surum(r) && surum(eski) !== surum(r)) { const c = await self.clients.get(istemci); if (c) c.postMessage({ga: 'yeni', url: k}); }
  } catch (e) {}
}
const YOK = '<!DOCTYPE html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>İnternet yok</title><style>:root{color-scheme:light dark}body{font:1.05rem/1.6 system-ui,sans-serif;max-width:420px;margin:18vh auto;padding:0 24px;text-align:center}a{display:inline-block;margin:8px;padding:11px 18px;border-radius:10px;background:#1f5a45;color:#fff;text-decoration:none}</style><h1>Bu sayfa henüz inmemiş</h1><p>İnternet yokken yalnız daha önce açtığınız ya da indirdiğiniz dersler açılır.</p><a href="/">Ana sayfa</a><a href="">Yeniden dene</a>';

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || q.headers.has('range') || !(u.origin === location.origin || YAZI.test(q.url))) return;
  const k = anahtar(q.url), sayfa = q.mode === 'navigate';
  e.respondWith((async () => {
    const eski = await (await caches.open(AD)).match(k);
    if (eski) {
      const yas = Date.now() - Date.parse(eski.headers.get('date') || 0);
      if (!YAZI.test(k) && !/\?v=/.test(k) && (sayfa || !(yas < SAAT6))) e.waitUntil(yenile(k, eski, sayfa ? e.resultingClientId : null));
      return eski;
    }
    try { const r = await indir(k); return r.redirected && sayfa ? Response.redirect(r.url) : r; }
    catch (x) { if (sayfa) return new Response(YOK, {status: 503, headers: {'content-type': 'text/html; charset=utf-8'}}); throw x; }
  })());
});
// Sayfa ilk kez açıldığında bu dosya henüz çalışmıyordu; o açılışta gelenleri sayfa bildirir
self.addEventListener('message', e => {
  if (!e.data || !e.data.al) return;
  e.waitUntil((async () => { const c = await caches.open(AD); for (const x of e.data.al) { const k = anahtar(x); if ((k.startsWith(location.origin + '/') || YAZI.test(k)) && !await c.match(k)) await indir(k).catch(() => {}); } })());
});
