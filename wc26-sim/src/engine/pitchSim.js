// ---------------------------------------------------------------------------
// PITCH SIMULATION — turns a finished match result into a frame-by-frame
// "script" for the Watch animation (components/MatchPitch.jsx).
//
// Coordinate system: x 0–100 (goal-to-goal), y 0–100 (touchline-to-touchline).
// Team A always attacks toward x=100, team B toward x=0 (its formation is
// mirrored). Each frame is one minute of game time (or one penalty kick for
// shootouts) with positions for all 22 outfield+GK players, the ball, who
// has possession, and an optional event to surface in the ticker.
//
// This is a lightweight tactical model, not a physics engine: possession is
// a stickiness-biased Markov chain, "zone" (1 deep/own box .. 5 attacking
// box) drifts while a team holds the ball, and the formation block shifts
// forward/back + the nearest player snaps to the ball so it reads as
// passing between lines rather than two blobs sliding around.
// ---------------------------------------------------------------------------

import { possessionSplit } from './match.js';

const PUSH = 14; // max forward/back shift of the formation block, in x units

export const FORMATIONS = {
  '4-3-3': [
    { x: 5, y: 50 },
    { x: 20, y: 15 }, { x: 20, y: 38 }, { x: 20, y: 62 }, { x: 20, y: 85 },
    { x: 45, y: 30 }, { x: 42, y: 50 }, { x: 45, y: 70 },
    { x: 75, y: 20 }, { x: 78, y: 50 }, { x: 75, y: 80 },
  ],
  '4-2-3-1': [
    { x: 5, y: 50 },
    { x: 20, y: 15 }, { x: 20, y: 38 }, { x: 20, y: 62 }, { x: 20, y: 85 },
    { x: 40, y: 38 }, { x: 40, y: 62 },
    { x: 60, y: 20 }, { x: 62, y: 50 }, { x: 60, y: 80 },
    { x: 80, y: 50 },
  ],
  '4-4-2': [
    { x: 5, y: 50 },
    { x: 20, y: 15 }, { x: 20, y: 38 }, { x: 20, y: 62 }, { x: 20, y: 85 },
    { x: 48, y: 15 }, { x: 48, y: 38 }, { x: 48, y: 62 }, { x: 48, y: 85 },
    { x: 78, y: 38 }, { x: 78, y: 62 },
  ],
  '3-5-2': [
    { x: 5, y: 50 },
    { x: 18, y: 30 }, { x: 18, y: 50 }, { x: 18, y: 70 },
    { x: 45, y: 10 }, { x: 45, y: 30 }, { x: 45, y: 50 }, { x: 45, y: 70 }, { x: 45, y: 90 },
    { x: 78, y: 38 }, { x: 78, y: 62 },
  ],
  '5-3-2': [
    { x: 5, y: 50 },
    { x: 18, y: 10 }, { x: 18, y: 30 }, { x: 18, y: 50 }, { x: 18, y: 70 }, { x: 18, y: 90 },
    { x: 48, y: 30 }, { x: 48, y: 50 }, { x: 48, y: 70 },
    { x: 78, y: 38 }, { x: 78, y: 62 },
  ],
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function mirror(positions) {
  return positions.map((p) => ({ x: 100 - p.x, y: p.y }));
}

function formationFor(team, attacking) {
  const base = FORMATIONS[team.formation] || FORMATIONS['4-3-3'];
  return attacking === 'right' ? base : mirror(base);
}

// Block-shift a formation toward/away from the attacking direction based on
// `factor` (-1..1, derived from zone). `sign` is +1 if shifting this team
// toward its own attacking direction, -1 if shifting it back.
function shiftFormation(base, dir, sign, factor) {
  const shiftX = dir * sign * factor * PUSH;
  const widthFactor = 1 + sign * factor * 0.05;
  return base.map((p) => ({
    x: clamp(p.x + shiftX, 2, 98),
    y: clamp(50 + (p.y - 50) * widthFactor, 2, 98),
  }));
}

// Snap whichever player is nearest the ball onto the ball (reads as "on the
// ball"). Returns a new array with that one player's position replaced.
function snapCarrier(positions, ball, forceIndex = null) {
  let idx = forceIndex;
  if (idx == null) {
    let best = Infinity;
    positions.forEach((p, i) => {
      const d = (p.x - ball.x) ** 2 + (p.y - ball.y) ** 2;
      if (d < best) { best = d; idx = i; }
    });
  }
  const next = positions.slice();
  next[idx] = { x: ball.x, y: ball.y };
  return next;
}

// Nudge every player by a small persistent random-walk offset so the whole
// team looks live (jockeying for space, tracking runs) rather than frozen
// in formation slots while only the ball-carrier moves. `offsets` is mutated
// in place and carried frame-to-frame for smooth motion.
function applyWander(positions, offsets, rng, amount = 3.5) {
  return positions.map((p, i) => {
    offsets[i].x = clamp(offsets[i].x * 0.7 + (rng() - 0.5) * amount, -4, 4);
    offsets[i].y = clamp(offsets[i].y * 0.7 + (rng() - 0.5) * amount, -4, 4);
    return { x: clamp(p.x + offsets[i].x, 2, 98), y: clamp(p.y + offsets[i].y, 2, 98) };
  });
}

// Pull the defending team's nearest player partway toward the ball, as if
// closing down / blocking the carrier, instead of standing in formation.
function pressBall(positions, ball, pullFactor = 0.45) {
  let best = Infinity;
  let idx = 0;
  positions.forEach((p, i) => {
    const d = (p.x - ball.x) ** 2 + (p.y - ball.y) ** 2;
    if (d < best) { best = d; idx = i; }
  });
  const next = positions.slice();
  const p = next[idx];
  next[idx] = { x: p.x + (ball.x - p.x) * pullFactor, y: p.y + (ball.y - p.y) * pullFactor };
  return next;
}

// Most advanced outfield player (index into the formation array) for a team
// attacking in direction `dir`.
function mostAdvancedIndex(base, dir) {
  let best = 1; // skip GK (index 0)
  let bestX = -Infinity;
  for (let i = 1; i < base.length; i += 1) {
    const advancement = base[i].x * dir;
    if (advancement > bestX) { bestX = advancement; best = i; }
  }
  return best;
}

function eventLabel(ev, match) {
  const teamId = ev.teamId;
  switch (ev.type) {
    case 'goal': return { ...ev, label: `⚽ GOAL! ${ev.player} (${teamId})` };
    case 'yellow': return { ...ev, label: `🟨 ${ev.player} (${teamId})` };
    case 'red': return { ...ev, label: `🟥 ${ev.player} (${teamId})` };
    default: return { ...ev, label: `${ev.player} (${teamId})` };
  }
}

function buildShootout(match, lastFrame, rng) {
  const { teamA, teamB, pens } = match;
  if (!pens) return [];

  const rounds = Math.max(5, pens.a, pens.b);
  const makesFor = (made) => {
    const arr = Array.from({ length: rounds }, (_, i) => i < made);
    // shuffle so makes/misses aren't front-loaded
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  const makesA = makesFor(pens.a);
  const makesB = makesFor(pens.b);

  // Lineup: everyone retreats to their own half, watching from the centre
  // circle; only the kicker and the opposing GK move to the box.
  const lineupA = FORMATIONS['4-3-3'].map((p, i) => ({ x: i === 0 ? 5 : clamp(35 - (i % 3) * 4, 25, 40), y: p.y }));
  const lineupB = mirror(lineupA);

  const frames = [];
  for (let r = 0; r < rounds; r += 1) {
    for (const side of ['A', 'B']) {
      const kicking = side === 'A' ? teamA : teamB;
      const defending = side === 'A' ? teamB : teamA;
      const dir = side === 'A' ? 1 : -1;
      const scored = side === 'A' ? makesA[r] : makesB[r];

      const spot = { x: dir === 1 ? 88 : 12, y: 50 };
      const ball = scored ? { x: dir === 1 ? 99 : 1, y: 50 } : { x: dir === 1 ? 92 : 8, y: 50 + (rng() - 0.5) * 30 };

      const aPositions = side === 'A' ? snapCarrier(lineupA, spot, mostAdvancedIndex(FORMATIONS['4-3-3'], 1)) : lineupA;
      const bPositions = side === 'B' ? snapCarrier(lineupB, spot, mostAdvancedIndex(mirror(FORMATIONS['4-3-3']), -1)) : lineupB;
      // Goalkeeper of the defending side stays on its line.
      if (side === 'A') bPositions[0] = { x: 98, y: 50 }; else aPositions[0] = { x: 2, y: 50 };

      frames.push({
        minute: lastFrame.minute,
        label: `PEN ${r + 1}`,
        ball,
        teamA: aPositions,
        teamB: bPositions,
        possession: side === 'A' ? 'teamA' : 'teamB',
        event: {
          type: scored ? 'penGoal' : 'penMiss',
          teamId: kicking.id,
          player: null,
          label: scored
            ? `⚽ ${kicking.id} scores from the spot!`
            : `❌ ${defending.id} keeper saves / ${kicking.id} misses!`,
        },
      });
    }
  }
  return frames;
}

export function buildPitchScript(match, rng = Math.random) {
  const { teamA, teamB, events, decidedBy } = match;
  const totalMinutes = decidedBy === 'regulation' ? 90 : 120;
  const split = possessionSplit(teamA, teamB);

  const baseA = formationFor(teamA, 'right');
  const baseB = formationFor(teamB, 'left');

  const eventsByMinute = new Map();
  for (const ev of events) {
    const m = Math.min(ev.minute, totalMinutes);
    if (!eventsByMinute.has(m)) eventsByMinute.set(m, []);
    eventsByMinute.get(m).push(ev);
  }

  // --- Pass 1: possession/zone trajectory -----------------------------------
  // Possession runs in phases: whoever holds it tends to keep it and push
  // the zone toward the attacking end, with the favoured side (per `split`)
  // holding longer phases than the underdog — so play reads as sustained
  // waves of pressure rather than back-and-forth ping-pong.
  const state = [];
  let possession = rng() < split ? 'teamA' : 'teamB';
  let zone = 3;
  for (let minute = 0; minute <= totalMinutes; minute += 1) {
    if (minute > 0) {
      const holderFavor = possession === 'teamA' ? split : 1 - split;
      const retainProb = 0.55 + holderFavor * 0.35;
      if (rng() < retainProb) {
        zone = clamp(zone + (rng() - 0.3) * 1.4, 1, 5);
      } else {
        possession = rng() < split ? 'teamA' : 'teamB';
        zone = clamp(3 + (rng() - 0.5) * 1.5, 1, 5);
      }
    }
    state.push({ possession, zone });
  }

  // --- Pass 2: script goal build-ups -----------------------------------------
  for (const [minute, minuteEvents] of eventsByMinute) {
    const goal = minuteEvents.find((e) => e.type === 'goal');
    if (!goal) continue;
    const scoringTeam = goal.teamId === teamA.id ? 'teamA' : 'teamB';
    const ramp = [4, 4.5, 5];
    for (let i = 0; i < 3; i += 1) {
      const m = minute - 2 + i;
      if (m < 0 || m > totalMinutes) continue;
      state[m] = { possession: scoringTeam, zone: ramp[i] };
    }
  }

  // --- Pass 3: render frames ---------------------------------------------------
  let ballY = 50;
  const frames = [];
  const offsetsA = baseA.map(() => ({ x: 0, y: 0 }));
  const offsetsB = baseB.map(() => ({ x: 0, y: 0 }));
  for (let minute = 0; minute <= totalMinutes; minute += 1) {
    const { possession, zone } = state[minute];
    const factor = (zone - 3) / 2; // -1..1

    const dirA = 1;
    const dirB = -1;
    const aIsPossessing = possession === 'teamA';

    let teamAPositions = shiftFormation(baseA, dirA, aIsPossessing ? 1 : -1, factor * (aIsPossessing ? 1 : 0.8));
    let teamBPositions = shiftFormation(baseB, dirB, aIsPossessing ? -1 : 1, factor * (aIsPossessing ? 0.8 : 1));
    teamAPositions = applyWander(teamAPositions, offsetsA, rng);
    teamBPositions = applyWander(teamBPositions, offsetsB, rng);

    const ballDir = aIsPossessing ? dirA : dirB;
    const ballX = clamp(50 + ballDir * factor * 38, 4, 96);
    ballY = clamp(ballY * 0.7 + 50 * 0.3 + (rng() - 0.5) * 22, 6, 94);
    let ball = { x: ballX, y: ballY };

    // The defending side closes down the ball — keeps every outfield player
    // looking engaged, not just the side in possession.
    if (aIsPossessing) {
      teamBPositions = pressBall(teamBPositions, ball);
    } else {
      teamAPositions = pressBall(teamAPositions, ball);
    }

    const minuteEvents = (eventsByMinute.get(minute) || []).map((ev) => eventLabel(ev, match));
    const goalEvent = minuteEvents.find((e) => e.type === 'goal');

    if (goalEvent) {
      const scoringIsA = goalEvent.teamId === teamA.id;
      const shotY = clamp(50 + (rng() - 0.5) * 20, 35, 65);
      // Shooter stays just outside the box and strikes; the ball alone
      // travels into the net, so it reads as a shot rather than a dribble-in.
      const shooter = { x: scoringIsA ? 88 : 12, y: shotY };
      ball = { x: scoringIsA ? 99 : 1, y: shotY };
      ballY = ball.y;
      const carrierIdx = mostAdvancedIndex(scoringIsA ? baseA : baseB, scoringIsA ? dirA : dirB);
      if (scoringIsA) {
        teamAPositions = snapCarrier(teamAPositions, shooter, carrierIdx);
      } else {
        teamBPositions = snapCarrier(teamBPositions, shooter, carrierIdx);
      }
    } else if (aIsPossessing) {
      teamAPositions = snapCarrier(teamAPositions, ball);
    } else {
      teamBPositions = snapCarrier(teamBPositions, ball);
    }

    frames.push({
      minute,
      label: `${minute}'`,
      ball,
      teamA: teamAPositions,
      teamB: teamBPositions,
      possession,
      event: minuteEvents[0] || null,
    });
  }

  const shootoutFrames = buildShootout(match, frames[frames.length - 1], rng);

  return { frames: [...frames, ...shootoutFrames], regulationFrames: frames.length, possessionSplit: split };
}
