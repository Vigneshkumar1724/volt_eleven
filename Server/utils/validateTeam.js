function validateTeam(players) {
    const errors = [];

    if (players.length !== 11) errors.push('Team must have exactly 11 players');

    const totalCredits = players.reduce((sum, p) => sum + p.credits, 0);
    if (totalCredits > 100) errors.push('Total credits exceed 100');


    // Count players per team
    const teamCounts = {};
    players.forEach(p => {
        teamCounts[p.team] = (teamCounts[p.team] || 0) + 1;
    });
    Object.entries(teamCounts).forEach(([team, count]) => {
        if (count > 7) errors.push(`Max 7 players from ${team}`);
    });

    // ... add role validations (min/max per role)
    let batsman = 0;
    let bowler = 0;
    let allrounder = 0;
    let wicketkeeper = 0;
    players.forEach(p => {
        if (p.role === "batsman") {
            batsman += 1;
        }
        if (p.role === "bowler") {
            bowler += 1;
        }
        if (p.role === "allrounder") {
            allrounder += 1;
        }
        if (p.role === "wicketkeeper") {
            wicketkeeper += 1;
        }
    })
    if (batsman < 1) errors.push('Min 1 Batsman Required');
    if (bowler < 1) errors.push('Min 1 bowler Required');
    if (allrounder < 1) errors.push('Min 1 allrounder Required');
    if (wicketkeeper < 1) errors.push('Min 1 wicketkeeper Required');
    return errors;
}

module.exports = validateTeam;
