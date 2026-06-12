import React, { useState, useMemo } from "react";

// ---------- DATA: real 2026 WC draw, FIFA ranks (Apr 2026), key players [name, scoring weight] ----------
const T = [
  ["Mexico","🇲🇽","A",15,[["S. Giménez",5],["R. Jiménez",4],["H. Lozano",3],["E. Álvarez",2]]],
  ["South Africa","🇿🇦","A",60,[["L. Foster",5],["P. Tau",4],["T. Mokoena",3],["I. Rayners",3]]],
  ["South Korea","🇰🇷","A",25,[["Son Heung-min",5],["Lee Kang-in",4],["Hwang Hee-chan",3],["Oh Hyeon-gyu",2]]],
  ["Czechia","🇨🇿","A",41,[["P. Schick",5],["A. Hložek",3],["T. Souček",3],["L. Provod",2]]],
  ["Canada","🇨🇦","B",30,[["J. David",5],["A. Davies",4],["T. Buchanan",3],["C. Larin",3]]],
  ["Switzerland","🇨🇭","B",19,[["B. Embolo",4],["D. Ndoye",3],["R. Vargas",3],["G. Xhaka",2]]],
  ["Qatar","🇶🇦","B",53,[["Akram Afif",5],["Almoez Ali",4],["A. Moustafa",2],["E. Madibo",1]]],
  ["Bosnia & Herz.","🇧🇦","B",71,[["E. Džeko",5],["E. Demirović",4],["H. Hajradinović",2],["B. Bašić",2]]],
  ["Brazil","🇧🇷","C",6,[["Vinícius Jr",5],["Raphinha",5],["M. Cunha",4],["Endrick",3]]],
  ["Morocco","🇲🇦","C",8,[["Y. En-Nesyri",4],["B. Diaz",4],["A. Hakimi",4],["S. Rahimi",3]]],
  ["Haiti","🇭🇹","C",79,[["D. Nazon",4],["F. Pierrot",4],["J. Bellegarde",3],["R. Étienne",2]]],
  ["Scotland","🏴󠁧󠁢󠁳󠁣󠁴󠁿","C",43,[["S. McTominay",5],["J. McGinn",3],["C. Adams",3],["B. Gilmour",1]]],
  ["United States","🇺🇸","D",16,[["C. Pulisic",5],["F. Balogun",4],["T. Weah",3],["W. McKennie",3]]],
  ["Paraguay","🇵🇾","D",38,[["J. Enciso",4],["M. Almirón",4],["A. Sanabria",3],["G. Gómez",1]]],
  ["Australia","🇦🇺","D",27,[["K. Yengi",4],["J. Irvine",4],["C. Goodwin",3],["B. Borrello",2]]],
  ["Türkiye","🇹🇷","D",22,[["Arda Güler",5],["K. Yıldız",5],["H. Çalhanoğlu",3],["K. Aktürkoğlu",3]]],
  ["Germany","🇩🇪","E",10,[["J. Musiala",5],["F. Wirtz",5],["K. Havertz",4],["N. Füllkrug",3]]],
  ["Curaçao","🇨🇼","E",81,[["J. Bacuna",3],["K. Maria",3],["R. Margaret",3],["J. Antonia",2]]],
  ["Ivory Coast","🇨🇮","E",39,[["S. Haller",4],["S. Adingra",4],["N. Pépé",3],["F. Kessié",3]]],
  ["Ecuador","🇪🇨","E",23,[["E. Valencia",5],["K. Páez",4],["G. Plata",3],["M. Caicedo",3]]],
  ["Netherlands","🇳🇱","F",7,[["C. Gakpo",5],["M. Depay",4],["X. Simons",4],["D. Malen",3]]],
  ["Japan","🇯🇵","F",18,[["T. Kubo",5],["K. Mitoma",4],["A. Ueda",4],["D. Kamada",3]]],
  ["Tunisia","🇹🇳","F",47,[["Y. Msakni",4],["E. Achouri",4],["H. Mejbri",3],["N. Sliti",2]]],
  ["Sweden","🇸🇪","F",37,[["V. Gyökeres",5],["A. Isak",5],["D. Kulusevski",4],["E. Forsberg",2]]],
  ["Belgium","🇧🇪","G",9,[["R. Lukaku",5],["K. De Bruyne",4],["J. Doku",4],["L. Trossard",3]]],
  ["Egypt","🇪🇬","G",33,[["M. Salah",5],["O. Marmoush",5],["Trezeguet",3],["M. Elneny",1]]],
  ["Iran","🇮🇷","G",21,[["M. Taremi",5],["S. Azmoun",4],["A. Jahanbakhsh",3],["S. Ghoddos",2]]],
  ["New Zealand","🇳🇿","G",88,[["C. Wood",5],["M. Garbett",3],["B. Waine",3],["L. Cacace",2]]],
  ["Spain","🇪🇸","H",2,[["Lamine Yamal",5],["Nico Williams",4],["Pedri",4],["M. Oyarzabal",4]]],
  ["Cape Verde","🇨🇻","H",70,[["R. Mendes",4],["G. Rodrigues",3],["Jovane Cabral",3],["W. Semedo",3]]],
  ["Saudi Arabia","🇸🇦","H",58,[["S. Al-Dawsari",5],["F. Al-Brikan",4],["S. Al-Shehri",3],["M. Kanno",2]]],
  ["Uruguay","🇺🇾","H",17,[["D. Núñez",5],["F. Valverde",4],["F. Pellistri",3],["R. Araújo",2]]],
  ["France","🇫🇷","I",1,[["K. Mbappé",5],["O. Dembélé",5],["M. Olise",4],["A. Griezmann",3]]],
  ["Senegal","🇸🇳","I",14,[["S. Mané",5],["N. Jackson",4],["I. Sarr",4],["H. Diallo",3]]],
  ["Norway","🇳🇴","I",32,[["E. Haaland",5],["A. Sørloth",4],["M. Ødegaard",4],["O. Bobb",3]]],
  ["Iraq","🇮🇶","I",56,[["Aymen Hussein",5],["Ali Al-Hamadi",4],["Z. Tahseen",3],["I. Bayesh",3]]],
  ["Argentina","🇦🇷","J",3,[["L. Messi",5],["J. Álvarez",5],["L. Martínez",4],["T. Almada",3]]],
  ["Algeria","🇩🇿","J",36,[["M. Amoura",5],["R. Mahrez",4],["A. Gouiri",4],["I. Bennacer",2]]],
  ["Austria","🇦🇹","J",24,[["M. Sabitzer",4],["M. Arnautović",4],["C. Baumgartner",4],["K. Laimer",2]]],
  ["Jordan","🇯🇴","J",64,[["M. Al-Naimat",5],["Y. Al-Tamari",4],["A. Olwan",4],["N. Al-Rawabdeh",2]]],
  ["Portugal","🇵🇹","K",5,[["C. Ronaldo",5],["R. Leão",4],["B. Fernandes",4],["J. Neves",3]]],
  ["Uzbekistan","🇺🇿","K",57,[["E. Shomurodov",5],["A. Fayzullaev",4],["J. Masharipov",3],["I. Urunov",2]]],
  ["Colombia","🇨🇴","K",13,[["L. Díaz",5],["J. Durán",4],["J. Rodríguez",4],["R. Borré",3]]],
  ["DR Congo","🇨🇩","K",55,[["Y. Wissa",5],["C. Bakambu",4],["S. Essende",3],["A. Tuanzebe",1]]],
  ["England","🏴󠁧󠁢󠁥󠁮󠁧󠁿","L",4,[["H. Kane",5],["J. Bellingham",5],["B. Saka",4],["P. Foden",4]]],
  ["Croatia","🇭🇷","L",11,[["A. Kramarić",4],["L. Modrić",4],["I. Perišić",3],["L. Sučić",3]]],
  ["Ghana","🇬🇭","L",73,[["M. Kudus",5],["A. Semenyo",5],["J. Ayew",3],["T. Partey",2]]],
  ["Panama","🇵🇦","L",51,[["J. Fajardo",4],["C. Blackman",3],["A. Carrasquilla",3],["E. Bárcenas",2]]],
];

