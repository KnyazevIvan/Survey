const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// In-memory storage
// Key: token
// Value: { surveyJson, timeLimitMinutes, createdAt, startedAt, completedAt, answers, status }
const db = {};

// Background task to check for expired surveys
setInterval(() => {
    const now = new Date();
    Object.values(db).forEach(session => {
        if (session.status === 'started') {
            const timeLimitMs = session.timeLimitMinutes * 60 * 1000;
            const startTime = new Date(session.startedAt);
            // Allow 10s buffer before marking as expired
            if (now - startTime > timeLimitMs + 10000) {
                session.status = 'expired';
                session.completedAt = now;
            }
        }
    });
}, 5000); // Check every 5 seconds

// Create a new survey link
app.post('/api/create', (req, res) => {
    const { surveyJson, timeLimitMinutes } = req.body;
    const token = uuidv4();
    
    db[token] = {
        surveyJson,
        timeLimitMinutes: timeLimitMinutes || 60, // default 60 mins
        createdAt: new Date(),
        status: 'pending'
    };

    // Assuming frontend runs on port 5173
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const link = `${frontendUrl}/test/${token}`;
    res.json({ link, token });
});

// Get survey by token
app.get('/api/test/:token', (req, res) => {
    const { token } = req.params;
    const session = db[token];

    if (!session) {
        return res.status(404).json({ error: 'Survey not found' });
    }

    if (session.status === 'completed') {
        return res.status(403).json({ error: 'Survey already completed' });
    }

    if (session.status === 'expired') {
        return res.status(403).json({ error: 'Time limit exceeded' });
    }

    // Start the timer if not already started
    if (!session.startedAt) {
        session.startedAt = new Date();
        session.status = 'started';
    }

    const now = new Date();
    const timeLimitMs = session.timeLimitMinutes * 60 * 1000;
    if (session.startedAt && (now - new Date(session.startedAt) > timeLimitMs)) {
        return res.status(403).json({ error: 'Time limit exceeded' });
    }
    
    res.json({
        surveyJson: session.surveyJson,
        timeLimitMinutes: session.timeLimitMinutes,
        startedAt: session.startedAt
    });
});

// Submit survey
app.post('/api/submit/:token', (req, res) => {
    const { token } = req.params;
    const { answers } = req.body;
    const session = db[token];

    if (!session) {
        return res.status(404).json({ error: 'Survey not found' });
    }

    if (session.status === 'completed') {
        return res.status(403).json({ error: 'Survey already completed' });
    }

    if (session.status === 'expired') {
        return res.status(403).json({ error: 'Time limit exceeded' });
    }

    const now = new Date();
    const timeLimitMs = session.timeLimitMinutes * 60 * 1000;
    // If startedAt is missing (shouldn't happen if they called GET first), use now
    const startTime = session.startedAt ? new Date(session.startedAt) : now;
    const timeElapsed = now - startTime;

    // Allow a small buffer (e.g. 10 seconds) for network latency
    if (timeElapsed > timeLimitMs + 10 * 1000) {
        return res.status(400).json({ error: 'Time limit exceeded' });
    }

    session.answers = answers;
    session.completedAt = now;
    session.status = 'completed';

    res.json({ success: true });
});

// Get results (for admin to check answers)
app.get('/api/result/:token', (req, res) => {
    const { token } = req.params;
    const session = db[token];
    if (!session) return res.status(404).json({ error: 'Not found' });
    res.json(session);
});

// Get all surveys (for admin dashboard)
app.get('/api/surveys', (req, res) => {
    const surveys = Object.entries(db).map(([token, data]) => ({
        token,
        ...data
    }));
    res.json(surveys);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});