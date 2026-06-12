// One match result row, expandable to show goals / cards / penalty result.
// Used in both group cards and (without expansion) anywhere a result is listed.

import { useState } from 'react';
import { teamById } from '../data/teams.js';
import MatchPitch from './MatchPitch.jsx';

function EventLine({ ev }) {
  const team = teamById[ev.teamId];
  const badge = ev.type === 'goal' ? '⚽' : ev.type === 'yellow' ? '🟨' : '🟥';
  return (
    <div className={`event-line ${ev.type === 'goal' ? 'goal' : ''}`}>
      <span className="min">{ev.minute}&prime;</span>
      <span className="badge">{badge}</span>
      <span>
        {ev.player} <span style={{ opacity: 0.6 }}>({team?.id})</span>
      </span>
    </div>
  );
}

export default function MatchRow({ match, followedTeamId }) {
  const [open, setOpen] = useState(false);
  const [watching, setWatching] = useState(false);
  const { teamA, teamB, scoreA, scoreB, winnerId, pens } = match;

  const sideClass = (team, won) =>
    `side ${won ? 'winner' : ''} ${team.id === followedTeamId ? 'followed' : ''}`;

  return (
    <>
      <div className="match-row-wrap">
        <button className="match-row" onClick={() => setOpen(!open)}>
          <span className={sideClass(teamA, winnerId === teamA.id)}>
            <span className="flag">{teamA.flag}</span>
            <span className="name">{teamA.name}</span>
          </span>
          <span className="score">
            {scoreA}–{scoreB}
            {pens ? ` (${pens.a}–${pens.b}p)` : ''}
          </span>
          <span className={`${sideClass(teamB, winnerId === teamB.id)} right`}>
            <span className="name">{teamB.name}</span>
            <span className="flag">{teamB.flag}</span>
          </span>
        </button>
        <button
          className="watch-btn"
          onClick={(e) => { e.stopPropagation(); setWatching(true); }}
          title="Watch this match"
        >
          ▶ Watch
        </button>
      </div>
      {watching && <MatchPitch match={match} onClose={() => setWatching(false)} />}
      {open && (
        <div className="match-events">
          {match.events.length === 0 && (
            <div className="event-line">No goals, no cards. A quiet one.</div>
          )}
          {match.events.map((ev, i) => (
            <EventLine key={i} ev={ev} />
          ))}
          {pens && (
            <div className="pens-note">
              Penalties: {teamA.id} {pens.a}–{pens.b} {teamB.id}
            </div>
          )}
        </div>
      )}
    </>
  );
}
