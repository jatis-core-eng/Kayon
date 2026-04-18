const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'kayon_earth_secret';

// Middleware to verify token (optional for leaderboard, but needed for 'self' position)
const auth = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) {
        req.user = null;
        return next();
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (e) {
        req.user = null;
        next();
    }
};

router.get('/', auth, (req, res) => {
    let users = db.get('users').value();
    
    // Sort by totalCo2 descending
    const leaderboard = users
        .map(u => ({
            id: u.id,
            username: u.username,
            totalCo2: u.totalCo2,
            habitsCount: u.habitsCount
        }))
        .sort((a, b) => b.totalCo2 - a.totalCo2);

    let stats = {
        rank: null,
        percentile: 0
    };

    if (req.user) {
        const userId = req.user.id;
        const index = leaderboard.findIndex(u => u.id === userId);
        if (index !== -1) {
            stats.rank = index + 1;
            // Percentile calculation: (N - rank) / N * 100
            stats.percentile = Math.round(((leaderboard.length - stats.rank) / leaderboard.length) * 100);
        }
    }

    res.json({
        leaderboard: leaderboard.slice(0, 50), // Top 50
        userStats: stats
    });
});

module.exports = router;
