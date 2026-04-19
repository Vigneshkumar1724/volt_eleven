const axios = require('axios');

const API_KEY = process.env.CRICKET_API_KEY;
const BASE_URL = process.env.CRICKET_API_BASE;

// Reusable function to call any endpoint
const callAPI = async (endpoint, params = {}) => {
    const { data } = await axios.get(`${BASE_URL}/${endpoint}`, {
        params: { apikey: API_KEY, ...params }
    });
    if (data.status !== 'success') throw new Error(data.reason || 'API Error');
    return data.data;
};

module.exports = {
    // Get live/recent matches
    getCurrentMatches: () => callAPI('currentMatches'),

    // Get upcoming matches
    getUpcomingMatches: () => callAPI('matches'),

    // Get full scorecard (for points calculation)
    getScorecard: (matchId) => callAPI('match_scorecard', { id: matchId }),

    // Get match info with players
    getMatchInfo: (matchId) => callAPI('match_info', { id: matchId }),

    // Search players
    searchPlayers: (query) => callAPI('players', { search: query }),

    // Get squad (players with roles!)
    getSquad: (matchId) => callAPI('match_squad', { id: matchId }),
};
