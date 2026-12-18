const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = Boolean(process.env.RENDER || process.env.NODE_ENV === 'production');

// CORS configuration: allow configured CLIENT_URL(s) plus local dev origins, or all if unset
const allowedOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.length === 0) {
                return callback(null, true);
            }
            const normalizedOrigin = origin.replace(/\/+$/, '');
            if (
                allowedOrigins.includes(normalizedOrigin) ||
                /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin) ||
                /^http:\/\/localhost:\d+$/.test(normalizedOrigin)
            ) {
                return callback(null, true);
            }
            return callback(new Error(`CORS blocked for origin: ${origin}`));
        },
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'x-auth-token', 'Authorization'],
    })
);

app.use(express.json());

// Health check endpoint (does not fail if DB is still reconnecting)
app.get('/', (req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    res.json({
        message: 'Diet Planner API is running',
        database: dbConnected ? 'connected' : 'disconnected',
    });
});

app.get('/api/health', (req, res) => {
    const readyState = mongoose.connection.readyState;
    const states = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
    const status = readyState === 1 ? 'ok' : 'degraded';
    res.status(readyState === 1 ? 200 : 503).json({
        status,
        database: states[readyState] || 'unknown',
    });
});

// Ensure DB is connected before hitting database-backed routes
const requireDatabase = (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ msg: 'Database connection is not ready. Please try again.' });
    }
    next();
};

// Routes
app.use('/api/auth', requireDatabase, require('./routes/auth'));
app.use('/api/profile', requireDatabase, require('./routes/profile'));
app.use('/api/planner', require('./routes/planner'));
app.use('/api/tracker', requireDatabase, require('./routes/tracker'));

// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.message);
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ msg: 'Invalid JSON payload' });
    }
    if (err.message && err.message.startsWith('CORS blocked')) {
        return res.status(403).json({ msg: err.message });
    }
    res.status(500).json({ msg: 'Server Error' });
});

const startServer = async () => {
    const mongoUri = process.env.MONGO_URI || (!isProduction ? 'mongodb://localhost:27017/diet-planner' : '');

    if (!mongoUri) {
        console.error('FATAL: MONGO_URI environment variable is not set.');
        process.exit(1);
    }

    if (isProduction && /localhost|127\.0\.0\.1/i.test(mongoUri)) {
        console.error('FATAL: MONGO_URI points to localhost in production. Set a cloud MongoDB URI (e.g., MongoDB Atlas).');
        process.exit(1);
    }

    if (!process.env.JWT_SECRET) {
        if (isProduction) {
            console.error('FATAL: JWT_SECRET environment variable is not set.');
            process.exit(1);
        }
        console.warn('WARNING: JWT_SECRET is not set. Using insecure fallback for local development only.');
        process.env.JWT_SECRET = 'dev-insecure-fallback-secret';
    }

    try {
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 15000,
        });
        console.log('MongoDB Connected');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('MongoDB Connection Error:', err.message);
        process.exit(1);
    }
};

startServer();
