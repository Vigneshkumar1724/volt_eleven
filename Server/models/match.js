const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
    playerId: String,        // from API
    name: String,
    team: String,            // which team they belong to
    role: {
        type: String,
        enum: ['batsman', 'bowler', 'allrounder', 'wicketkeeper']
    },
    credits: {               // fantasy credits you assign
        type: Number,
        min: 6, max: 12,
        default: 8
    },
    fantasyPoints: {         // calculated during/after match
        type: Number,
        default: 0
    }
});

const matchSchema = new mongoose.Schema({
    apiMatchId: { type: String, unique: true },  // CricketData.org ID
    name: String,                                 // "India vs Australia, 1st T20I"
    matchType: { type: String, enum: ['t20', 'odi', 'test'] },
    team1: { name: String, shortName: String, img: String },
    team2: { name: String, shortName: String, img: String },
    venue: String,
    startTime: Date,
    status: {
        type: String,
        enum: ['upcoming', 'live', 'completed'],
        default: 'upcoming'
    },
    statusText: String,      // "India won by 5 wickets"
    score: Array,            // raw score from API
    players: [playerSchema],
    lastSynced: Date
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);
