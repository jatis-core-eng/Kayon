const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'kayon_earth_secret';

// Register
router.post('/register', async (req, res) => {
    const { fullName, email, username, password } = req.body;

    if (!fullName || !email || !username || !password) {
        return res.status(400).json({ message: 'Please fill all fields' });
    }

    const userExists = db.get('users').find({ username }).value() || db.get('users').find({ email }).value();
    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
        id: Date.now().toString(),
        fullName,
        email,
        username,
        password: hashedPassword,
        points: 0,
        totalCo2: 0,
        habitsCount: 0,
        createdAt: new Date().toISOString()
    };

    db.get('users').push(newUser).write();

    res.status(201).json({ message: 'User registered successfully' });
});

// Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    const user = db.get('users').find({ username }).value();
    if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
        token,
        user: {
            id: user.id,
            fullName: user.fullName,
            username: user.username,
            points: user.points,
            totalCo2: user.totalCo2
        }
    });
});

module.exports = router;
