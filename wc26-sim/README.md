# WC26 Simulator

FIFA-style "simulate the match" for the 2026 World Cup. Pick a team, then
advance the whole tournament round by round — every match is simulated using
team attack/defense ratings and per-player scoring threat. Group standings,
expandable match events (goals, scorers, minutes, cards, pens), and a
knockout bracket view.

## Run it

```bash
npm install
npm run dev
```

## Project layout

```
src/
  data/
    teams.js        # 48 real 2026 teams + groups, att/def ratings  ← tune here
    players.js      # 5 key players per team, scoring threat weights ← tune here
  engine/
    rng.js          # seedable RNG, Poisson sampler, weighted pick
    match.js        # single-match sim: xG → Poisson score → events
    tournament.js   # fixtures, standings, third-place ranking, bracket
  state/
    useTournament.js# one reducer; advance() simulates the next stage
  components/
    TeamPicker.jsx  # landing screen
    StageHeader.jsx # stepper + simulate button
    FollowedBanner.jsx
    GroupsView.jsx  # standings tables + matchday results
    MatchRow.jsx    # expandable result row (events)
    BracketView.jsx # R32 → Final bracket + champion card
```

## How the sim works

- Expected goals per team: `1.32 * exp((att − opponent def) / 13)`, clamped.
  Sampled through a Poisson distribution (the standard baseline model for
  football scorelines).
- Scorers are drawn weighted by each player's `threat` value.
- Knockout draws go to extra time (a third of regulation xG), then a
  penalty shootout whose conversion rate is nudged by team quality.
- Cards are cosmetic — they don't affect results (yet).

## Known simplifications (on purpose)

1. **Round-of-32 slotting.** FIFA's real bracket assigns the 8 third-place
   teams via a lookup table keyed on *which* groups they came from. Here,
   winners/runners-up get fixed slots and ranked thirds are assigned greedily,
   avoiding same-group rematches. Same competitive shape; swap in the FIFA
   table in `engine/tournament.js` → `R32_TEMPLATE` / `buildRoundOf32` if you
   want exactness.
2. **Group tiebreakers** stop at points → GD → GF (no head-to-head or fair
   play).
3. **Rosters** are 5 key players per team, not full 26-man squads. Edit
   `data/players.js` freely.
4. **Cards** never produce suspensions or in-match weakening.

## Plugging in a real API later

The UI and engine only consume two shapes:

- `TEAMS`: `[{ id, name, flag, group, att, def }]`
- `PLAYERS`: `{ [teamId]: [{ name, pos, threat }] }`

Replace the static exports in `src/data/` with an async loader (e.g.
API-Football, football-data.org, or your own backend) that resolves to the
same shapes, and nothing else changes. Deriving `att`/`def` from real data
(Elo, market value, recent xG) is the interesting part — that mapping lives
entirely in your loader.

## Ideas to build next

- Real FIFA third-place allocation table
- Suspensions from card accumulation
- Tournament-wide Golden Boot table (events already carry scorers)
- Monte Carlo mode: run 1,000 tournaments, show win probabilities per team
