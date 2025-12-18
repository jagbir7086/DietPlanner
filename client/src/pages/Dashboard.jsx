import { useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = ({ setAuth }) => {
    const location = useLocation();
    const navigate = useNavigate();

    // Initial state from navigation or null
    const [result, setResult] = useState(location.state?.result || null);

    // State for user data
    const [user, setUser] = useState(null);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = {
                    headers: { 'x-auth-token': token }
                };

                // 1. Fetch User Data
                const userRes = await axios.get('http://localhost:5000/api/auth/me', config);
                setUser(userRes.data);

                // 2. Fetch History
                const historyRes = await axios.get('http://localhost:5000/api/tracker/history', config);
                setLogs(historyRes.data);

                // 3. If no result (plan) passed in state, try to fetch profile and calculate it
                if (!result) {
                    try {
                        const profileRes = await axios.get('http://localhost:5000/api/profile', config);
                        if (profileRes.data) {
                            // Calculate plan based on saved profile
                            const planRes = await axios.post('http://localhost:5000/api/planner/calculate', profileRes.data, {
                                headers: {
                                    'Content-Type': 'application/json',
                                    'x-auth-token': token
                                }
                            });
                            setResult(planRes.data);
                        }
                    } catch (profileErr) {
                        // If 404, user has no profile, so we leave result as null
                        if (profileErr.response && profileErr.response.status !== 404) {
                            console.error("Error fetching profile for plan:", profileErr);
                        }
                    }
                }

                setLoading(false);
            } catch (err) {
                console.error("Error fetching data:", err);
                setLoading(false);
            }
        };
        fetchData();
    }, []); // Run on mount

    const handleLogout = () => {
        localStorage.removeItem('token');
        setAuth(false);
    };

    const handleMarkComplete = async () => {
        if (!result) return;
        const { exercises } = result;
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'x-auth-token': token,
                    'Content-Type': 'application/json'
                }
            };

            const today = new Date().toISOString().split('T')[0];
            const completedExercises = exercises.map(ex => ex.name);

            await axios.post('http://localhost:5000/api/tracker/log', {
                date: today,
                exercises: completedExercises
            }, config);

            // Redirect to Progress page
            navigate('/progress');

        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.msg || err.message || 'Failed to log workout';
            alert(`Error: ${msg}`);
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
                <div className="card" style={{ textAlign: 'center', maxWidth: '500px' }}>
                    <h2 className="text-2xl">Welcome, {user ? user.username : 'User'}</h2>
                    <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>You haven't generated a diet plan yet.</p>
                    <button onClick={() => navigate('/profile')} className="btn">Create Your Plan</button>
                    <div style={{ marginTop: '2rem' }}>
                        <button onClick={handleLogout} style={{ color: 'var(--error)', fontWeight: '500' }}>Logout</button>
                    </div>
                </div>
            </div>
        );
    }

    const { bmi, targetCalories, plan, exercises } = result;
    const username = user ? user.username : 'User';

    // Calculate Total Estimated Burn
    // Assuming 'duration' string like "30 mins". extract number.
    const calculateBurn = (durationStr) => {
        const mins = parseInt(durationStr) || 0;
        return mins * 8; // Approx 8 kcal/min for moderate-vigorous exercise
    };

    const totalBurn = exercises.reduce((acc, ex) => acc + calculateBurn(ex.duration), 0);

    return (
        <div className="container">
            {/* Header */}
            <div className="dashboard-header">
                <div>
                    <h2 className="text-2xl" style={{ marginBottom: '0.5rem' }}>Dashboard</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Welcome back, <strong style={{ color: 'var(--primary)' }}>{username}</strong></p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => navigate('/profile')} className="btn btn-secondary">Update Plan</button>
                    <button onClick={handleLogout} className="btn" style={{ background: 'var(--error)', boxShadow: 'none' }}>Logout</button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="stats-grid">
                <div className="stat-card">
                    <h4 className="text-xl">BMI Score</h4>
                    <div className="stat-value">{bmi}</div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Current Status</p>
                </div>
                <div className="stat-card">
                    <h4 className="text-xl">Daily Target</h4>
                    <div className="stat-value">{targetCalories}</div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Calories / Day</p>
                </div>
                <div className="stat-card">
                    <h4 className="text-xl">Total Burn</h4>
                    <div className="stat-value" style={{ backgroundImage: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>{totalBurn}</div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Est. Calories Burned</p>
                </div>
            </div>

            <div className="main-grid">
                {/* Left Column: Diet */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Diet Section */}
                    <div className="card">
                        <div className="section-title">
                            <span>Daily Diet Plan</span>
                            <span style={{ fontSize: '1.5rem' }}>🥗</span>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="custom-table">
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Meal</th>
                                        <th>Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(plan).map(([key, item]) => (
                                        <tr key={key}>
                                            <td className="meal-time">{item.time}</td>
                                            <td style={{ fontWeight: '600' }}>{item.meal}</td>
                                            <td style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item.details}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column: Workout Summary & Action */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div className="card" style={{ border: '2px solid var(--primary)', background: 'linear-gradient(to bottom right, white, #eef2ff)' }}>
                        <div className="section-title" style={{ borderBottom: '2px solid rgba(99, 102, 241, 0.1)' }}>
                            <span>Today's Workout</span>
                            <span style={{ fontSize: '1.5rem' }}>💪</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                            {exercises.map((ex, idx) => {
                                const burn = calculateBurn(ex.duration);
                                return (
                                    <div key={idx} style={{ padding: '1rem', background: 'white', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                            <strong style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>{ex.name}</strong>
                                            <span style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>{ex.duration}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                            <span>{ex.details}</span>
                                            <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>~{burn} kcal</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Completed all exercises?
                            </p>
                            <button
                                onClick={handleMarkComplete}
                                className="btn btn-success btn-block"
                                style={{ padding: '1rem', fontSize: '1.1rem', justifyContent: 'center' }}
                            >
                                Mark as Done & View Progress
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

