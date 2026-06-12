// Group-stage view: 12 cards, each with a live standings table and
// per-matchday results (click a match to expand its events).

import { GROUPS, teamsInGroup } from '../data/teams.js';
import MatchRow from './MatchRow.jsx';

function StandingsTable({ rows, followedTeamId, groupDone }) {
  return (
    <table className="standings">
      <thead>
        <tr>
          <th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th>
          <th>GF</th><th>GA</th><th>GD</th><th>Pts</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => {
          const cls = [
            groupDone && i < 2 ? 'q' : '',
            groupDone && i === 2 ? 'maybe' : '',
            r.team.id === followedTeamId ? 'followed' : '',
          ].join(' ');
          return (
            <tr key={r.team.id} className={cls}>
              <td className="team-cell">
                {r.team.flag} {r.team.name}
              </td>
              <td>{r.played}</td><td>{r.won}</td><td>{r.drawn}</td><td>{r.lost}</td>
              <td>{r.gf}</td><td>{r.ga}</td><td>{r.gf - r.ga}</td>
              <td className="pts">{r.pts}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default function GroupsView({ state }) {
  const { standings, groupMatches, followedTeamId } = state;
  const groupDone = groupMatches.length === 72;

  return (
    <div className="groups-grid">
      {GROUPS.map((g) => {
        const rows =
          standings?.[g] ??
          teamsInGroup(g).map((team) => ({
            team, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, pts: 0,
          }));
        const matches = groupMatches.filter((m) => m.group === g);
        const byMatchday = [1, 2, 3]
          .map((md) => ({ md, ms: matches.filter((m) => m.matchday === md) }))
          .filter((x) => x.ms.length);

        return (
          <div className="group-card" key={g}>
            <h3>Group {g}</h3>
            <StandingsTable
              rows={rows}
              followedTeamId={followedTeamId}
              groupDone={groupDone}
            />
            {byMatchday.length > 0 && (
              <div className="group-matches">
                {byMatchday.map(({ md, ms }) => (
                  <div key={md}>
                    <div className="md-label">Matchday {md}</div>
                    {ms.map((m, i) => (
                      <MatchRow key={i} match={m} followedTeamId={followedTeamId} />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
