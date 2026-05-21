const https = require('https');

const API_KEY = 'cea9362cb2msh973c047b6a7a496p13deeajsna96056389a55';
const HOST = 'cricbuzz-cricket.p.rapidapi.com';

const options = {
  method: 'GET',
  headers: {
    'X-RapidAPI-Key': API_KEY,
    'X-RapidAPI-Host': HOST
  }
};

const req = https.request(`https://${HOST}/matches/v1/live`, options, (res) => {
  let chunks = [];
  res.on('data', (d) => chunks.push(d));
  res.on('end', () => {
    const data = Buffer.concat(chunks).toString();
    try {
      const json = JSON.parse(data);
      console.log("Live Matches Snippet:");
      
      let matchId = null;
      if (json.typeMatches && json.typeMatches.length > 0) {
        // Let's iterate to find a valid match
        for (const typeMatch of json.typeMatches) {
          if (typeMatch.seriesMatches && typeMatch.seriesMatches.length > 0) {
            for (const series of typeMatch.seriesMatches) {
              if (series.seriesAdWrapper && series.seriesAdWrapper.matches) {
                const match = series.seriesAdWrapper.matches[0];
                matchId = match.matchInfo.matchId;
                console.log("Match Info:");
                console.log(JSON.stringify(match, null, 2));
                break;
              }
            }
          }
          if (matchId) break;
        }
      }
      
      if (matchId) {
        console.log("Fetching scorecard for matchId:", matchId);
        // Let's try leanback endpoint as it often has the live mini-score stats
        const req2 = https.request(`https://${HOST}/mcenter/v1/${matchId}/leanback`, options, (res2) => {
          let chunks2 = [];
          res2.on('data', (d) => chunks2.push(d));
          res2.on('end', () => {
            const scard = JSON.parse(Buffer.concat(chunks2).toString());
            console.log("Leanback snippet:");
            console.log(JSON.stringify(scard.miniscore || scard, null, 2));
          });
        });
        req2.end();
      } else {
        console.log("No match found", json);
      }
    } catch (e) {
      console.error(e, data);
    }
  });
});

req.on('error', (error) => {
  console.error(error);
});

req.end();
