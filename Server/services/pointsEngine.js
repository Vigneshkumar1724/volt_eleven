const cricketService = require('./cricketDataService');
const Team = require('../models/Team');
const Contest = require('../models/contest');
const Match = require('../models/match');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// ========================================================
// SCORING RULES (Bowler-heavy! Tweak numbers anytime)
// ========================================================
const POINTS = {
    batting: {
        run: 1,           // per run scored
        four: 1,            // per boundary
        six: 2,             // per six
        half_century: 8,    // 50+ runs bonus
        century: 16,        // 100+ runs bonus
        duck: -4,           // out for 0
    },
    bowling: {
        wicket: 25,         // per wicket (buffed! standard is 10-15)
        maiden: 12,         // per maiden over
        three_wickets: 10,  // bonus for 3 wickets
        four_wickets: 20,   // bonus for 4 wickets
        five_wickets: 35,   // bonus for 5 wickets
    },
    fielding: {
        catch: 10,
        stumping: 15,
        runout: 12,
    }
};

// ========================================================
// STEP 1: Calculate points for ONE player from scorecard
// ========================================================
function calculateBattingPoints(batting) {
    let points = 0;

    // Core runs and boundaries
    points += (batting.r || 0) * POINTS.batting.run;
    points += (batting["4s"] || 0) * POINTS.batting.four;
    points += (batting["6s"] || 0) * POINTS.batting.six;

    // Milestones
    if (batting.r >= 100) {
        points += POINTS.batting.century;
    } else if (batting.r >= 50) {
        points += POINTS.batting.half_century;
    }

    // Duck penalty (out for 0, and not 'not out')
    if (batting.r === 0 && batting.dismissal && batting.dismissal.toLowerCase() !== 'not out') {
        points += POINTS.batting.duck;
    }

    return points;
}

function calculateBowlingPoints(bowling) {
    let points = 0;

    // Wickets and Maidens
    points += (bowling.w || 0) * POINTS.bowling.wicket;
    points += (bowling.m || 0) * POINTS.bowling.maiden;

    // Haul bonuses
    if (bowling.w >= 5) {
        points += POINTS.bowling.five_wickets;
    } else if (bowling.w === 4) {
        points += POINTS.bowling.four_wickets;
    } else if (bowling.w === 3) {
        points += POINTS.bowling.three_wickets;
    }

    return points;
}

// ========================================================
// STEP 2: Match a scorecard player to a team's player
// Uses the API player ID for reliable matching
// ========================================================
function findPlayerStats(apiPlayerId, scorecard) {
    // scorecard is an array of innings
    // each innings has batting[] and bowling[]
    // Each batsman/bowler has: { batsman: { id, name }, r, b, "4s", "6s", ... }
    //                          { batsman: { id, name }, r, w, o, eco, ... }

    let battingStats = null;
    let bowlingStats = null;

    // Loop through each inning in the scorecard
    for (const inning of scorecard) {
        
        // Find if this player batted in this inning
        if (inning.batting) {
            const foundBatter = inning.batting.find(b => b.batsman && b.batsman.id === apiPlayerId);
            if (foundBatter) {
                battingStats = foundBatter;
            }
        }

        // Find if this player bowled in this inning
        if (inning.bowling) {
            const foundBowler = inning.bowling.find(b => b.bowler && b.bowler.id === apiPlayerId);
            if (foundBowler) {
                bowlingStats = foundBowler;
            }
        }
    }

    return { battingStats, bowlingStats };
}

