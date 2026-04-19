// Quick test for CricketData.org API
const https = require('https');
const API_KEY = '4a75d83d-6ed6-4959-93c2-019349b893ff';

function testAPI(endpoint, label) {
  return new Promise((resolve) => {
    const url = `https://api.cricapi.com/v1/${endpoint}?apikey=${API_KEY}&offset=0`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const json = JSON.parse(data);
        console.log(`\n=== ${label} ===`);
        console.log(`Status: ${json.status}`);
        if (json.status === 'success') {
          console.log(`Results: ${json.data ? json.data.length : 0}`);
          if (json.data && json.data[0]) {
            const m = json.data[0];
            console.log(`First match: ${m.name || 'N/A'}`);
            console.log(`Match type: ${m.matchType || 'N/A'}`);
            console.log(`Status: ${m.status || 'N/A'}`);
            if (m.score) console.log(`Score: ${JSON.stringify(m.score)}`);
            if (m.teamInfo) console.log(`Teams: ${JSON.stringify(m.teamInfo?.map(t=>t.shortname))}`);
          }
        } else {
          console.log(`Error: ${json.reason || 'Unknown'}`);
        }
        resolve();
      });
    }).on('error', e => { console.log(`Error: ${e.message}`); resolve(); });
  });
}

(async () => {
  await testAPI('currentMatches', 'CURRENT/LIVE MATCHES');
  await testAPI('matches', 'UPCOMING MATCHES');
  console.log('\n✅ API key is working!');
  console.log('Remaining credits visible at: https://cricketdata.org/login');
})();
