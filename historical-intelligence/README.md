# MatchXray Historical Intelligence

This package is an intentionally isolated research module. It does not import,
modify, or call the live prediction engine, live match feed, or coupon builder.

## Current scope

- Cross-league historical matching for the same market.
- Compare de-vigged implied probabilities rather than raw decimal odds.
- Require the same odds snapshot type (opening with opening, closing with closing).
- Require completed historical matches and exclude future matches.
- Deduplicate by match ID.
- Refine odds similarity with available pre-match features; missing features are
  omitted and weights are renormalized.
- Return sample size, league coverage, outcome counts, and Wilson 95% intervals.
- Suppress outcome rates until the configurable minimum sample (default 30).
- Return the nearest 20 examples for explainability.

## Data contract

Each current and historical record must contain:
- `matchId`, `kickoff` (ISO date), `market`, `snapshotType`
  (`opening`, `closing`, or a consistently defined timestamp bucket), and `odds`.
- Historical records additionally require `final: true` and the actual
  `outcome` key for that market.

Optional `features` may include `teamStrengthDiff`, `homeAttack`,
`awayAttack`, `homeDefence`, `awayDefence`, `expectedGoals`,
`homeFormPoints`, `awayFormPoints`, and `leagueGoalAverage`.

## Important boundaries

- No provider, API key, database, or fabricated data is included.
- The module cannot show real comparisons until a licensed/available source
  supplies historical odds linked to final results.
- Different market definitions or different odds timestamps must never be mixed.
- Do not interpret historical frequency as the current match's calibrated
  probability or as a guarantee.
- This module does not feed into live predictions or system coupons.

## Test

Run with Node.js 18+:

```sh
node --experimental-default-type=module --test historical-intelligence/engine.test.js
```

This is an engine foundation, not yet a connected user-facing feature. A later
integration must provide a verified historical data store and its own isolated UI/API.