const TEAMS = T.map((t, i) => ({
  id: i, name: t[0], flag: t[1], group: t[2], rank: t[3],
  rating: Math.max(58, Math.min(94, 96 - t[3] * 0.55)),
  players: t[4],
}));
const GROUPS = "ABCDEFGHIJKL".split("");
const STAGES = ["Matchday 1","Matchday 2","Matchday 3","Round of 32","Round of 16","Quarter-finals","Semi-finals","Final"];

// ---------- SIM ENGINE ----------
const pois = (l) => { let L = Math.exp(-l), k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; };
const xg = (a, b) => Math.max(0.2, Math.min(3.6, 1.32 * Math.pow(10, (a.rating - b.rating) / 42)));
const pickScorer = (team) => {
  const tot = team.players.reduce((s, p) => s + p[1], 0);
  let r = Math.random() * tot;
  for (const p of team.players) { r -= p[1]; if (r <= 0) return p[0]; }
  return team.players[0][0];
};

function simMatch(h, a, knockout) {
  let gh = pois(xg(h, a)), ga = pois(xg(a, h));
  let et = false, pens = null, maxMin = 90;
  if (knockout && gh === ga) {
    et = true; maxMin = 120;
    gh += pois(xg(h, a) * 0.3); ga += pois(xg(a, h) * 0.3);
    if (gh === ga) {
      let ph = 0, pa = 0;
      for (let i = 0; i < 5 || ph === pa; i++) {
        if (Math.random() < 0.76) ph++;
        if (Math.random() < 0.76) pa++;
        if (i > 12) { ph++; break; }
      }
      pens = [ph, pa];
    }
  }
  const events = [];
  const addGoals = (n, team, side) => {
    for (let i = 0; i < n; i++)
      events.push({ min: 1 + Math.floor(Math.random() * maxMin), type: "goal", side, player: pickScorer(team) });
  };
  addGoals(gh, h, "h"); addGoals(ga, a, "a");
  [h, a].forEach((team, idx) => {
    const ny = Math.min(4, pois(1.6));
    for (let i = 0; i < ny; i++)
      events.push({ min: 1 + Math.floor(Math.random() * maxMin), type: "yellow", side: idx ? "a" : "h", player: pickScorer(team) });
    if (Math.random() < 0.045)
      events.push({ min: 30 + Math.floor(Math.random() * (maxMin - 30)), type: "red", side: idx ? "a" : "h", player: pickScorer(team) });
  });
  events.sort((x, y) => x.min - y.min);
  const winner = pens ? (pens[0] > pens[1] ? h : a) : gh > ga ? h : ga > gh ? a : null;
  return { h, a, gh, ga, et, pens, events, winner };
}

