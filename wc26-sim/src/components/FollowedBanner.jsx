// Status line for the team the user follows: still alive, or where it ended.

import { teamById } from '../data/teams.js';

export default function FollowedBanner({ state }) {
  const team = teamById[state.followedTeamId];
  if (!team) return null;

  // Determine elimination: lost a knockout match, or out after groups.
  let status = { text: 'In the tournament', cls: 'alive' };

  const koRounds = ['r32', 'r16', 'qf', 'sf', 'final'];
  const roundNames = {
    r32: 'Round of 32', r16: 'Round of 16', qf: 'the quarterfinals',
    sf: 'the semifinals', final: 'the final',
  };

  if (state.champion === team.id) {
    status = { text: 'WORLD CHAMPION 🏆', cls: 'alive' };
  } else {
    for (const r of koRounds) {
      const results = state.knockout[r];
      if (!results) continue;
      const match = results.find(
        (m) => m.teamA.id === team.id || m.teamB.id === team.id,
      );
      if (match && match.winnerId !== team.id) {
        status = { text: `Eliminated in ${roundNames[r]}`, cls: 'out' };
      }
    }
    // Group-stage exit: groups done, knockout built, team never appears in R32.
    if (
      state.knockout.r32 &&
      !state.knockout.r32.some(
        (m) => m.teamA.id === team.id || m.teamB.id === team.id,
      )
    ) {
      status = { text: 'Eliminated in the group stage', cls: 'out' };
    }
  }

  return (
    <div className="followed-banner">
      <span className="flag">{team.flag}</span>
      <span>
        Following <strong>{team.name}</strong> —{' '}
        <span className={status.cls}>{status.text}</span>
      </span>
    </div>
  );
}