// ========================================================
// STEP 3: Calculate total points for one team (11 players)
// Applies captain (2x) and vice-captain (1.5x) multipliers
// ========================================================
function calculateTeamPoints(team, scorecard) {
    let totalPoints = 0;

    team.players.forEach(player => {
        const { battingStats, bowlingStats } = findPlayerStats(player.playerId, scorecard);

        let playerPoints = 0;

        if (battingStats) {
            playerPoints += calculateBattingPoints(battingStats);
        }
        if (bowlingStats) {
            playerPoints += calculateBowlingPoints(bowlingStats);
        }

        // Apply captain/vice-captain multipliers
        if (player.playerId === team.captain) {
            playerPoints *= 2;       // Captain gets 2x points!
        } else if (player.playerId === team.viceCaptain) {
            playerPoints *= 1.5;     // Vice-captain gets 1.5x
        }

        totalPoints += playerPoints;
    });

    return Math.round(totalPoints * 10) / 10; // round to 1 decimal
}

// ========================================================
// STEP 4: Main function — update ALL teams in a contest
// Call this after a match ends (or manually trigger it)
// ========================================================
async function updateContestPoints(contestId) {
    // 1. Find the contest
    const contest = await Contest.findById(contestId).populate('matchId');
    if (!contest) throw new Error('Contest not found');

    const match = contest.matchId;

    // 2. Fetch live scorecard from CricketData.org API
    const scorecardData = await cricketService.getScorecard(match.apiMatchId);
    const scorecard = scorecardData.scorecard; // the innings array

    // 3. For each participant, find their team and calculate points
    const updatedParticipants = [];

    for (const participant of contest.participants) {
        const team = await Team.findOne({
            userId: participant.userId,
            contestId: contestId
        });

        if (!team) continue;

        // Calculate this team's total points
        const totalPoints = calculateTeamPoints(team, scorecard);

        // Save points to the team document
        team.points = totalPoints;
        await team.save();

        updatedParticipants.push({
            userId: participant.userId,
            points: totalPoints
        });
    }

    // 4. Sort by points → assign ranks
    updatedParticipants.sort((a, b) => b.points - a.points);

    // 5. Update ranks in contest participants
    for (let i = 0; i < contest.participants.length; i++) {
        const rank = updatedParticipants.findIndex(
            p => p.userId.toString() === contest.participants[i].userId.toString()
        ) + 1;
        contest.participants[i].rank = rank;
        contest.participants[i].points = updatedParticipants[rank - 1]?.points || 0;
    }

    await contest.save();

    return {
        contestId,
        totalTeams: updatedParticipants.length,
        leaderboard: updatedParticipants
    };
}

// ========================================================
// STEP 5: Distribute prizes to winners
// ========================================================
async function distributePrizes(contestId) {
    const contest = await Contest.findById(contestId).populate('participants.userId');
    if (!contest) throw new Error('Contest not found');

    if (contest.status === 'closed') {
        throw new Error('Prizes already distributed for this contest');
    }

    const participants = [...contest.participants].sort((a, b) => a.rank - b.rank);
    const prizePool = contest.prizePool || 0;

    if (prizePool > 0 && participants.length > 0) {
        // Simple distribution: 1st goes 50%, 2nd goes 30%, 3rd goes 20%
        let distribution = [0.5, 0.3, 0.2];
        if (participants.length === 1) distribution = [1.0];
        else if (participants.length === 2) distribution = [0.7, 0.3];

        for (let i = 0; i < participants.length && i < distribution.length; i++) {
            const p = participants[i];
            if (p.rank > 0) {
                const prize = Math.round(prizePool * distribution[i]);
                if (prize > 0) {
                    const user = await User.findById(p.userId._id || p.userId);
                    if (user) {
                        user.walletBalance += prize;
                        await user.save();

                        await Transaction.create({
                            user: user._id,
                            amount: prize,
                            type: 'contest_win',
                            description: `Won Prize (Rank ${p.rank}) in Contest: ${contest.name || 'Contest'}`,
                            status: 'success'
                        });
                    }
                }
            }
        }
    }

    contest.status = 'closed';
    await contest.save();

    return { message: 'Prizes distributed successfully', contestId };
}

module.exports = { updateContestPoints, calculateTeamPoints, distributePrizes };
