// Market secim katmani: mevcut modelden gelen olasiliklari GERCEK oran verisiyle eslestirir.
// Bu dosya tahmin modeli degildir; eksik oran veya istatistik icin olasilik uretmez.
// Kullanım: tekliSec(adaylar), kombinSec(adaylar, {adet, minOran, maxOran})
const KATEGORILER = new Set([
  'match_result','double_chance','goals','team_goals','btts','corners','cards',
  'shots','shots_on_target','first_half_goals','handicap',
  'spread','total_points','team_total','quarter_total','player_points',
  'player_rebounds','player_assists','player_threes','player_blocks','player_steals'
]);

const sayi = x => Number.isFinite(Number(x)) ? Number(x) : NaN;

export function adayDogrula(o, {
  minOran = 1.30,
  maxYasMs,
  simdi = Date.now()
} = {}) {
  if (!o || typeof o !== 'object') return null;
  const p = sayi(o.p), oran = sayi(o.oran), at = sayi(o.guncelleme);
  if (!o.macId || !o.market || !o.secim || !o.kaynak) return null;
  if (!KATEGORILER.has(o.market)) return null;
  if (!(p > 0 && p < 1) || !(oran >= minOran) || !Number.isFinite(at)) return null;
  if (maxYasMs != null && (simdi - at < -5000 || simdi - at > maxYasMs)) return null;
  const beklenenGetiri = p * oran - 1;
  return {
    ...o,
    p,
    oran,
    guncelleme: at,
    beklenenGetiri: +beklenenGetiri.toFixed(4),
    adilOran: +(1 / p).toFixed(3)
  };
}

// Yalnizca pozitif beklenen getirili ve guncel oranli tekli secimler.
export function tekliSec(adaylar, {
  minOran = 1.30,
  minGetiri = 0.025,
  maxYasMs = 60_000,
  simdi = Date.now()
} = {}) {
  return (adaylar || [])
    .map(o => adayDogrula(o, {minOran, maxYasMs, simdi}))
    .filter(o => o && o.beklenenGetiri >= minGetiri)
    .sort((a,b) => b.beklenenGetiri - a.beklenenGetiri || b.p - a.p);
}

// Kombin ayaklarinin HER BIRI en az 1.25 oranli olmalidir.
// Ayni macin iki secimi bir araya getirilmez. Ayni correlationKey de bir kez kullanilir.
// Birlesik olasilik carpimi yalnizca bagimsizlik varsayimidir; korelasyon anahtari verilmemisse
// kaynak adapter'i bu alani doldurmalidir. Bu secici oran veya olasilik uydurmaz.
export function kombinSec(adaylar, {
  adet = 2,
  minAyakOrani = 1.25,
  minToplamOran = 1.50,
  maxToplamOran = 12,
  minGetiri = 0.025,
  maxYasMs = 60_000,
  simdi = Date.now(),
  limit = 80
} = {}) {
  if (!Number.isInteger(adet) || adet < 2 || adet > 8) return null;
  const A = (adaylar || [])
    .map(o => adayDogrula(o, {minOran:minAyakOrani, maxYasMs, simdi}))
    .filter(o => o && o.beklenenGetiri >= minGetiri)
    .sort((a,b) => b.beklenenGetiri - a.beklenenGetiri)
    .slice(0, limit);
  let enIyi = null;
  const ara = (bas, secilen, olasilik, toplamOran) => {
    if (secilen.length === adet) {
      if (toplamOran < minToplamOran || toplamOran > maxToplamOran) return;
      const getiri = olasilik * toplamOran - 1;
      if (getiri < minGetiri) return;
      if (!enIyi || getiri > enIyi.beklenenGetiri) {
        enIyi = {
          ayaklar: [...secilen],
          olasilik: +olasilik.toFixed(5),
          toplamOran: +toplamOran.toFixed(3),
          beklenenGetiri: +getiri.toFixed(4),
          bagimsizlikVarsayimi: true
        };
      }
      return;
    }
    for (let i = bas; i < A.length; i++) {
      const o = A[i];
      if (secilen.some(x => x.macId === o.macId)) continue;
      if (o.correlationKey && secilen.some(x => x.correlationKey === o.correlationKey)) continue;
      const yeniOran = toplamOran * o.oran;
      if (yeniOran > maxToplamOran) continue;
      secilen.push(o);
      ara(i + 1, secilen, olasilik * o.p, yeniOran);
      secilen.pop();
    }
  };
  ara(0, [], 1, 1);
  return enIyi;
}

export const MARKET_KATEGORILERI = Object.freeze([...KATEGORILER]);
