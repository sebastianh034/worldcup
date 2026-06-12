// ---------------------------------------------------------------------------
// Aggregates per-player `ovr` ratings (src/data/players.js) into team-level
// att/def/mid (src/data/teams.js). Run with `node scripts/tuneTeams.mjs` and
// paste the printed lines into teams.js after hand-editing a squad.
// ---------------------------------------------------------------------------

import { PLAYERS } from '../src/data/players.js';
import { TEAMS } from '../src/data/teams.js';

const avg = (arr) => arr.reduce((s, v) => s + v, 0) / arr.length;
const ovrs = (squad, pos) => squad.filter((p) => p.pos === pos).map((p) => p.ovr);

for (const team of TEAMS) {
  const squad = PLAYERS[team.id];
  const gk = avg(ovrs(squad, 'GK'));
  const df = avg(ovrs(squad, 'DF'));
  const mf = avg(ovrs(squad, 'MF'));
  const fw = avg(ovrs(squad, 'FW'));

  const att = Math.round(fw * 0.55 + mf * 0.45);
  const def = Math.round(df * 0.65 + gk * 0.35);
  const mid = Math.round(mf * 0.6 + df * 0.2 + fw * 0.2);

  console.log(
    `  { id: '${team.id}', name: ${JSON.stringify(team.name).padEnd(18)}, flag: '${team.flag}', group: '${team.group}', att: ${att}, def: ${def}, mid: ${mid}, formation: '${team.formation}' },`,
  );
}
