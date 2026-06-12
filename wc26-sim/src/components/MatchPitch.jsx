
// "Watch" overlay: animates a finished match as 22 circles + a ball on a
// pitch, built from engine/pitchSim.js. Lightweight tactical model — not a
// physics sim — but formations shift with possession/zone and the ball
// passes between players, with goals/cards called out in the ticker.

import { useEffect, useMemo, useRef, useState } from 'react';
import { createRng } from '../engine/rng.js';
import { buildPitchScript } from '../engine/pitchSim.js';

const PITCH_W = 105;
const PITCH_H = 68;
const SECONDS_PER_MINUTE = 0.55; // at 1x speed, full 90' takes ~50s
const SPEEDS = [1, 2, 4, 8];

const lerp = (a, b, f) => a + (b - a) * f;
const toX = (x) => (x / 100) * PITCH_W;
const toY = (y) => (y / 100) * PITCH_H;

function interpolate(frames, t) {
  const i = Math.max(0, Math.min(Math.floor(t), frames.length - 1));
  const j = Math.min(i + 1, frames.length - 1);
  const frac = t - i;
  const f0 = frames[i];
  const f1 = frames[j];
  const lerpPt = (p0, p1) => ({ x: lerp(p0.x, p1.x, frac), y: lerp(p0.y, p1.y, frac) });
  return {
    ball: lerpPt(f0.ball, f1.ball),
    teamA: f0.teamA.map((p, k) => lerpPt(p, f1.teamA[k])),
    teamB: f0.teamB.map((p, k) => lerpPt(p, f1.teamB[k])),
    label: f0.label,
    event: f0.event,
  };
}

function PitchMarkings() {
  return (
    <g stroke="#9fb0d8" strokeWidth="0.3" fill="none" opacity="0.55">
      <rect x="0" y="0" width={PITCH_W} height={PITCH_H} />
      <line x1={PITCH_W / 2} y1="0" x2={PITCH_W / 2} y2={PITCH_H} />
      <circle cx={PITCH_W / 2} cy={PITCH_H / 2} r="9.15" />
      <circle cx={PITCH_W / 2} cy={PITCH_H / 2} r="0.4" fill="#9fb0d8" />
      {/* penalty boxes */}
      <rect x="0" y="13.84" width="16.5" height="40.32" />
      <rect x={PITCH_W - 16.5} y="13.84" width="16.5" height="40.32" />
      {/* six-yard boxes */}
      <rect x="0" y="24.84" width="5.5" height="18.32" />
      <rect x={PITCH_W - 5.5} y="24.84" width="5.5" height="18.32" />
      {/* penalty spots */}
      <circle cx="11" cy={PITCH_H / 2} r="0.4" fill="#9fb0d8" />
      <circle cx={PITCH_W - 11} cy={PITCH_H / 2} r="0.4" fill="#9fb0d8" />
      {/* goals */}
      <rect x="-1.2" y={PITCH_H / 2 - 3.66} width="1.2" height="7.32" />
      <rect x={PITCH_W} y={PITCH_H / 2 - 3.66} width="1.2" height="7.32" />
    </g>
  );
}

function PlayerDots({ positions, className }) {
  return positions.map((p, i) => (
    <g key={i} transform={`translate(${toX(p.x)}, ${toY(p.y)})`}>
      <circle r="1.7" className={`pdot ${className} ${i === 0 ? 'gk' : ''}`} />
      <text textAnchor="middle" dy="0.6" className="pdot-label">{i === 0 ? 'GK' : i + 1}</text>
    </g>
  ));
}

