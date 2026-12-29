/**
 * MatchXray Historical Intelligence
 * Isolated historical-comparison engine. No dependency on the live prediction
 * engine, coupon builder, DOM, network, or provider credentials.
 */

const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const finite = (v) => Number.isFinite(Number(v));
const round = (v, d = 4) => Number(Number(v).toFixed(d));

export function normalizeOdds(odds) {
  if (!odds || typeof odds !== 'object') return null;
  const entries = Object.entries(odds);
  if (entries.length < 2 || entries.some(([, value]) => !finite(value) || Number(value) <= 1)) return null;
  const raw = Object.fromEntries(entries.map(([key, value]) => [key, 1 / Number(value)]));
  const margin = Object.values(raw).reduce((a, b) => a + b, 0);
  if (!Number.isFinite(margin) || margin <= 0) return null;
  return Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, value / margin]));
}

function featureDistance(a, b, key, scale) {
  const av = a?.[key], bv = b?.[key];
  if (!finite(av) || !finite(bv)) return null;
  return clamp(Math.abs(Number(av) - Number(bv)) / scale);
}

function getFeatureDistance(current, past) {
  // Missing features are omitted and remaining weights are renormalized.
  const dimensions = [
    ['teamStrengthDiff', 0.20, 35],
    ['homeAttack', 0.10, 1.5],
    ['awayAttack', 0.10, 1.5],
    ['homeDefence', 0.10, 1.5],
    ['awayDefence', 0.10, 1.5],
    ['expectedGoals', 0.15, 2.0],
    ['homeFormPoints', 0.075, 15],
    ['awayFormPoints', 0.075, 15],
    ['leagueGoalAverage', 0.10, 1.5]
  ];
  let weighted = 0, weight = 0;
  for (const [key, w, scale] of dimensions) {
    const d = featureDistance(current, past, key, scale);
    if (d === null) continue;
    weighted += d * w;
    weight += w;
  }
  return weight ? weighted / weight : null;
}

function oddsDistance(current, past) {
  const a = normalizeOdds(current), b = normalizeOdds(past);
  if (!a || !b) return null;
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length || keys.some(k => !finite(b[k]))) return null;
  // Mean absolute difference in de-vigged probabilities, scaled to a useful range.
  return keys.reduce((sum, key) => sum + Math.abs(a[key] - b[key]), 0) / keys.length / 0.20;
}

function wilson(successes, total, z = 1.96) {
  if (!total) return null;
  const p = successes / total, z2 = z * z, den = 1 + z2 / total;
  const center = (p + z2 / (2 * total)) / den;
  const half = z * Math.sqrt((p * (1 - p) / total) + z2 / (4 * total * total)) / den;
  return [round(clamp(center - half), 4), round(clamp(center + half), 4)];
}

function validDate(value) {
  const n = Date.parse(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * current:
 * { matchId, kickoff, market, snapshotType, odds, features }
 * history: [{ matchId, kickoff, market, snapshotType, odds, features, outcome, final }]
 *
 * outcome is the realized outcome key for the same market, e.g. home/draw/away,
 * over/under, yes/no. No odds or outcomes are fabricated by this module.
 */
export function findSimilarMatches(current, history, options = {}) {
  const minSample = Math.max(10, Number(options.minSample) || 30);
  const minSimilarity = clamp(Number(options.minSimilarity ?? 0.72));
  const maxOddsDistance = clamp(Number(options.maxOddsDistance ?? 0.18));
  const currentKickoff = validDate(current?.kickoff);
  const currentProbabilities = normalizeOdds(current?.odds);

  if (!current?.market || !current?.snapshotType || !currentKickoff || !currentProbabilities) {
    return { status: 'invalid_current', reason: 'Güncel maçta market, oran, oran zaman türü veya başlama zamanı eksik.', sampleSize: 0, matches: [] };
  }

  const seen = new Set();
  const matches = [];
  for (const item of Array.isArray(history) ? history : []) {
    if (!item || item.final !== true || item.market !== current.market ||
        item.snapshotType !== current.snapshotType || !item.matchId ||
        item.matchId === current.matchId || !item.outcome ||
        !validDate(item.kickoff) || validDate(item.kickoff) >= currentKickoff ||
        seen.has(String(item.matchId))) continue;

    const od = oddsDistance(current.odds, item.odds);
    if (od === null || od > maxOddsDistance) continue;
    const fd = getFeatureDistance(current.features || {}, item.features || {});
    // Odds similarity remains the anchor; available team/goal features refine it.
    const similarity = fd === null
      ? clamp(1 - od)
      : clamp(1 - (od * 0.72 + fd * 0.28));
    if (similarity < minSimilarity) continue;

    seen.add(String(item.matchId));
    matches.push({
      matchId: String(item.matchId),
      league: item.league || 'Lig bilgisi yok',
      kickoff: item.kickoff,
      outcome: String(item.outcome),
      similarity: round(similarity, 3),
      oddsDistance: round(od, 3),
      featureDistance: fd === null ? null : round(fd, 3)
    });
  }

  matches.sort((a, b) => b.similarity - a.similarity);
  const distribution = {};
  for (const item of matches) distribution[item.outcome] = (distribution[item.outcome] || 0) + 1;
  const sampleSize = matches.length;
  const leagueCount = new Set(matches.map(x => x.league)).size;
  const successCounts = Object.fromEntries(Object.entries(distribution).map(([k, v]) => [k, v]));
  const rates = sampleSize >= minSample
    ? Object.fromEntries(Object.entries(successCounts).map(([k, v]) => [k, {
        count: v,
        rate: round(v / sampleSize, 4),
        confidence95: wilson(v, sampleSize)
      }]))
    : null;

  return {
    status: sampleSize >= minSample ? 'ready' : 'insufficient_sample',
    market: current.market,
    snapshotType: current.snapshotType,
    sampleSize,
    minSample,
    leagueCount,
    distribution,
    rates,
    matches: matches.slice(0, 20),
    note: sampleSize >= minSample
      ? 'Geçmiş benzer maç dağılımıdır; güncel maçın kesin olasılığı değildir.'
      : 'Güvenilir özet için yeterli benzer geçmiş maç bulunamadı. Başarı yüzdesi gösterilmez.'
  };
}
