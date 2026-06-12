// ---------------------------------------------------------------------------
// MATCH SIMULATION
//
// Model: each team's expected goals (lambda) comes from its attack rating vs
// the opponent's defense rating, fed through a Poisson distribution — the
// standard baseline model for football scorelines. Events (scorer, minute,
// cards) are generated after the score, FIFA-sim style.
//
// Cards are cosmetic flavor: they don't affect the simulation. If you want
// suspensions/red-card weakening later, this file is where it goes.
// ---------------------------------------------------------------------------

import { poisson, pickWeighted } from './rng.js';
import { PLAYERS } from '../data/players.js';

const BASE_GOALS = 1.32; // average goals per team per match, tuned for ~2.6 total
const RATING_SCALE = 13; // smaller = rating gaps matter more
const MID_SCALE = RATING_SCALE * 2.5; // midfield gaps matter less than att/def gaps

// A stronger midfield creates more/better chances and limits the supply the
// opponent gets, on top of the base att-vs-def matchup.
function expectedGoals(team, opponent) {
  const base = BASE_GOALS * Math.exp((team.att - opponent.def) / RATING_SCALE);
  const midFactor = Math.exp((team.mid - opponent.mid) / MID_SCALE);
  return Math.min(4.5, Math.max(0.15, base * midFactor));
}

// Share of possession team A holds, used by the pitch animation. Driven
// mainly by the midfield gap, with overall quality as a secondary factor —
// so a big mismatch (e.g. Brazil vs Haiti) shows a lopsided split, while
// closely-matched teams land near 50/50.
export function possessionSplit(teamA, teamB) {
  const midDiff = teamA.mid - teamB.mid;
  const overallDiff = (teamA.att + teamA.def + teamA.mid) - (teamB.att + teamB.def + teamB.mid);
  const split = 0.5 + midDiff / 110 + overallDiff / 600;
  return Math.min(0.72, Math.max(0.28, split));
}

function goalMinutes(count, rng, { extraTime = false } = {}) {
  const max = extraTime ? 120 : 90;
  const min = extraTime ? 91 : 1;
  const minutes = new Set();
  while (minutes.size < count) {
    minutes.add(min + Math.floor(rng() * (max - min + 1)));
  }
  return [...minutes].sort((a, b) => a - b);
}

function pickScorer(teamId, rng) {
  const squad = PLAYERS[teamId];
  if (!squad || squad.length === 0) return { name: 'Unknown', pos: 'FW' };
  return pickWeighted(squad, (p) => p.threat, rng);
}

function generateCards(teamId, rng) {
  const cards = [];
  const yellows = poisson(1.5, rng);
  const squad = PLAYERS[teamId] || [];
  for (let i = 0; i < Math.min(yellows, 4); i += 1) {
    const player = squad.length ? squad[Math.floor(rng() * squad.length)] : { name: 'Unknown' };
    cards.push({ type: 'yellow', teamId, player: player.name, minute: 1 + Math.floor(rng() * 90) });
  }
  if (rng() < 0.055) {
    const player = squad.length ? squad[Math.floor(rng() * squad.length)] : { name: 'Unknown' };
    cards.push({ type: 'red', teamId, player: player.name, minute: 30 + Math.floor(rng() * 60) });
  }
  return cards;
}

function buildGoalEvents(teamId, count, rng, opts) {
  return goalMinutes(count, rng, opts).map((minute) => {
    const scorer = pickScorer(teamId, rng);
    return { type: 'goal', teamId, player: scorer.name, minute };
  });
}

function shootout(a, b, rng) {
  // Conversion probability nudged slightly by overall team quality.
  const prob = (t) => 0.74 + ((t.att + t.mid + t.def) / 3 - 75) * 0.002;
  let scoreA = 0;
  let scoreB = 0;
  // 5 regulation kicks each, then sudden death.
  for (let round = 1; round <= 5; round += 1) {
    if (rng() < prob(a)) scoreA += 1;
    if (rng() < prob(b)) scoreB += 1;
    // Early termination is possible in real shootouts; skipping it keeps
    // the code simple and the result distribution identical.
  }
  while (scoreA === scoreB) {
    const ka = rng() < prob(a);
    const kb = rng() < prob(b);
    if (ka) scoreA += 1;
    if (kb) scoreB += 1;
  }
  return { a: scoreA, b: scoreB };
}

/**
 * Simulate one match.
 * @returns {{
 *   teamA, teamB, scoreA, scoreB, events,
 *   winnerId: string|null,        // null = draw (group stage only)
 *   decidedBy: 'regulation'|'extraTime'|'penalties',
 *   pens: {a:number,b:number}|null
 * }}
 */
export function simulateMatch(teamA, teamB, { knockout = false, rng = Math.random } = {}) {
  const lambdaA = expectedGoals(teamA, teamB);
  const lambdaB = expectedGoals(teamB, teamA);

  let scoreA = poisson(lambdaA, rng);
  let scoreB = poisson(lambdaB, rng);

  const events = [
    ...buildGoalEvents(teamA.id, scoreA, rng),
    ...buildGoalEvents(teamB.id, scoreB, rng),
    ...generateCards(teamA.id, rng),
    ...generateCards(teamB.id, rng),
  ];

  let decidedBy = 'regulation';
  let pens = null;

  if (knockout && scoreA === scoreB) {
    decidedBy = 'extraTime';
    const etA = poisson(lambdaA / 3, rng);
    const etB = poisson(lambdaB / 3, rng);
    events.push(...buildGoalEvents(teamA.id, etA, rng, { extraTime: true }));
    events.push(...buildGoalEvents(teamB.id, etB, rng, { extraTime: true }));
    scoreA += etA;
    scoreB += etB;

    if (scoreA === scoreB) {
      decidedBy = 'penalties';
      pens = shootout(teamA, teamB, rng);
    }
  }

  events.sort((e1, e2) => e1.minute - e2.minute);

  let winnerId = null;
  if (scoreA > scoreB) winnerId = teamA.id;
  else if (scoreB > scoreA) winnerId = teamB.id;
  else if (pens) winnerId = pens.a > pens.b ? teamA.id : teamB.id;

  return { teamA, teamB, scoreA, scoreB, events, winnerId, decidedBy, pens };
}
