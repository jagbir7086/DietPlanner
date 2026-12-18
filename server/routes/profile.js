const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Profile = require('../models/Profile');

// @route   GET api/profile
// @desc    Get current user's profile
router.get('/', auth, async (req, res) => {
    try {
        const profile = await Profile.findOne({ user: req.user.id });
        if (!profile) {
            return res.status(404).json({ msg: 'There is no profile for this user' });
        }
        res.json(profile);
    } catch (err) {
        console.error('Get profile error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   POST api/profile
// @desc    Create or update user profile
router.post('/', auth, async (req, res) => {
    const { height, weight, age, gender, activityLevel, goal } = req.body;

    const profileFields = {
        user: req.user.id,
        height: Number(height),
        weight: Number(weight),
        age: Number(age),
        gender,
        activityLevel,
        goal,
    };

    try {
        let profile = await Profile.findOne({ user: req.user.id });

        if (profile) {
            profile = await Profile.findOneAndUpdate(
                { user: req.user.id },
                { $set: profileFields },
                { returnDocument: 'after', runValidators: true }
            );
            return res.json(profile);
        }

        profile = new Profile(profileFields);
        await profile.save();
        res.json(profile);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ msg: err.message });
        }
        console.error('Save profile error:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

module.exports = router;
