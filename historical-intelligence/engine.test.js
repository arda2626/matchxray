import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeOdds, findSimilarMatches } from './engine.js';

test('oranları marjdan arındırarak normalize eder', () => {
  const p = normalizeOdds({ home: 2, draw: 3, away: 4 });
  assert.ok(Math.abs(p.home + p.draw + p.away - 1) < 1e-10);
});

test('geçersiz oranları reddeder', () => {
  assert.equal(normalizeOdds({ home: 1, away: 2 }), null);
});

test('farklı liglerden benzer geçmiş maçları toplar; aynı maçı iki kez saymaz', () => {
  const current = {
    matchId: 'now', kickoff: '2026-12-30T18:00:00Z',
    market: '1x2', snapshotType: 'closing',
    odds: { home: 2, draw: 3.2, away: 4 }
  };
  const row = (id, league) => ({
    matchId: id, league, kickoff: '2025-04-01T18:00:00Z',
    market: '1x2', snapshotType: 'closing',
    odds: { home: 2.02, draw: 3.18, away: 3.95 },
    outcome: 'home', final: true
  });
  const result = findSimilarMatches(current, [row('a','League A'), row('a','League A'), row('b','League B')], { minSample: 10 });
  assert.equal(result.sampleSize, 2);
  assert.equal(result.leagueCount, 2);
  assert.equal(result.status, 'insufficient_sample');
  assert.equal(result.rates, null);
});

test('farklı oran snapshot türlerini karıştırmaz', () => {
  const current = {
    matchId: 'now', kickoff: '2026-12-30T18:00:00Z',
    market: '1x2', snapshotType: 'closing',
    odds: { home: 2, draw: 3, away: 4 }
  };
  const history = [{
    matchId: 'old', league: 'L1', kickoff: '2025-01-01T12:00:00Z',
    market: '1x2', snapshotType: 'opening',
    odds: { home: 2, draw: 3, away: 4 }, outcome: 'home', final: true
  }];
  assert.equal(findSimilarMatches(current, history).sampleSize, 0);
});

test('gelecekteki maçları geçmiş örneklemine almaz', () => {
  const current = {
    matchId: 'now', kickoff: '2025-01-01T00:00:00Z',
    market: 'totals_2_5', snapshotType: 'closing',
    odds: { over: 1.9, under: 1.9 }
  };
  const history = [{
    matchId: 'future', kickoff: '2026-01-01T00:00:00Z',
    market: 'totals_2_5', snapshotType: 'closing',
    odds: { over: 1.9, under: 1.9 }, outcome: 'over', final: true
  }];
  assert.equal(findSimilarMatches(current, history).sampleSize, 0);
});
