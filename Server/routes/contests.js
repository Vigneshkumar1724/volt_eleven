const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Contest = require('../models/contest');
const Match = require('../models/match');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const generateCode = require('../utils/generateCode');
const { updateContestPoints, distributePrizes } = require('../services/pointsEngine');

// POST /api/contests — Create a new contest
router.post('/', auth, async (req, res) => {
    try {
        const { matchId, name, entryFee, maxPlayers, type, prizePool, winningAmount, spotsLeft, status } = req.body;

        // TODO: Validate match exists
        const matchExists = await Match.findOne({
            apiMatchId: matchId
        })
        if (!matchExists) {
            return res.status(404).json({ message: 'Match not found' });
        }
        // TODO: Chck wallet balance >= entryFee
        const user = await User.findById(req.user._id);
        if (user.walletBalance < entryFee) {
            return res.status(400).json({ message: 'Low Balance' });
        }
        // TODO: Generate joinCode
        const joinCode = generateCode();
        // TODO: Create contest with creator as first participant
        const contest = await Contest.create({
            matchId: matchExists._id,   // Use MongoDB _id, not the API UUID string
            name: name,
            entryFee: entryFee,
            maxPlayers: maxPlayers,
            type: type,
            prizePool: prizePool,
            winningAmount: winningAmount,
            spotsLeft: spotsLeft,
            createdBy: req.user._id,
            status: status,
            contestCode: joinCode,
            participants: [{ userId: req.user._id }]

        });
        // TODO: Deduct entry fee from user wallet
        user.walletBalance -= entryFee
        await user.save();

        await Transaction.create({
            user: req.user._id,
            amount: entryFee,
            type: 'contest_join',
            description: `Joined Contest: ${name}`,
            status: 'success'
        });

        res.status(201).json({
            message: 'Contest created! Share code with friends',
            contest
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/contests/join — Join with invite code
router.post('/join', auth, async (req, res) => {
    try {
        const { joinCode } = req.body;

        // TODO: Find contest by joinCode
        const contest = await Contest.findOne({ contestCode: joinCode })
        // TODO: Validate: exists? full? already joined? enough coins?
        if (!contest) {
            return res.status(404).json({ message: "Contest not found" });
        }
        if (contest.spotsLeft === 0) {
            return res.status(400).json({ message: "Contest full" });
        }
        const user = await User.findById(req.user._id);
        const alreadyJoined = contest.participants.some(
            p => p.userId.toString() === req.user._id.toString()
        );
        if (alreadyJoined) {
            return res.status(400).json({ message: "Already Joined" });
        }
        if (user.walletBalance < contest.entryFee) {
            return res.status(400).json({ message: "Low Balance" });
        }
        // TODO: Add user to participants
        contest.participants.push({ userId: req.user._id });
        // TODO: Update joinedPlayers, spotsLeft, prizePool
        contest.spotsLeft -= 1;
        contest.prizePool += contest.entryFee;
        if (contest.spotsLeft === 0) contest.status = 'full';
        await contest.save();   // <-- SAVE contest changes to DB!

        // TODO: Deduct entry fee
        user.walletBalance -= contest.entryFee;
        await user.save();      // <-- SAVE user wallet change to DB!

        await Transaction.create({
            user: req.user._id,
            amount: contest.entryFee,
            type: 'contest_join',
            description: `Joined Contest: ${contest.name}`,
            status: 'success'
        });

        // TODO: Return success
        res.json({
            message: 'Joined successfully!',
            contest
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/contests/my — My contests
router.get('/my', auth, async (req, res) => {
    try {
        const contests = await Contest.find({
            'participants.userId': req.user._id
        }).populate('matchId', 'name matchType team1 team2 startTime status');

        res.json(contests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/contests/:id — Contest details
router.get('/:id', auth, async (req, res) => {
    try {
        const contest = await Contest.findById(req.params.id)
            .populate('matchId')
            .populate('participants.userId', 'username profilePic');

        if (!contest) return res.status(404).json({ message: 'Contest not found' });

        res.json(contest);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/contests/:id/calculate — Manually trigger points calculation
router.post('/:id/calculate', auth, async (req, res) => {
    try {
        const result = await updateContestPoints(req.params.id);
        res.json({ message: 'Points updated successfully!', result });
    } catch (err) {
        console.error("Calculate Points Error:", err);
        res.status(500).json({ message: err.message });
    }
});

// POST /api/contests/:id/distribute — Manually trigger prize distribution
router.post('/:id/distribute', auth, async (req, res) => {
    try {
        const result = await distributePrizes(req.params.id);
        res.json(result);
    } catch (err) {
        console.error("Distribute Prizes Error:", err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
