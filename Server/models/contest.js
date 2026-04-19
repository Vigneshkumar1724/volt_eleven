const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema({
    matchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Match',
        required: true
    },
    name: String,
    type: String, // 'practice' | 'small' | 'big' | 'pro'
    entryFee: Number,
    maxPlayers: Number,
    participants: [
        {
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            teamId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Team'
            },
            points: Number,
            rank: Number
        }
    ],
    prizePool: Number,
    winningAmount: Number,
    spotsLeft: Number,
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    status: {
        type: String,
        enum: ['open', 'full', 'closed'],
        default: 'open'
    },
    isPublic: { type: Boolean, default: true },
    contestCode: String, // For private contests
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contest', contestSchema);