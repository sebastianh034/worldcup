// ---------------------------------------------------------------------------
// TOURNAMENT LOGIC — 2026 format
//
// 12 groups of 4 → top 2 per group + 8 best third-place teams → Round of 32
// → R16 → QF → SF → Final.
//
// Simplification (documented): FIFA's real Round-of-32 slotting uses a
// lookup table keyed on WHICH groups the 8 thirds come from. Here, winners
// and runners-up occupy fixed bracket slots and the ranked thirds are
// assigned greedily to "vs third" slots, avoiding same-group rematches.
// Same competitive shape, far less table code. Swap in the FIFA table here
// if you want exactness.
// ---------------------------------------------------------------------------

import { GROUPS, teamsInGroup, teamById } from '../data/teams.js';
import { simulateMatch } from './match.js';

// The three possible ways to pair up 4 teams into 2 matches.
const P1 = [[0, 1], [2, 3]];
const P2 = [[0, 2], [1, 3]];
const P3 = [[0, 3], [1, 2]];

// Each group plays all three pairings across MD1-3; which pairing lands on
// which matchday rotates by group position, matching the real 2026 World
// Cup schedule (e.g. Group A's MD1 is 1v3/2v4, Group B's MD1 is 1v4/2v3,
// Group C's MD1 is 1v2/3v4, then it repeats every 3 groups).
const GROUP_MD_PATTERNS = [
  [P2, P1, P3],
  [P3, P2, P1],
  [P1, P3, P2],
];

export function fixturesForMatchday(matchday) {
  // matchday: 0, 1, 2
  return GROUPS.flatMap((group, idx) => {
    const teams = teamsInGroup(group);
    const pattern = GROUP_MD_PATTERNS[idx % 3][matchday];
    return pattern.map(([i, j]) => ({
      group,
      teamA: teams[i],
      teamB: teams[j],
    }));
  });
}

export function simulateMatchday(matchday, rng) {
  return fixturesForMatchday(matchday).map((f) => ({
    group: f.group,
    matchday: matchday + 1,
    ...simulateMatch(f.teamA, f.teamB, { knockout: false, rng }),
  }));
}

// --- Standings ------------------------------------------------------------

function emptyRow(team) {
  return { team, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, pts: 0 };
}

export function computeStandings(groupMatches) {
  // groupMatches: all group-stage results so far (flat array)
  const tables = {};
  for (const g of GROUPS) {
    tables[g] = Object.fromEntries(teamsInGroup(g).map((t) => [t.id, emptyRow(t)]));
  }
  for (const m of groupMatches) {
    const a = tables[m.group][m.teamA.id];
    const b = tables[m.group][m.teamB.id];
    a.played += 1; b.played += 1;
    a.gf += m.scoreA; a.ga += m.scoreB;
    b.gf += m.scoreB; b.ga += m.scoreA;
    if (m.scoreA > m.scoreB) { a.won += 1; b.lost += 1; a.pts += 3; }
    else if (m.scoreB > m.scoreA) { b.won += 1; a.lost += 1; b.pts += 3; }
    else { a.drawn += 1; b.drawn += 1; a.pts += 1; b.pts += 1; }
  }
  const sorted = {};
  for (const g of GROUPS) {
    sorted[g] = Object.values(tables[g]).sort(
      (x, y) =>
        y.pts - x.pts ||
        (y.gf - y.ga) - (x.gf - x.ga) ||
        y.gf - x.gf ||
        x.team.name.localeCompare(y.team.name),
    );
  }
  return sorted; // { A: [row1..row4], ... } each sorted 1st→4th
}

export function rankThirdPlacedTeams(standings) {
  const thirds = GROUPS.map((g) => ({ group: g, ...standings[g][2] }));
  thirds.sort(
    (x, y) =>
      y.pts - x.pts ||
      (y.gf - y.ga) - (x.gf - x.ga) ||
      y.gf - x.gf ||
      x.team.name.localeCompare(y.team.name),
  );
  return thirds; // all 12, ranked; first 8 advance
}

// --- Round of 32 bracket --------------------------------------------------

// Fixed bracket template. W_X = winner of group X, R_X = runner-up, T = a
// ranked third (assigned greedily, no same-group rematch). Order matters:
// adjacent pairs feed the same R16 tie, and so on up the tree.
const R32_TEMPLATE = [
  ['W_A', 'T'], ['R_A', 'R_C'],
  ['W_C', 'T'], ['W_D', 'R_B'],
  ['W_E', 'T'], ['R_D', 'R_F'],
  ['W_F', 'T'], ['W_G', 'R_E'],
  ['W_B', 'T'], ['R_G', 'R_I'],
  ['W_H', 'T'], ['W_J', 'R_H'],
  ['W_I', 'T'], ['R_J', 'R_K'],
  ['W_L', 'T'], ['W_K', 'R_L'],
];

export function buildRoundOf32(standings) {
  const winners = Object.fromEntries(GROUPS.map((g) => [`W_${g}`, standings[g][0].team]));
  const runners = Object.fromEntries(GROUPS.map((g) => [`R_${g}`, standings[g][1].team]));
  const thirds = rankThirdPlacedTeams(standings).slice(0, 8).map((r) => r.team);

  const remainingThirds = [...thirds];
  const resolveSeed = (slot) => (slot.startsWith('W_') ? winners[slot] : runners[slot]);
  const resolveThird = (opponent) => {
    // best remaining third that isn't from the opponent's group
    let idx = remainingThirds.findIndex((t) => t.group !== opponent.group);
    if (idx === -1) idx = 0;
    return remainingThirds.splice(idx, 1)[0];
  };

  // In the template, 'T' only ever appears as the second slot.
  return R32_TEMPLATE.map(([slotA, slotB]) => {
    const a = resolveSeed(slotA);
    const b = slotB === 'T' ? resolveThird(a) : resolveSeed(slotB);
    return { teamA: a, teamB: b };
  });
}

export function simulateKnockoutRound(pairings, rng) {
  return pairings.map((p) => simulateMatch(p.teamA, p.teamB, { knockout: true, rng }));
}

export function nextRoundPairings(results) {
  const pairs = [];
  for (let i = 0; i < results.length; i += 2) {
    pairs.push({
      teamA: teamById[results[i].winnerId],
      teamB: teamById[results[i + 1].winnerId],
    });
  }
  return pairs;
}

export const STAGES = ['md1', 'md2', 'md3', 'r32', 'r16', 'qf', 'sf', 'final', 'done'];

export const STAGE_LABELS = {
  md1: 'Matchday 1',
  md2: 'Matchday 2',
  md3: 'Matchday 3',
  r32: 'Round of 32',
  r16: 'Round of 16',
  qf: 'Quarterfinals',
  sf: 'Semifinals',
  final: 'Final',
  done: 'Champion',
};
