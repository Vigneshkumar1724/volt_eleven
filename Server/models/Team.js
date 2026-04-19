const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    matchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Match',
        required: true
    },
    contestId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Contest',
        required: true
    },
    teamName: {
        type: String,
        required: true
    },
    players: {
        type: Array,
        required: true,
        validate: v => v.length === 11
    },
    captain: {
        type: String,
        required: true
    },
    viceCaptain: {
        type: String,
        required: true
    },
    points: {
        type: Number,
        default: 0
    },
    creditUsed: {
        type: Number,
        default: 0,
        validate: v => v <= 100
    },
    creditRemaining: {
        type: Number,
        default: 100,
        validate: v => v >= 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Team', teamSchema);