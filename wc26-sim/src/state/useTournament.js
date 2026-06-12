// ---------------------------------------------------------------------------
// TOURNAMENT STATE — one reducer, one advance() action.
//
// state.stage is the NEXT thing to simulate. advance() simulates it and
// moves the pointer. reset() returns to the team picker (new seed, new
// tournament, and lets the user pick a different followed team).
// ---------------------------------------------------------------------------

import { useReducer, useCallback } from 'react';
import { createRng } from '../engine/rng.js';
import {
  STAGES,
  simulateMatchday,
  computeStandings,
  rankThirdPlacedTeams,
  buildRoundOf32,
  simulateKnockoutRound,
  nextRoundPairings,
} from '../engine/tournament.js';

function initialState(followedTeamId = null) {
  return {
    followedTeamId,
    stage: 'md1',
    seed: Math.floor(Math.random() * 2 ** 31),
    groupMatches: [],     // flat list of all group results
    standings: null,      // recomputed after each matchday
    thirds: null,         // ranked third-place teams after MD3
    knockout: {           // results per knockout round
      r32: null, r16: null, qf: null, sf: null, final: null,
    },
    champion: null,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'PICK_TEAM':
      return { ...initialState(action.teamId) };

    case 'RESET':
      return initialState();

    case 'ADVANCE': {
      const rng = createRng(state.seed + STAGES.indexOf(state.stage) * 7919);
      const nextStage = STAGES[STAGES.indexOf(state.stage) + 1];

      if (state.stage.startsWith('md')) {
        const md = Number(state.stage[2]) - 1;
        const groupMatches = [...state.groupMatches, ...simulateMatchday(md, rng)];
        const standings = computeStandings(groupMatches);
        const thirds = state.stage === 'md3' ? rankThirdPlacedTeams(standings) : null;
        return { ...state, stage: nextStage, groupMatches, standings, thirds };
      }

      // Knockout rounds
      const pairings =
        state.stage === 'r32'
          ? buildRoundOf32(state.standings)
          : nextRoundPairings(
              state.knockout[STAGES[STAGES.indexOf(state.stage) - 1]],
            );
      const results = simulateKnockoutRound(pairings, rng);
      const knockout = { ...state.knockout, [state.stage]: results };
      const champion =
        state.stage === 'final' ? results[0].winnerId : state.champion;
      return { ...state, stage: nextStage, knockout, champion };
    }

    default:
      return state;
  }
}

export function useTournament() {
  const [state, dispatch] = useReducer(reducer, null, () => initialState());

  const pickTeam = useCallback((teamId) => dispatch({ type: 'PICK_TEAM', teamId }), []);
  const advance = useCallback(() => dispatch({ type: 'ADVANCE' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return { state, pickTeam, advance, reset };
}
