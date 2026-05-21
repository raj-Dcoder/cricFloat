const API_KEY = import.meta.env.VITE_CRICKET_API_KEY; // Using existing key from env
const API_HOST = 'cricbuzz-cricket.p.rapidapi.com';

const MOCK_DATA = [{
  id: "mock-1",
  match: "CSK vs RCB - Final",
  status: "RCB requires 64 from 28 balls",
  battingTeam: "RCB",
  score: "142/3",
  overs: "15.2",
  batters: [
    { name: "V Kohli", runs: 68, balls: 42, striker: true },
    { name: "G Maxwell", runs: 24, balls: 14, striker: false }
  ],
  bowler: { name: "R Jadeja", overs: "3.2", runs: 28, wickets: 1 },
  recentBalls: [ '1', '4', 'W', '0', '6', '2' ]
}, {
  id: "mock-2",
  match: "IND vs AUS - Test",
  status: "Day 3: Session 2",
  battingTeam: "IND",
  score: "250/4",
  overs: "80.0",
  batters: [
    { name: "Rohit S", runs: 120, balls: 180, striker: true },
    { name: "Gill", runs: 45, balls: 60, striker: false }
  ],
  bowler: { name: "Starc", overs: "15.0", runs: 45, wickets: 2 },
  recentBalls: [ '0', '0', '0', '1', '0', '0' ]
}, {
  id: "mock-3",
  match: "ENG vs SA - T20",
  status: "ENG needs 12 from 6",
  battingTeam: "ENG",
  score: "180/5",
  overs: "19.0",
  batters: [
    { name: "Buttler", runs: 85, balls: 40, striker: true }, 
    { name: "Ali", runs: 12, balls: 8, striker: false }
  ],
  bowler: { name: "Rabada", overs: "3.0", runs: 30, wickets: 1 },
  recentBalls: ['1', 'W', '4', '6', '1', '0']
}, {
  id: "mock-4",
  match: "NZ vs WI - ODI",
  status: "Innings Break",
  battingTeam: "NZ",
  score: "320/8",
  overs: "50.0",
  batters: [
    { name: "Striker", runs: 0, balls: 0, striker: true },
    { name: "Non-Striker", runs: 0, balls: 0, striker: false }
  ],
  bowler: { name: "Current Bowler", overs: "0", runs: 0, wickets: 0 },
  recentBalls: []
}, {
  id: "mock-5",
  match: "PAK vs SL - Test",
  status: "Day 1: Stumps",
  battingTeam: "PAK",
  score: "120/2",
  overs: "45.0",
  batters: [
    { name: "Striker", runs: 0, balls: 0, striker: true },
    { name: "Non-Striker", runs: 0, balls: 0, striker: false }
  ],
  bowler: { name: "Current Bowler", overs: "0", runs: 0, wickets: 0 },
  recentBalls: []
}];

export const fetchLiveMatches = async () => {
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    return new Promise((resolve) => setTimeout(() => resolve(MOCK_DATA), 500));
  }

  try {
    const response = await fetch(`https://${API_HOST}/matches/v1/live`, {
      headers: { 'X-RapidAPI-Key': API_KEY, 'X-RapidAPI-Host': API_HOST }
    });
    const json = await response.json();
    let activeMatches = [];

    if (json.typeMatches) {
      json.typeMatches.forEach(typeMatch => {
        if (typeMatch.seriesMatches) {
          typeMatch.seriesMatches.forEach(seriesMatch => {
            if (seriesMatch.seriesAdWrapper && seriesMatch.seriesAdWrapper.matches) {
              seriesMatch.seriesAdWrapper.matches.forEach(m => {
                activeMatches.push(m);
              });
            }
          });
        }
      });
    }

    if (activeMatches.length === 0) return MOCK_DATA;

    return activeMatches.map(m => {
      const info = m.matchInfo;
      const t1 = info.team1?.teamSName || "T1";
      const t2 = info.team2?.teamSName || "T2";
      
      const batTeamId = info.currBatTeamId;
      const isTeam1Batting = batTeamId === info.team1?.teamId;
      const battingTeamName = isTeam1Batting ? t1 : t2;

      let runs = 0, wickets = 0, overs = 0;
      if (m.matchScore) {
        const tScore = isTeam1Batting ? m.matchScore.team1Score : m.matchScore.team2Score;
        if (tScore) {
          const inngs = tScore.inngs2 || tScore.inngs1 || {};
          runs = inngs.runs || 0;
          wickets = inngs.wickets || 0;
          overs = inngs.overs || 0;
        }
      }

      return {
        id: info.matchId,
        match: `${t1} vs ${t2}`,
        status: info.status || "In Progress",
        battingTeam: battingTeamName,
        score: `${runs}/${wickets}`,
        overs: `${overs}`,
        batters: [{ name: "Loading...", runs: 0, balls: 0, striker: true }],
        bowler: { name: "Loading...", overs: "0", runs: 0, wickets: 0 },
        recentBalls: []
      };
    });
  } catch (error) {
    console.error("Failed to fetch live matches", error);
    return MOCK_DATA;
  }
};

export const fetchMatchDetails = async (matchSummary) => {
  if (!API_KEY || API_KEY === 'your_api_key_here' || matchSummary.id.toString().startsWith('mock')) {
    return new Promise(r => setTimeout(() => r(matchSummary), 200));
  }

  try {
    const response = await fetch(`https://${API_HOST}/mcenter/v1/${matchSummary.id}/leanback`, {
      headers: { 'X-RapidAPI-Key': API_KEY, 'X-RapidAPI-Host': API_HOST }
    });
    const json = await response.json();
    const lean = json.miniscore || json;

    const batters = [];
    if (lean.batsmanstriker && lean.batsmanstriker.name) {
      batters.push({
        name: lean.batsmanstriker.name,
        runs: lean.batsmanstriker.runs,
        balls: lean.batsmanstriker.balls,
        striker: true
      });
    }
    if (lean.batsmannonstriker && lean.batsmannonstriker.name) {
      batters.push({
        name: lean.batsmannonstriker.name,
        runs: lean.batsmannonstriker.runs,
        balls: lean.batsmannonstriker.balls,
        striker: false
      });
    }

    let bowler = matchSummary.bowler;
    if (lean.bowlerstriker && lean.bowlerstriker.name) {
      bowler = {
        name: lean.bowlerstriker.name,
        overs: lean.bowlerstriker.overs,
        runs: lean.bowlerstriker.runs,
        wickets: lean.bowlerstriker.wickets
      };
    }

    let recentBalls = [];
    if (lean.curovsstats) {
      const balls = lean.curovsstats.split(' ').filter(b => b && b !== '|' && b !== '...' && b !== '..');
      recentBalls = balls.slice(-6);
    }

    let scoreStr = matchSummary.score;
    let oversStr = matchSummary.overs;
    
    if (lean.batteamscore) {
      scoreStr = `${lean.batteamscore.teamscore}/${lean.batteamscore.teamwkts || 0}`;
    }
    if (lean.inningsscores && lean.inningsid) {
       const currentInnings = lean.inningsscores.inningsscore?.find(i => i.inningsid === lean.inningsid);
       if (currentInnings) {
         oversStr = `${currentInnings.overs}`;
       }
    }

    return {
      ...matchSummary,
      score: scoreStr,
      overs: oversStr,
      batters: batters.length > 0 ? batters : matchSummary.batters,
      bowler: bowler,
      recentBalls: recentBalls,
      status: lean.custstatus || matchSummary.status
    };
  } catch(e) {
    console.error("Match detail fetch failed", e);
    return matchSummary;
  }
};
