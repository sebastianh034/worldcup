// Landing screen: pick the team you'll follow through the tournament.

import { GROUPS, teamsInGroup } from '../data/teams.js';

export default function TeamPicker({ onPick }) {
  return (
    <div>
      <div className="picker-hero">
        <h1>
          World Cup 26 <span>Simulator</span>
        </h1>
        <p>
          Pick a team to follow. Every match in the tournament gets simulated —
          group stage through the final — using team and player ratings.
          You advance the tournament one round at a time.
        </p>
      </div>
      <div className="picker-groups">
        {GROUPS.map((g) => (
          <div className="picker-group" key={g}>
            <h3>Group {g}</h3>
            {teamsInGroup(g).map((t) => (
              <button className="picker-team" key={t.id} onClick={() => onPick(t.id)}>
                <span className="flag">{t.flag}</span>
                <span>{t.name}</span>
                <span className="code">{t.id}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
