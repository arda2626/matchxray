// Sistem havuzu yalnızca kullanıcının belirlediği özel futbol marketlerini üretir.
// Olasılıklar mevcut gol beklentisinden Poisson dağılımıyla hesaplanır; oran veya veri uydurulmaz.
const MAX_GOAL = 10;
export const poisson = (lambda, n) => {
  if (!Number.isFinite(lambda) || lambda < 0 || !Number.isInteger(n) || n < 0) return 0;
  let p = Math.exp(-lambda);
  for (let i = 1; i <= n; i++) p *= lambda / i;
  return p;
};
export const tail = (lambda, from) => {
  let below = 0;
  for (let i = 0; i < from; i++) below += poisson(lambda, i);
  return Math.max(0, Math.min(1, 1 - below));
};
const dist = lambda => Array.from({length: MAX_GOAL + 1}, (_, n) => poisson(lambda, n));
const sum = (a, b) => a.reduce((s, x, i) => s + x * (b[i] || 0), 0);
const scoreProbability = (lh, la, ht, ft) => {
  if (ft[0] < ht[0] || ft[1] < ht[1]) return 0;
  return poisson(lh * .45, ht[0]) * poisson(la * .45, ht[1]) *
    poisson(lh * .55, ft[0] - ht[0]) * poisson(la * .55, ft[1] - ht[1]);
};
function marketP(m) {
  const [lh, la] = m.l || [];
  if (!(Number.isFinite(lh) && Number.isFinite(la) && lh > 0 && la > 0)) return [];
  const h1 = lh * .45, a1 = la * .45, h2 = lh * .55, a2 = la * .55;
  const first = dist(h1), firstA = dist(a1), second = dist(h2), secondA = dist(a2);
  const firstTotal = tail(h1 + a1, 2), secondTotal = tail(h2 + a2, 2);
  let htAwayFtHome = 0, htHomeFtAway = 0, bothHalvesBtts =
    (1 - Math.exp(-h1)) * (1 - Math.exp(-a1)) *
    (1 - Math.exp(-h2)) * (1 - Math.exp(-a2));
  for (let x = 0; x <= MAX_GOAL; x++) for (let y = 0; y <= MAX_GOAL; y++) {
    const ph = first[x] * firstA[y];
    if (!ph) continue;
    for (let u = 0; u <= MAX_GOAL; u++) for (let v = 0; v <= MAX_GOAL; v++) {
      const p = ph * second[u] * secondA[v];
      if (x < y && x + u > y + v) htAwayFtHome += p;
      if (x > y && x + u < y + v) htHomeFtAway += p;
    }
  }
  const scorePicks = [];
  for (let hh = 0; hh <= 3; hh++) for (let ha = 0; ha <= 3; ha++) {
    for (let fh = hh; fh <= 5; fh++) for (let fa = ha; fa <= 5; fa++) {
      const p = scoreProbability(lh, la, [hh, ha], [fh, fa]);
      if (p >= .002) scorePicks.push({
        k: `sc_${hh}-${ha}_${fh}-${fa}`,
        p,
        ad: `İY ${hh}-${ha} / MS ${fh}-${fa}`,
        market: 'İY/MS skor'
      });
    }
  }
  scorePicks.sort((a, b) => b.p - a.p);
  const total = lh + la;
  return [
    {k:'sp21', p:htAwayFtHome, ad:'İY/MS 2/1', market:'İY/MS'},
    {k:'sp12', p:htHomeFtAway, ad:'İY/MS 1/2', market:'İY/MS'},
    {k:'bh15', p:firstTotal * secondTotal, ad:'Her iki yarıda 1,5 gol üstü', market:'İki yarı gol'},
    {k:'bhkg', p:bothHalvesBtts, ad:'Her iki yarıda KG Var', market:'İki yarı KG'},
    {k:'g6', p:tail(total, 6), ad:'6+ gol', market:'Toplam gol'},
    {k:'g45', p:tail(total, 5), ad:'4,5 gol üstü', market:'Toplam gol'},
    ...scorePicks.slice(0, 2)
  ].filter(x => Number.isFinite(x.p) && x.p >= .002 && x.p < 1);
}
export function buildSystemPool(matches, {now = Date.now(), limit = 12} = {}) {
  const families = ['İY/MS','İki yarı gol','İki yarı KG','Toplam gol','İY/MS skor'];
  const candidates = [];
  for (const m of matches || []) {
    if (!m || m.s !== 'fut' || !Number.isFinite(m.t) || m.t <= now + 10 * 60_000) continue;
    for (const x of marketP(m)) candidates.push({
      id: m.id, k: x.k, p: +x.p.toFixed(5), ad: x.ad, market: x.market,
      t: m.t, family: x.market
    });
  }
  // Önce her market ailesinden en güçlü, farklı maçlara ait bir seçim; kalan yerleri
  // olasılığı en yüksek ve yine farklı maçlardan gelen seçimlerle tamamla.
  const selected = [], used = new Set();
  for (const family of families) {
    const best = candidates.filter(x => x.family === family && !used.has(x.id))
      .sort((a, b) => b.p - a.p)[0];
    if (best && selected.length < limit) { selected.push(best); used.add(best.id); }
  }
  for (const x of candidates.sort((a, b) => b.p - a.p || a.t - b.t)) {
    if (selected.length >= limit) break;
    if (!used.has(x.id)) { selected.push(x); used.add(x.id); }
  }
  return selected.sort((a, b) => a.t - b.t || b.p - a.p)
    .map(({t, family, ...x}) => x);
}
