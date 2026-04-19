const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Team = require('../models/Team');
const Match = require('../models/match');
const Contest = require('../models/contest');
const validateTeam = require('../utils/validateTeam');

// POST /api/teams — Create a team for a contest
router.post('/', auth, async (req, res) => {
    try {
        const { contestId, players, captain, viceCaptain, teamName } = req.body;

        // TODO 1: Find the contest (and populate matchId)
        //   → Contest.findById(contestId).populate('matchId')
        //   → if not found, return 404
        const contest = await Contest.findById(contestId).populate('matchId');
        if (!contest) {
            return res.status(404).json({ message: 'Contest not found' });
        }

        // TODO 2: Check user has joined this contest
        //   → contest.participants.some(p => p.userId.toString() === ...)
        //   → if not joined, return 400 "Join the contest first!"
        const userJoined = contest.participants.some(p => p.userId.toString() === req.user._id.toString());
        if (!userJoined) {
            return res.status(404).json({ message: 'Join the contest first!' });
        }
        // TODO 3: Check user doesn't already have a team for this contest
        //   → Team.findOne({ userId: req.user._id, contestId })
        //   → if exists, return 400 "Already have a team"
        const teamExist = await Team.findOne({ userId: req.user._id, contestId })
        if (teamExist) {
            return res.status(404).json({ message: "Already have a team" })
        }
        // TODO 4: Validate team — THIS IS THE BIG ONE!
        //   Check all these and collect errors[]:
        //   a) players.length === 11
        //   b) totalCredits <= 100
        //   c) max 7 from one team (count per team)
        //   d) captain & viceCaptain are in the players list
        //   e) captain !== viceCaptain
        //   f) Role counts: WK 1-4, BAT 3-6, AR 1-4, BOWL 2-5
        //   → if errors.length > 0, return 400 with errors
        const errors = validateTeam(players);
        if (errors.length > 0) {
            return res.status(400).json({ message: errors });
        }

        // TODO 5: Calculate creditUsed and creditRemaining
        const creditUsed = players.reduce((sum, p) => sum + (p.credits || 0), 0);
        const creditRemaining = 100 - creditUsed;
        // TODO 6: Create the team with Team.create({...})
        const team = await Team.create({
            userId: req.user._id,
            matchId: contest.matchId._id,
            contestId,
            teamName,
            players,
            captain,
            viceCaptain,
            creditUsed,
            creditRemaining
        })
        // TODO 7: Link team to contest participant
        //   → find the participant in contest.participants
        //   → set participant.teamId = team._id
        //   → await contest.save()
        const participant = contest.participants.find(p => p.userId.toString() === req.user._id.toString());
        participant.teamId = team._id;
        await contest.save()

        // TODO 8: Return 201 with the team
        res.status(201).json({
            message: 'Team Created Successfully',
            team
        });
    } catch (err) {
        res.status(500).json({ message: err.message }); s
    }
});

// GET /api/teams/:contestId — Get my team for a contest
router.get('/:contestId', auth, async (req, res) => {
    try {
        // TODO: Find team by userId + contestId
        //   → Team.findOne({ userId: req.user._id, contestId: req.params.contestId })
        const getTeam = await Team.findOne({ userId: req.user._id, contestId: req.params.contestId })
        if (!getTeam) return res.status(404).json({ message: 'No team found for this contest' });
        res.json(getTeam);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/teams/:id — Edit team (only before match starts!)
router.put('/:id', auth, async (req, res) => {
    try {
        // TODO 1: Find team by ID
        const team = await Team.findById(req.params.id);
        if (!team) return res.status(404).json({ message: 'Team not found' });

        // TODO 2: Check team.userId === req.user._id (only owner can edit)
        if (team.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only owner can edit' });
        }

        // TODO 3: Check match hasn't started (find match, check status !== 'live')
        const match = await Match.findById(team.matchId);
        if (match && match.status !== 'upcoming') {
            return res.status(400).json({ message: 'Deadline finished, Match Already Started!' });
        }

        // TODO 4: Validate new players (same validation as create)
        const { players, captain, viceCaptain, teamName } = req.body;
        const errors = validateTeam(players);
        if (errors.length > 0) {
            return res.status(400).json({ message: 'Invalid team', errors });
        }

        // TODO 5: Update team fields + save
        const creditUsed = players.reduce((sum, p) => sum + (p.credits || 0), 0);
        team.players = players;
        team.captain = captain;
        team.viceCaptain = viceCaptain;
        team.teamName = teamName || team.teamName;
        team.creditUsed = creditUsed;
        team.creditRemaining = 100 - creditUsed;
        team.updatedAt = new Date();
        await team.save();

        res.json({ message: 'Team updated!', team });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
