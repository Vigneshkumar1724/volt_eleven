const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Match = require('../models/match');
const cricketService = require('../services/cricketDataService');

// GET /api/matches/current - Live/recent matches
router.get('/current', auth, async (req, res) => {
    try {
        const matches = await cricketService.getCurrentMatches();
        res.json(matches);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/matches/upcoming - Upcoming matches
router.get('/upcoming', auth, async (req, res) => {
    try {
        const matches = await cricketService.getUpcomingMatches();
        res.json(matches);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/matches/:id - Match details + players
router.get('/:id', auth, async (req, res) => {
    try {
        const match = await Match.findById(req.params.id);
        if (!match) return res.status(404).json({ message: 'Match not found' });

        // If players not populated, fetch from API squad endpoint
        if (!match.players || match.players.length === 0) {
            const squads = await cricketService.getSquad(match.apiMatchId);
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
            match.players = allPlayers;
            await match.save();
        }

        res.json(match);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/matches/sync - Admin sync (manual)
router.post('/sync', auth, async (req, res) => {

    try {
        const matches = await cricketService.getCurrentMatches();
        let synced = 0;

        for (const m of matches) {
            let match = await Match.findOne({ apiMatchId: m.id });
            if (!match) {
                match = new Match({
                    apiMatchId: m.id,
                    name: m.name,
                    matchType: m.matchType,
                    team1: m.teamInfo?.[0] ? { name: m.teamInfo[0].name, shortName: m.teamInfo[0].shortname, img: m.teamInfo[0].img } : {},
                    team2: m.teamInfo?.[1] ? { name: m.teamInfo[1].name, shortName: m.teamInfo[1].shortname, img: m.teamInfo[1].img } : {},
                    venue: m.venue,
                    startTime: m.dateTimeGMT,
                    statusText: m.status,
                    score: m.score || [],
                    status: 'upcoming'
                });
            }
            match.lastSynced = new Date();
            await match.save();
            synced++;
        }

        res.json({ message: `Synced ${synced} matches` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
