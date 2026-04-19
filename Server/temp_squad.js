require('dotenv').config();
const m = require('mongoose');
const cricketService = require('./services/cricketDataService');

m.connect(process.env.MONGODB_URI).then(async () => {
    const squads = await cricketService.getSquad('b481f31f-5ad7-4218-8a6e-16fc34d38048');
    const roleMap = { 'Batsman': 'batsman', 'Bowler': 'bowler', 'All-Rounder': 'allrounder', 'WK-Batsman': 'wicketkeeper', 'Batting Allrounder': 'allrounder', 'Bowling Allrounder': 'allrounder' };
    
    const allPlayers = [];
    for (const team of squads) {
        if (team.players) {
            team.players.forEach(p => {
                allPlayers.push({
                    playerId: p.id,
                    name: p.name,
                    team: team.teamName,
                    role: roleMap[p.playingRole] || roleMap[p.role] || 'batsman',
                    credits: 8
                });
            });
        }
    }
    
    console.log('Total players:', allPlayers.length);
    allPlayers.forEach(p => console.log(p.name, '|', p.team, '|', p.role));

    // Save to DB
    await m.connection.db.collection('matches').updateOne(
        { apiMatchId: 'b481f31f-5ad7-4218-8a6e-16fc34d38048' },
        { $set: { players: allPlayers } }
    );
    console.log('\nSaved to DB!');
    process.exit();
});
