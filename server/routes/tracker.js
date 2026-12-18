const express = require('express');
const router = express.Router();
const WorkoutLog = require('../models/WorkoutLog');
const auth = require('../middleware/auth');

// @route   POST api/tracker/log
// @desc    Log a workout for a specific date
router.post('/log', auth, async (req, res) => {
    const { date, exercises = [] } = req.body;

    if (!date) {
        return res.status(400).json({ msg: 'Date is required' });
    }

    try {
        let log = await WorkoutLog.findOne({ user: req.user.id, date });

        if (log) {
            // Update existing log
            log.exercises = exercises;
            log.completed = true;
            await log.save();
            return res.json(log);
        }

        // Create new log
        log = new WorkoutLog({
            user: req.user.id,
            date,
            exercises,
            completed: true
        });

        await log.save();
        res.json(log);
    } catch (err) {
        console.error('Tracker log error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   GET api/tracker/history
// @desc    Get all workout logs for the user
router.get('/history', auth, async (req, res) => {
    try {
        const logs = await WorkoutLog.find({ user: req.user.id }).sort({ date: -1 });
        res.json(logs);
    } catch (err) {
        console.error('Tracker history error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

module.exports = router;
