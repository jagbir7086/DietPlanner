import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Calendar from '../components/Calendar';

const Progress = ({ setAuth }) => {
    const [logs, setLogs] = useState([]);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = {
                    headers: {
                        'x-auth-token': token
                    }
                };

                const userRes = await axios.get('http://localhost:5000/api/auth/me', config);
                setUser(userRes.data);

                const res = await axios.get('http://localhost:5000/api/tracker/history', config);
                setLogs(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchHistory();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        setAuth(false);
    };

    // Helper to format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString(undefined, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="container">
            <div className="dashboard-header">
                <div>
                    <h2 className="text-2xl">Your Progress</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Keep it up, <strong>{user?.username}</strong>!</p>
                </div>
                <div>
                    <button onClick={() => navigate('/dashboard')} className="btn btn-secondary" style={{ marginRight: '1rem' }}>Back to Dashboard</button>
                    <button onClick={handleLogout} className="btn" style={{ background: 'var(--error)', boxShadow: 'none' }}>Logout</button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>

                {/* Left: Overall Calendar View */}
                <div className="card">
                    <div className="section-title">
                        <span>Workout Calendar</span>
                        <span style={{ fontSize: '1.5rem' }}>📅</span>
                    </div>
                    <Calendar logs={logs} userCreatedAt={user?.createdAt} />
                </div>

                {/* Right: Detailed Logs */}
                <div className="card">
                    <h3 className="section-title">History Log</h3>
                    {logs.length === 0 ? (
                        <p className="text-center" style={{ color: 'var(--text-secondary)' }}>No workouts logged yet. Start working out!</p>
                    ) : (
                        <div style={{ display: 'grid', gap: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
                            {logs.map((log) => (
                                <div key={log._id} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '1rem',
                                    background: 'var(--bg-color)',
                                    borderRadius: '8px',
                                    borderLeft: '4px solid var(--success)'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: 'bold' }}>{formatDate(log.date)}</div>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{log.exercises.length} exercises completed</div>
                                    </div>
                                    <div style={{ color: 'var(--success)', fontWeight: 'bold', fontSize: '0.9rem' }}>Completed</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Progress;
