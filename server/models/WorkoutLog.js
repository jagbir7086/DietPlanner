const mongoose = require('mongoose');

const WorkoutLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    date: {
        type: String, // Storing as YYYY-MM-DD for simplicity
        required: true,
    },
    completed: {
        type: Boolean,
        default: true,
    },
    exercises: {
        type: Array, // Could store specific exercises done, but for now just a list of names
        default: [],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Compound index to ensure one log per user per day
WorkoutLogSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('WorkoutLog', WorkoutLogSchema);