export default function MatchPitch({ match, onClose }) {
  const { teamA, teamB, events, decidedBy, pens } = match;
  const script = useMemo(() => buildPitchScript(match, createRng()), [match]);
  const { frames, regulationFrames, possessionSplit: split } = script;

  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(2);
  const rafRef = useRef();
  const lastTimeRef = useRef(null);
  const pauseUntilRef = useRef(0);

  useEffect(() => {
    if (!playing) return undefined;
    lastTimeRef.current = performance.now();
    const step = (now) => {
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      if (now >= pauseUntilRef.current) {
        setT((prev) => {
          const next = Math.max(0, prev + (dt * speed) / SECONDS_PER_MINUTE);
          if (next >= frames.length - 1) {
            setPlaying(false);
            return frames.length - 1;
          }
          if (Math.floor(next) > Math.floor(prev)) {
            const crossed = frames[Math.floor(next)];
            if (crossed?.event && crossed.event.type !== 'yellow' && crossed.event.type !== 'red') {
              pauseUntilRef.current = now + 1200;
            }
          }
          return next;
        });
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, speed, frames]);

  // Running score, derived from the real match events (truth lives there).
  const scoreAtMinute = useMemo(() => {
    const totalReg = regulationFrames;
    const arr = Array.from({ length: totalReg }, () => ({ a: 0, b: 0 }));
    let a = 0;
    let b = 0;
    for (let m = 0; m < totalReg; m += 1) {
      for (const ev of events) {
        if (ev.type === 'goal' && ev.minute === m) {
          if (ev.teamId === teamA.id) a += 1; else b += 1;
        }
      }
      arr[m] = { a, b };
    }
    return arr;
  }, [events, regulationFrames, teamA.id]);

  const frame = interpolate(frames, t);
  const isShootout = frame.label.startsWith('PEN');
  const minuteIdx = Math.min(Math.floor(t), regulationFrames - 1);
  const live = scoreAtMinute[Math.max(0, minuteIdx)] || { a: 0, b: 0 };

  const handleSeek = (e) => {
    setPlaying(false);
    setT(Number(e.target.value));
  };

  return (
    <div className="pitch-overlay" onClick={onClose}>
      <div className="pitch-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pitch-header">
          <div className="pitch-team">
            <span className="flag">{teamA.flag}</span> {teamA.name}
          </div>
          <div className="pitch-score">
            {live.a}–{live.b}
            {isShootout && pens ? ` (${pens.a}–${pens.b}p)` : ''}
          </div>
          <div className="pitch-team right">
            {teamB.name} <span className="flag">{teamB.flag}</span>
          </div>
          <button className="pitch-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="pitch-field-wrap">
          <svg className="pitch-svg" viewBox={`0 0 ${PITCH_W} ${PITCH_H}`} preserveAspectRatio="none">
            <rect x="0" y="0" width={PITCH_W} height={PITCH_H} fill="#0e3b22" />
            <PitchMarkings />
            <PlayerDots positions={frame.teamB} className="b" />
            <PlayerDots positions={frame.teamA} className="a" />
            <circle cx={toX(frame.ball.x)} cy={toY(frame.ball.y)} r="0.9" className="balldot" />
          </svg>
          <div className={`pitch-ticker ${frame.event ? 'active' : ''}`}>
            <span className="pitch-clock">{decidedBy !== 'regulation' && !isShootout && Number(frame.label.replace("'", '')) > 90 ? `${frame.label} ET` : frame.label}</span>
            <span>{frame.event ? frame.event.label : '—'}</span>
          </div>
        </div>

        <div className="pitch-possession">
          <div className="possession-bar">
            <div className="a" style={{ width: `${split * 100}%` }} />
            <div className="b" style={{ width: `${(1 - split) * 100}%` }} />
          </div>
          <span className="possession-label">
            {Math.round(split * 100)}% – {Math.round((1 - split) * 100)}% possession
          </span>
        </div>

        <div className="pitch-controls">
          <button className="pitch-play" onClick={() => setPlaying((p) => !p)}>
            {playing ? '⏸' : '▶'}
          </button>
          <input
            type="range"
            min="0"
            max={frames.length - 1}
            step="0.05"
            value={t}
            onChange={handleSeek}
            className="pitch-seek"
          />
          <div className="speed-group">
            {SPEEDS.map((s) => (
              <button
                key={s}
                className={speed === s ? 'active' : ''}
                onClick={() => setSpeed(s)}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
