// ---------------------------------------------------------------------------
// TEAM DATA — the single place to tune team strength.
//
// Real 2026 World Cup groups (post-March-2026 playoffs).
// `att` / `def` / `mid` are 0–100 ratings of international-level attack,
// defense, and midfield/possession control. `att`/`def` drive expected goals
// (engine/match.js → expectedGoals); `mid` nudges that further (a stronger
// midfield creates more/better chances and suppresses the opponent's
// supply) and drives possession share in the pitch animation
// (engine/match.js → possessionSplit, engine/pitchSim.js).
//
// `formation` is the base shape used by the pitch animation
// (engine/pitchSim.js → FORMATIONS).
//
// To plug in a real API later: replace this static export with a loader
// that returns the same shape. Nothing else needs to change.
// ---------------------------------------------------------------------------

export const TEAMS = [
  // Group A
  
  { id: 'MEX', name: 'Mexico',         flag: '🇲🇽', group: 'A', att: 77, def: 74, mid: 76, formation: '4-3-3' },
  { id: 'KOR', name: 'South Korea',    flag: '🇰🇷', group: 'A', att: 78, def: 74, mid: 76, formation: '4-2-3-1' },
  { id: 'RSA', name: 'South Africa',   flag: '🇿🇦', group: 'A', att: 72, def: 70, mid: 72, formation: '4-4-2' },
  // { id: 'CZE', name: 'Czechia',        flag: '🇨🇿', group: 'A', att: 75, def: 72, mid: 74, formation: '4-2-3-1' },
  { id: 'GOD', name: 'GODLIKE',        flag: 'G', group: 'A', att: 100, def: 100, mid: 100, formation: '4-2-3-1' },
  // Group B
  { id: 'CAN', name: 'Canada',         flag: '🇨🇦', group: 'B', att: 74, def: 73, mid: 74, formation: '4-2-3-1' },
  { id: 'SUI', name: 'Switzerland',    flag: '🇨🇭', group: 'B', att: 77, def: 77, mid: 77, formation: '3-5-2' },
  { id: 'QAT', name: 'Qatar',          flag: '🇶🇦', group: 'B', att: 70, def: 67, mid: 69, formation: '4-2-3-1' },
  { id: 'BIH', name: 'Bosnia & Herz.', flag: '🇧🇦', group: 'B', att: 73, def: 70, mid: 72, formation: '4-2-3-1' },
  // Group C
  { id: 'BRA', name: 'Brazil',         flag: '🇧🇷', group: 'C', att: 83, def: 81, mid: 81, formation: '4-2-3-1' },
  { id: 'MAR', name: 'Morocco',        flag: '🇲🇦', group: 'C', att: 79, def: 77, mid: 77, formation: '4-3-3' },
  { id: 'SCO', name: 'Scotland',       flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', group: 'C', att: 75, def: 74, mid: 76, formation: '3-5-2' },
  { id: 'HAI', name: 'Haiti',          flag: '🇭🇹', group: 'C', att: 67, def: 67, mid: 67, formation: '4-4-2' },
  // Group D
  { id: 'USA', name: 'United States',  flag: '🇺🇸', group: 'D', att: 77, def: 75, mid: 76, formation: '4-3-3' },
  { id: 'AUS', name: 'Australia',      flag: '🇦🇺', group: 'D', att: 71, def: 71, mid: 71, formation: '4-2-3-1' },
  { id: 'PAR', name: 'Paraguay',       flag: '🇵🇾', group: 'D', att: 73, def: 72, mid: 72, formation: '4-4-2' },
  { id: 'TUR', name: 'Türkiye',        flag: '🇹🇷', group: 'D', att: 74, def: 76, mid: 76, formation: '4-2-3-1' },
  // Group E
  { id: 'GER', name: 'Germany',        flag: '🇩🇪', group: 'E', att: 81, def: 80, mid: 81, formation: '4-2-3-1' },
  { id: 'ECU', name: 'Ecuador',        flag: '🇪🇨', group: 'E', att: 74, def: 74, mid: 75, formation: '4-4-2' },
  { id: 'CIV', name: 'Ivory Coast',    flag: '🇨🇮', group: 'E', att: 75, def: 74, mid: 75, formation: '4-3-3' },
  { id: 'CUW', name: 'Curaçao',        flag: '🇨🇼', group: 'E', att: 65, def: 65, mid: 65, formation: '5-3-2' },
  // Group F
  { id: 'NED', name: 'Netherlands',    flag: '🇳🇱', group: 'F', att: 79, def: 78, mid: 79, formation: '4-3-3' },
  { id: 'JPN', name: 'Japan',          flag: '🇯🇵', group: 'F', att: 77, def: 74, mid: 77, formation: '4-2-3-1' },
  { id: 'TUN', name: 'Tunisia',        flag: '🇹🇳', group: 'F', att: 71, def: 70, mid: 72, formation: '4-4-2' },
  { id: 'SWE', name: 'Sweden',         flag: '🇸🇪', group: 'F', att: 77, def: 72, mid: 74, formation: '4-4-2' },
  // Group G
  { id: 'BEL', name: 'Belgium',        flag: '🇧🇪', group: 'G', att: 80, def: 75, mid: 79, formation: '4-3-3' },
  { id: 'IRN', name: 'Iran',           flag: '🇮🇷', group: 'G', att: 72, def: 70, mid: 72, formation: '5-3-2' },
  { id: 'EGY', name: 'Egypt',          flag: '🇪🇬', group: 'G', att: 74, def: 70, mid: 72, formation: '4-2-3-1' },
  { id: 'NZL', name: 'New Zealand',    flag: '🇳🇿', group: 'G', att: 66, def: 65, mid: 65, formation: '4-4-2' },
  // Group H
  { id: 'ESP', name: 'Spain',          flag: '🇪🇸', group: 'H', att: 82, def: 79, mid: 82, formation: '4-3-3' },
  { id: 'URU', name: 'Uruguay',        flag: '🇺🇾', group: 'H', att: 78, def: 75, mid: 78, formation: '4-4-2' },
  { id: 'KSA', name: 'Saudi Arabia',   flag: '🇸🇦', group: 'H', att: 71, def: 70, mid: 70, formation: '4-2-3-1' },
  { id: 'CPV', name: 'Cape Verde',     flag: '🇨🇻', group: 'H', att: 67, def: 66, mid: 67, formation: '4-4-2' },
  // Group I
  { id: 'FRA', name: 'France',         flag: '🇫🇷', group: 'I', att: 82, def: 80, mid: 82, formation: '4-3-3' },
  { id: 'SEN', name: 'Senegal',        flag: '🇸🇳', group: 'I', att: 77, def: 75, mid: 76, formation: '4-3-3' },
  { id: 'NOR', name: 'Norway',         flag: '🇳🇴', group: 'I', att: 78, def: 72, mid: 76, formation: '4-2-3-1' },
  { id: 'IRQ', name: 'Iraq',           flag: '🇮🇶', group: 'I', att: 68, def: 66, mid: 68, formation: '4-4-2' },
  // Group J
  { id: 'ARG', name: 'Argentina',      flag: '🇦🇷', group: 'J', att: 82, def: 79, mid: 81, formation: '4-3-3' },
  { id: 'AUT', name: 'Austria',        flag: '🇦🇹', group: 'J', att: 75, def: 74, mid: 76, formation: '4-2-3-1' },
  { id: 'ALG', name: 'Algeria',        flag: '🇩🇿', group: 'J', att: 75, def: 72, mid: 74, formation: '4-3-3' },
  { id: 'JOR', name: 'Jordan',         flag: '🇯🇴', group: 'J', att: 67, def: 67, mid: 68, formation: '4-4-2' },
  // Group K
  { id: 'POR', name: 'Portugal',       flag: '🇵🇹', group: 'K', att: 82, def: 80, mid: 81, formation: '4-3-3' },
  { id: 'COL', name: 'Colombia',       flag: '🇨🇴', group: 'K', att: 77, def: 75, mid: 76, formation: '4-2-3-1' },
  { id: 'UZB', name: 'Uzbekistan',     flag: '🇺🇿', group: 'K', att: 68, def: 68, mid: 69, formation: '4-2-3-1' },
  { id: 'COD', name: 'DR Congo',       flag: '🇨🇩', group: 'K', att: 71, def: 69, mid: 71, formation: '4-4-2' },
  // Group L
  { id: 'ENG', name: 'England',        flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', group: 'L', att: 82, def: 79, mid: 82, formation: '4-2-3-1' },
  { id: 'CRO', name: 'Croatia',        flag: '🇭🇷', group: 'L', att: 78, def: 76, mid: 78, formation: '4-3-3' },
  { id: 'PAN', name: 'Panama',         flag: '🇵🇦', group: 'L', att: 69, def: 70, mid: 70, formation: '4-4-2' },
  { id: 'GHA', name: 'Ghana',          flag: '🇬🇭', group: 'L', att: 74, def: 72, mid: 74, formation: '4-3-3' },
];

export const GROUPS = [...new Set(TEAMS.map((t) => t.group))].sort();

export const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]));

export function teamsInGroup(group) {
  return TEAMS.filter((t) => t.group === group);
}
