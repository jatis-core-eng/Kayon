const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'kayon_earth_secret';

// Middleware to verify token
const auth = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (e) {
        res.status(400).json({ message: 'Token is not valid' });
    }
};

// Get all habits
router.get('/', (req, res) => {
    const habits = db.get('habits').value();
    res.json(habits);
});

// Track a habit
router.post('/track', auth, (req, res) => {
    const { habitId, photoData } = req.body;
    const userId = req.user.id;

    const habit = db.get('habits').find({ id: habitId }).value();
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    // Update user stats
    const user = db.get('users').find({ id: userId }).value();
    const newTotalCo2 = (parseFloat(user.totalCo2) + habit.co2).toFixed(2);
    const newHabitsCount = (user.habitsCount || 0) + 1;

    db.get('users')
      .find({ id: userId })
      .assign({ 
          totalCo2: parseFloat(newTotalCo2), 
          habitsCount: newHabitsCount 
      })
      .write();

    // Log the action
    const logEntry = {
        userId,
        habitId,
        habitName: habit.name,
        co2Saved: habit.co2,
        timestamp: new Date().toISOString(),
        photo: photoData // In a real app, store file path. For prototype, base64 or placeholder.
    };
    db.get('logs').push(logEntry).write();

    // Determine badge
    let badge = '🌱 Eco Beginner';
    if (newHabitsCount > 60) {
        badge = '🌳 Earth Hero';
    } else if (newHabitsCount > 14) {
        badge = '🌿 Green Warrior';
    }

    res.json({
        message: 'Habit tracked successfully!',
        impact: {
            habitName: habit.name,
            co2Saved: habit.co2,
            totalCo2: newTotalCo2,
            habitsCount: newHabitsCount,
            badge
        }
    });
});

// Get user impact
router.get('/impact', auth, (req, res) => {
    const userId = req.user.id;
    const user = db.get('users').find({ id: userId }).value();
    
    let badge = '🌱 Eco Beginner';
    if (user.habitsCount > 60) {
        badge = '🌳 Earth Hero';
    } else if (user.habitsCount > 14) {
        badge = '🌿 Green Warrior';
    }

    res.json({
        totalCo2: user.totalCo2,
        habitsCount: user.habitsCount,
        badge
    });
});

module.exports = router;
