// Top bar: brand, stage stepper, the "simulate next" button, and reset.

import { STAGES, STAGE_LABELS } from '../engine/tournament.js';

export default function StageHeader({ state, onAdvance, onReset }) {
  const currentIdx = STAGES.indexOf(state.stage);
  const done = state.stage === 'done';

  return (
    <header className="topbar">
      <div className="brand">
        WC26<em>SIM</em>
      </div>
      <nav className="stage-stepper" aria-label="Tournament progress">
        {STAGES.slice(0, -1).map((s, i) => (
          <span
            key={s}
            className={`stage-step ${i < currentIdx ? 'past' : ''} ${i === currentIdx ? 'current' : ''}`}
          >
            {STAGE_LABELS[s]}
          </span>
        ))}
      </nav>
      <div style={{ display: 'flex', gap: 8 }}>
        {!done && (
          <button
            className={`advance-btn ${state.stage === 'final' ? 'gold' : ''}`}
            onClick={onAdvance}
          >
            Simulate {STAGE_LABELS[state.stage]}
          </button>
        )}
        <button className="reset-btn" onClick={onReset}>
          New tournament
        </button>
      </div>
    </header>
  );
}
