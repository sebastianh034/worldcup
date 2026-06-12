import { useState } from 'react';
import { useTournament } from './state/useTournament.js';
import TeamPicker from './components/TeamPicker.jsx';
import StageHeader from './components/StageHeader.jsx';
import FollowedBanner from './components/FollowedBanner.jsx';
import GroupsView from './components/GroupsView.jsx';
import BracketView from './components/BracketView.jsx';

export default function App() {
  const { state, pickTeam, advance, reset } = useTournament();
  const [tab, setTab] = useState('groups');

  if (!state.followedTeamId) {
    return (
      <div className="app">
        <TeamPicker onPick={pickTeam} />
      </div>
    );
  }

  // Auto-switch to bracket once the knockout starts (user can switch back).
  const knockoutStarted = state.knockout.r32 !== null;

  return (
    <div className="app">
      <StageHeader state={state} onAdvance={advance} onReset={reset} />
      <FollowedBanner state={state} />
      <div className="tabs">
        <button
          className={`tab ${tab === 'groups' ? 'active' : ''}`}
          onClick={() => setTab('groups')}
        >
          Group stage
        </button>
        <button
          className={`tab ${tab === 'bracket' ? 'active' : ''}`}
          onClick={() => setTab('bracket')}
          disabled={!knockoutStarted && state.stage !== 'r32'}
        >
          Knockout bracket
        </button>
      </div>
      {tab === 'groups' ? <GroupsView state={state} /> : <BracketView state={state} />}
    </div>
  );
}
