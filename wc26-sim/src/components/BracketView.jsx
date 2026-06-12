// Knockout bracket: R32 → R16 → QF → SF → Final columns, winner highlighted,
// champion card at the end. Click a played match to see its events below
// the bracket. Horizontal-scrolls on small screens.

import { useState } from 'react';
import { teamById } from '../data/teams.js';
import { buildRoundOf32 } from '../engine/tournament.js';
import MatchRow from './MatchRow.jsx';

const ROUNDS = [
  { key: 'r32', label: 'Round of 32' },
  { key: 'r16', label: 'Round of 16' },
  { key: 'qf', label: 'Quarterfinals' },
  { key: 'sf', label: 'Semifinals' },
  { key: 'final', label: 'Final' },
];

function BracketTeam({ team, score, pens, won, followedTeamId }) {
  if (!team) {
    return <div className="bteam tbd">TBD</div>;
  }
  const cls = [
    'bteam',
    won ? 'winner' : '',
    team.id === followedTeamId ? 'followed' : '',
  ].join(' ');
  return (
    <div className={cls}>
      <span className="flag">{team.flag}</span>
      <span>{team.id}</span>
      <span className="bscore">
        {score}
        {pens != null && <span className="pens"> ({pens})</span>}
      </span>
    </div>
  );
}

export default function BracketView({ state }) {
  const [selected, setSelected] = useState(null);
  const { knockout, champion, followedTeamId, standings, groupMatches } = state;

  // How many matches each round has, for placeholder slots before it's played.
  const sizes = { r32: 16, r16: 8, qf: 4, sf: 2, final: 1 };

  // Before the R32 is simulated, show the actual matchups (the "draw") so
  // the user sees who plays whom. buildRoundOf32 is deterministic, so this
  // preview is exactly what gets simulated.
  const groupsDone = groupMatches.length === 72;
  const r32Preview =
    !knockout.r32 && groupsDone && standings ? buildRoundOf32(standings) : null;

  return (
    <>
      <div className="bracket-scroll">
        <div className="bracket">
          {ROUNDS.map(({ key, label }) => {
            const results = knockout[key];
            const preview = key === 'r32' ? r32Preview : null;
            const slots =
              results ??
              preview ??
              Array.from({ length: sizes[key] }, () => null);
            return (
              <div className="bracket-round" key={key}>
                <h4>{label}</h4>
                <div className="bracket-matches">
                  {slots.map((m, i) => (
                    <div
                      className="bmatch"
                      key={i}
                      onClick={() => m?.events && setSelected(m)}
                      style={{ cursor: m?.events ? 'pointer' : 'default' }}
                    >
                      <div className="pair">
                        <BracketTeam
                          team={m?.teamA}
                          score={m?.scoreA}
                          pens={m?.pens?.a}
                          won={m?.winnerId != null && m.winnerId === m.teamA.id}
                          followedTeamId={followedTeamId}
                        />
                        <BracketTeam
                          team={m?.teamB}
                          score={m?.scoreB}
                          pens={m?.pens?.b}
                          won={m?.winnerId != null && m.winnerId === m.teamB.id}
                          followedTeamId={followedTeamId}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {champion && (
        <div className="champion-card">
          <span className="flag">{teamById[champion].flag}</span>
          <h2>{teamById[champion].name}</h2>
          <span className="label">🏆 World Champion</span>
        </div>
      )}

      {selected && (
        <div className="group-card" style={{ marginTop: 18 }}>
          <h3>Match detail</h3>
          <MatchRow match={selected} followedTeamId={followedTeamId} />
        </div>
      )}
    </>
  );
}