const groupFixtures = (ids) => [
  [[ids[0], ids[1]], [ids[2], ids[3]]],
  [[ids[0], ids[2]], [ids[1], ids[3]]],
  [[ids[0], ids[3]], [ids[1], ids[2]]],
];

function computeTables(groupResults) {
  const rows = {};
  TEAMS.forEach((t) => (rows[t.id] = { team: t, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }));
  groupResults.flat().forEach((m) => {
    const H = rows[m.h.id], A = rows[m.a.id];
    H.p++; A.p++; H.gf += m.gh; H.ga += m.ga; A.gf += m.ga; A.ga += m.gh;
    if (m.gh > m.ga) { H.w++; A.l++; H.pts += 3; }
    else if (m.gh < m.ga) { A.w++; H.l++; A.pts += 3; }
    else { H.d++; A.d++; H.pts++; A.pts++; }
  });
  const tables = {};
  GROUPS.forEach((g) => {
    tables[g] = TEAMS.filter((t) => t.group === g).map((t) => rows[t.id])
      .sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf || y.team.rating - x.team.rating);
  });
  return tables;
}

function buildR32(tables) {
  const winners = [], runners = [], thirds = [];
  GROUPS.forEach((g) => { winners.push(tables[g][0]); runners.push(tables[g][1]); thirds.push(tables[g][2]); });
  const perf = (x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf || y.team.rating - x.team.rating;
  winners.sort(perf); runners.sort(perf); thirds.sort(perf);
  const qThirds = thirds.slice(0, 8);
  const pairs = [];
  // top 8 winners vs 8 thirds (reversed), avoid same group
  const tPool = [...qThirds].reverse();
  for (let i = 0; i < 8; i++) {
    let j = tPool.findIndex((t) => t.team.group !== winners[i].team.group);
    if (j < 0) j = 0;
    pairs.push([winners[i].team, tPool.splice(j, 1)[0].team]);
  }
  // winners 9-12 vs runners 12-9
  for (let i = 0; i < 4; i++) pairs.push([winners[8 + i].team, runners[11 - i].team]);
  // remaining runners 1-8 pair off
  for (let i = 0; i < 4; i++) pairs.push([runners[i].team, runners[7 - i].team]);
  return pairs;
}

// ---------- UI ----------
const css = `
  .wc * { box-sizing: border-box; margin: 0; }
  .wc { min-height: 100vh; background: #11271f; background-image: radial-gradient(ellipse at 50% -10%, #1b3f31 0%, #11271f 55%);
    color: #f2ede0; font-family: "Avenir Next", "Trebuchet MS", "Segoe UI", sans-serif; padding: 20px 14px 60px; }
  .mono { font-family: ui-monospace, "SF Mono", Menlo, monospace; }
  .ticket { max-width: 980px; margin: 0 auto; }
  .hero { border: 1px solid #3a5c4c; border-radius: 14px; padding: 22px 24px; background: linear-gradient(135deg,#16332899,#0d201966);
    display:flex; justify-content:space-between; align-items:center; gap:14px; flex-wrap:wrap; }
  .hero h1 { font-size: 26px; letter-spacing: .06em; text-transform: uppercase; font-weight: 800; }
  .hero h1 span { color:#d8a93b; }
  .sub { color:#9db8a9; font-size:13px; margin-top:4px; }
  .btn { background:#d8a93b; color:#1a1407; border:none; border-radius:8px; padding:12px 22px; font-weight:800;
    font-size:14px; letter-spacing:.08em; text-transform:uppercase; cursor:pointer; }
  .btn:hover { background:#e8bd55; } .btn:focus-visible { outline:3px solid #f2ede0; }
  .btn.ghost { background:transparent; color:#9db8a9; border:1px solid #3a5c4c; }
  .stagebar { display:flex; gap:6px; margin:18px 0 14px; flex-wrap:wrap; }
  .pill { font-size:11px; padding:5px 10px; border-radius:999px; border:1px solid #3a5c4c; color:#9db8a9; letter-spacing:.04em; }
  .pill.done { background:#1d4434; color:#cfe7d8; } .pill.now { background:#d8a93b; color:#1a1407; border-color:#d8a93b; font-weight:700; }
  .tabs { display:flex; gap:8px; margin:18px 0 12px; flex-wrap:wrap; }
  .tab { background:none; border:1px solid #3a5c4c; color:#cfe7d8; padding:8px 16px; border-radius:8px; cursor:pointer; font-size:13px; }
  .tab.on { background:#f2ede0; color:#14291f; font-weight:700; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:10px; }
  .pickcard { display:flex; align-items:center; gap:10px; border:1px solid #3a5c4c; border-radius:10px; padding:10px 12px;
    background:#15302699; cursor:pointer; color:inherit; text-align:left; font:inherit; }
  .pickcard:hover { border-color:#d8a93b; }
  .flag { font-size:24px; } .grp { margin-left:auto; color:#7e9c8b; font-size:11px; }
  .card { border:1px solid #3a5c4c; border-radius:12px; background:#15302666; padding:14px 16px; margin-bottom:12px; }
  .mrow { display:flex; align-items:center; gap:8px; padding:7px 4px; border-bottom:1px dashed #2b4a3b; cursor:pointer; flex-wrap:wrap; }
  .mrow:last-child { border-bottom:none; }
  .score { background:#0d2018; border:1px solid #3a5c4c; border-radius:6px; padding:2px 10px; font-weight:700; min-width:58px; text-align:center; }
  .tname { flex:1; min-width:90px; } .tname.r { text-align:right; }
  .mine { color:#d8a93b; font-weight:700; }
  .ev { font-size:12px; color:#bdd5c6; padding:3px 0 3px 14px; display:flex; gap:8px; }
  .ev .m { color:#7e9c8b; width:34px; }
  table.tbl { width:100%; border-collapse:collapse; font-size:13px; }
  .tbl th { text-align:left; color:#7e9c8b; font-weight:600; font-size:11px; padding:4px 6px; border-bottom:1px solid #3a5c4c; }
  .tbl td { padding:5px 6px; border-bottom:1px solid #22413366; }
  .tbl tr.q1 td { background:#1d443455; } .tbl tr.q3 td { background:#d8a93b14; }
  .ggrid { display:grid; grid-template-columns:repeat(auto-fill,minmax(290px,1fr)); gap:12px; }
  .glabel { color:#d8a93b; font-size:12px; letter-spacing:.15em; margin-bottom:6px; font-weight:700; }
  .champ { text-align:center; padding:40px 20px; border:1px solid #d8a93b; border-radius:14px; background:linear-gradient(180deg,#d8a93b22,#15302600); margin-bottom:16px; }
  .champ .cup { font-size:54px; } .champ h2 { font-size:30px; margin:8px 0 4px; letter-spacing:.05em; }
  .note { font-size:12px; color:#7e9c8b; margin-top:10px; }
  .banner { border:1px solid #a85b4b; background:#a85b4b22; color:#f0c9bf; border-radius:10px; padding:10px 14px; margin-bottom:12px; font-size:13px; }
  @media (prefers-reduced-motion: no-preference) { .card { animation: rise .25s ease; } @keyframes rise { from { opacity:0; transform:translateY(6px);} } }
`;

const EvIcon = ({ t }) => (t === "goal" ? "⚽" : t === "yellow" ? "🟨" : "🟥");

function MatchRow({ m, myId }) {
  const [open, setOpen] = useState(false);
  const cls = (t) => "tname" + (t.id === myId ? " mine" : "");
  return (
    <div>
      <div className="mrow" onClick={() => setOpen(!open)} role="button" tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setOpen(!open)}>
        <span className={cls(m.h) + " r"}>{m.h.name} {m.h.flag}</span>
        <span className="score mono">{m.gh}–{m.ga}</span>
        <span className={cls(m.a)}>{m.a.flag} {m.a.name}</span>
        <span style={{ fontSize: 11, color: "#7e9c8b" }}>
          {m.pens ? `pens ${m.pens[0]}–${m.pens[1]}` : m.et ? "AET" : ""}
        </span>
      </div>
      {open && m.events.map((e, i) => (
        <div className="ev" key={i}>
          <span className="m mono">{e.min}'</span>
          <span><EvIcon t={e.type} /> {e.player} <span style={{ color: "#7e9c8b" }}>({e.side === "h" ? m.h.name : m.a.name})</span></span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [myId, setMyId] = useState(null);
  const [stage, setStage] = useState(0); // next stage to simulate
  const [groupResults, setGroupResults] = useState([[], [], []]); // per matchday
  const [koResults, setKoResults] = useState({}); // stageIdx -> matches
  const [thirdPlace, setThirdPlace] = useState(null);
  const [tab, setTab] = useState("team");

  const tables = useMemo(() => computeTables(groupResults), [groupResults]);
  const me = TEAMS.find((t) => t.id === myId);

  const allMatches = [...groupResults.flat(), ...Object.values(koResults).flat(), ...(thirdPlace ? [thirdPlace] : [])];
  const myMatches = allMatches.filter((m) => m.h.id === myId || m.a.id === myId);
  const champion = koResults[7]?.[0]?.winner || null;
  const eliminated = me && stage > 3 && !allMatches.length ? false :
    me && (() => {
      if (stage <= 3) return stage === 3 && !buildR32IfReady()?.some(p => p[0].id === myId || p[1].id === myId);
      const last = myMatches[myMatches.length - 1];
      return last && last.winner && last.winner.id !== myId && last !== thirdPlace;
    })();

  function buildR32IfReady() {
    return stage >= 3 ? buildR32(tables) : null;
  }

  function advance() {
    if (stage < 3) {
      const md = GROUPS.flatMap((g) => {
        const ids = TEAMS.filter((t) => t.group === g);
        return groupFixtures(ids)[stage].map(([h, a]) => simMatch(h, a, false));
      });
      const next = [...groupResults]; next[stage] = md;
      setGroupResults(next); setStage(stage + 1);
    } else if (stage === 3) {
      const pairs = buildR32(tables);
      setKoResults({ 3: pairs.map(([h, a]) => simMatch(h, a, true)) });
      setStage(4);
    } else if (stage < 7) {
      const prev = koResults[stage - 1];
      const winners = prev.map((m) => m.winner);
      const matches = [];
      for (let i = 0; i < winners.length; i += 2) matches.push(simMatch(winners[i], winners[i + 1], true));
      setKoResults({ ...koResults, [stage]: matches });
      if (stage === 6) {
        const losers = prev.map((m) => (m.winner.id === m.h.id ? m.a : m.h));
        // wait: third place uses SF losers — computed at final time below
      }
      setStage(stage + 1);
    } else if (stage === 7) {
      const sf = koResults[6];
      const losers = sf.map((m) => (m.winner.id === m.h.id ? m.a : m.h));
      setThirdPlace(simMatch(losers[0], losers[1], true));
      const finalists = sf.map((m) => m.winner);
      setKoResults({ ...koResults, 7: [simMatch(finalists[0], finalists[1], true)] });
      setStage(8);
    }
  }

  function reset() {
    setMyId(null); setStage(0); setGroupResults([[], [], []]); setKoResults({}); setThirdPlace(null); setTab("team");
  }

  // ---- team picker ----
  if (myId === null) {
    return (
      <div className="wc"><style>{css}</style>
        <div className="ticket">
          <div className="hero"><div>
            <h1>World Cup <span>2026</span> Simulator</h1>
            <div className="sub">48 teams · 12 groups · real draw. Pick the team you're following — everyone else gets simulated too.</div>
          </div></div>
          <div style={{ marginTop: 18 }}>
            {GROUPS.map((g) => (
              <div key={g} style={{ marginBottom: 16 }}>
                <div className="glabel">GROUP {g}</div>
                <div className="grid">
                  {TEAMS.filter((t) => t.group === g).map((t) => (
                    <button key={t.id} className="pickcard" onClick={() => setMyId(t.id)}>
                      <span className="flag">{t.flag}</span><span>{t.name}</span>
                      <span className="grp mono">#{t.rank}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const lastStageLabel = stage < 8 ? STAGES[stage] : null;
  const myAlive = !champion && me && (stage < 4 || (() => {
    const lastKo = myMatches.filter(m => m.pens !== undefined || m.winner !== undefined).slice(-1)[0];
    if (stage === 4 && !koResults[3]) return true;
    const inLastRound = koResults[stage - 1]?.some(m => m.h.id === myId || m.a.id === myId);
    return inLastRound ? koResults[stage - 1].some(m => m.winner?.id === myId) :
      stage === 4 ? buildR32(tables).some(p => p[0].id === myId || p[1].id === myId) : false;
  })());

  return (
    <div className="wc"><style>{css}</style>
      <div className="ticket">
        <div className="hero">
          <div>
            <h1>{me.flag} {me.name} <span>· WC 2026</span></h1>
            <div className="sub">Group {me.group} · FIFA rank #{me.rank}</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {stage < 8 && <button className="btn" onClick={advance}>Simulate {STAGES[stage]}</button>}
            <button className="btn ghost" onClick={reset}>Restart</button>
          </div>
        </div>

        <div className="stagebar">
          {STAGES.map((s, i) => (
            <span key={s} className={"pill" + (i < stage ? " done" : i === stage ? " now" : "")}>{s}</span>
          ))}
        </div>

        {champion && (
          <div className="champ">
            <div className="cup">🏆</div>
            <h2>{champion.flag} {champion.name}</h2>
            <div className="sub">World Champions 2026
              {thirdPlace && <> · Third place: {thirdPlace.winner.flag} {thirdPlace.winner.name}</>}
              {champion.id === myId ? " — your team did it." : ""}
            </div>
          </div>
        )}

        {me && stage >= 4 && !champion && !koResults[stage - 1]?.some(m => m.winner?.id === myId) &&
          !(stage === 4 && buildR32(tables).some(p => p[0].id === myId || p[1].id === myId)) &&
          myMatches.length > 0 && (
          <div className="banner">{me.flag} {me.name} are out of the tournament. The simulation continues without them.</div>
        )}

        <div className="tabs">
          {[["team", `My team`], ["groups", "Groups"], ["bracket", "Knockouts"], ["all", "All results"]].map(([k, l]) => (
            <button key={k} className={"tab" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>

        {tab === "team" && (
          <div className="card">
            <div className="glabel">{me.name} — match log</div>
            {myMatches.length === 0 && <div className="sub">No matches yet. Hit “Simulate {STAGES[stage]}”.</div>}
            {myMatches.map((m, i) => <MatchRow key={i} m={m} myId={myId} />)}
          </div>
        )}

        {tab === "groups" && (
          <div className="ggrid">
            {GROUPS.map((g) => (
              <div className="card" key={g}>
                <div className="glabel">GROUP {g}</div>
                <table className="tbl">
                  <thead><tr><th></th><th>Team</th><th>P</th><th>GD</th><th>Pts</th></tr></thead>
                  <tbody>
                    {tables[g].map((r, i) => (
                      <tr key={r.team.id} className={i < 2 ? "q1" : i === 2 ? "q3" : ""}>
                        <td>{i + 1}</td>
                        <td className={r.team.id === myId ? "mine" : ""}>{r.team.flag} {r.team.name}</td>
                        <td className="mono">{r.p}</td><td className="mono">{r.gf - r.ga}</td>
                        <td className="mono" style={{ fontWeight: 700 }}>{r.pts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
            <div className="note" style={{ gridColumn: "1 / -1" }}>Top two advance (shaded green); best eight third-place teams (gold tint) also reach the round of 32.</div>
          </div>
        )}

        {tab === "bracket" && (
          <div>
            {[3, 4, 5, 6, 7].map((s) => koResults[s] && (
              <div className="card" key={s}>
                <div className="glabel">{STAGES[s].toUpperCase()}</div>
                {koResults[s].map((m, i) => <MatchRow key={i} m={m} myId={myId} />)}
              </div>
            ))}
            {thirdPlace && (
              <div className="card">
                <div className="glabel">THIRD-PLACE MATCH</div>
                <MatchRow m={thirdPlace} myId={myId} />
              </div>
            )}
            {!koResults[3] && <div className="card sub">Knockouts unlock after Matchday 3.</div>}
          </div>
        )}

        {tab === "all" && (
          <div>
            {groupResults.map((md, i) => md.length > 0 && (
              <div className="card" key={i}>
                <div className="glabel">MATCHDAY {i + 1}</div>
                {md.map((m, j) => <MatchRow key={j} m={m} myId={myId} />)}
              </div>
            ))}
            {[3, 4, 5, 6, 7].map((s) => koResults[s] && (
              <div className="card" key={s}>
                <div className="glabel">{STAGES[s].toUpperCase()}</div>
                {koResults[s].map((m, i) => <MatchRow key={i} m={m} myId={myId} />)}
              </div>
            ))}
            {allMatches.length === 0 && <div className="card sub">Nothing simulated yet.</div>}
          </div>
        )}

        <div className="note">
          Strength model: FIFA rankings (April 2026) drive expected goals via a Poisson model; scorers weighted by key-player ratings.
          Round-of-32 pairings use simplified seeding, not FIFA's official third-place allocation table. Click any match to expand its events.
        </div>
      </div>
    </div>
  );
}
