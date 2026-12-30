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


// Günlük oran grupları: yalnızca güncel fiyatı ve pozitif model beklentisi olan adayları kullanır.
// Hedef grup başına 10'dur; veri yetmiyorsa eksik kalanlar bilerek boş bırakılır.
export function oranGruplari(adaylar, {
  limit = 10,
  minGetiri = 0.025,
  maxMacKullanim = 4,
  // futbol ayrı gelir: futbol yüzdesi piyasayla birleşik hesaplandığı için pozitif beklenti şartını hiç geçemiyordu ve gruplarda hiç futbol çıkmıyordu
  futbol = [],
  futbolKota = 4,
  futbolMinGetiri = -0.08,
  bands = [
    {key:'dusuk', single:[1.30,1.70], combo:[1.30,1.70], minP:.58, minAyakP:.48},
    {key:'orta', single:[1.70,2.30], combo:[1.70,2.30], minP:.42, minAyakP:.40},
    {key:'yuksek', single:[2.30,5.01], combo:[2.30,5.01], minP:.28, minAyakP:.30}
  ]
} = {}) {
  const uniq = new Map();
  for (const o of adaylar || []) {
    const macId = String(o?.macId ?? o?.id ?? '');
    const secim = String(o?.secim ?? o?.k ?? '');
    const p = sayi(o?.p), oran = sayi(o?.oran);
    if (!macId || !secim || !(p > 0 && p < 1) || !(oran >= 1.25)) continue;
    if (p * oran - 1 < minGetiri) continue;
    const key = macId + '|' + secim;
    if (!uniq.has(key)) uniq.set(key, {...o, macId, secim, p, oran, edge:p*oran-1});
  }
  const A = [...uniq.values()].sort((a,b) =>
    (b.p + Math.min(b.edge,.2)*.2) - (a.p + Math.min(a.edge,.2)*.2)
  );
  // aynı maçta bir yerde ev sahibi, başka yerde deplasman kazanır denmez; futbolda bir maç yalnız bir kez kullanılır
  const yon = new Map(), ters = o => /^[02]$/.test(o.secim) && yon.has(o.macId) && yon.get(o.macId)!==o.secim;
  const globalUse = new Map(), globalSig = new Set(), out = [];
  for (const band of bands) {
    const picks = [], used = new Map(), sigs = new Set();
    const add = (legs, type, altGetiri = minGetiri) => {
      if (picks.length >= limit || !legs.length) return false;
      const ids = legs.map(x=>x.macId);
      if (new Set(ids).size !== ids.length || legs.some(ters)) return false;
      if (ids.some(id => (used.get(id)||0) >= 2 || (globalUse.get(id)||0) >= maxMacKullanim)) return false;
      const oran = legs.reduce((v,x)=>v*x.oran,1);
      const p = legs.reduce((v,x)=>v*x.p,1);
      const edge = p*oran-1;
      const range = type === 'single' ? band.single : band.combo;
      if (!range || oran < range[0] || oran >= range[1] || edge < altGetiri) return false;
      const sig = legs.map(x=>x.macId+'|'+x.secim).sort().join('||');
      if (sigs.has(sig) || globalSig.has(sig)) return false;
      if (type === 'single' && used.has(ids[0])) return false;
      picks.push({legs:[...legs], p, oran, edge, score:p+Math.min(edge,.2)*.2, type});
      sigs.add(sig); globalSig.add(sig);
      for (const o of legs) if (/^[02]$/.test(o.secim)) yon.set(o.macId,o.secim);
      for (const id of ids) {
        used.set(id,(used.get(id)||0)+1);
        globalUse.set(id,(globalUse.get(id)||0)+1);
      }
      return true;
    };
    let fn = 0;
    for (const o of futbol.map(o=>({...o,macId:String(o.macId??o.id),secim:String(o.secim??o.k)})).filter(o=>o.p>=band.minP-.03 && o.oran>=band.single[0] && o.oran<band.single[1]).sort((a,b)=>b.p*b.oran-a.p*a.oran || b.p-a.p)) {
      if (fn>=futbolKota) break;
      if (globalUse.has(o.macId)) continue;
      if (add([o],'single',futbolMinGetiri)) fn++;
    }
    for (const o of A.filter(o=>o.p>=band.minP && o.oran>=band.single[0] && o.oran<band.single[1])) {
      add([o],'single');
      if (picks.length>=limit) break;
    }
    const pairs=[];
    for (let i=0;i<A.length;i++) for(let j=i+1;j<A.length;j++) {
      const x=A[i],y=A[j];
      if(x.p<band.minAyakP || y.p<band.minAyakP || x.macId===y.macId) continue;
      const oran=x.oran*y.oran;
      if(oran<band.combo[0] || oran>=band.combo[1]) continue;
      const p=x.p*y.p,edge=p*oran-1;
      if(edge<minGetiri) continue;
      pairs.push({legs:[x,y],p,oran,edge,score:p+Math.min(edge,.2)*.2});
    }
    pairs.sort((a,b)=>b.score-a.score || b.edge-a.edge);
    for(const pair of pairs) {
      add(pair.legs,'combo');
      if(picks.length>=limit) break;
    }
    out.push({key:band.key,picks});
  }
  return out;
}
