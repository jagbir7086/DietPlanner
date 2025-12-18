import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ProfilePage = ({ setAuth }) => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        height: '',
        weight: '',
        age: '',
        gender: 'male',
        activityLevel: 'sedentary',
        goal: 'lose_weight'
    });

    const [loading, setLoading] = useState(true);

    const { height, weight, age, gender, activityLevel, goal } = formData;

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setLoading(false);
                    return;
                }
                const config = {
                    headers: { 'x-auth-token': token }
                };

                const res = await axios.get('http://localhost:5000/api/profile', config);

                if (res.data) {
                    setFormData({
                        height: res.data.height,
                        weight: res.data.weight,
                        age: res.data.age,
                        gender: res.data.gender,
                        activityLevel: res.data.activityLevel,
                        goal: res.data.goal
                    });
                }
            } catch (err) {
                // Ignore 404 (no profile yet)
                if (err.response && err.response.status !== 404) {
                    console.error(err);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                }
            };

            // Convert numeric fields to numbers to ensure correct data types
            const profileData = {
                ...formData,
                height: Number(height),
                weight: Number(weight),
                age: Number(age)
            };

            // 1. Save Profile
            await axios.post('http://localhost:5000/api/profile', profileData, config);

            // 2. Calculate Plan (for Dashboard state)
            const planRes = await axios.post('http://localhost:5000/api/planner/calculate', profileData, config);

            // 3. Navigate
            navigate('/dashboard', { state: { result: planRes.data } });

        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.msg || err.message || 'Error saving profile';
            alert(`Error: ${msg}`);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setAuth(false);
    };

    if (loading) return <div className="text-center" style={{ padding: '2rem' }}>Loading profile...</div>;

    return (
        <div className="container">
            <div className="dashboard-header">
                <h2 className="text-2xl">Your Profile & Diet Plan</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">Back to Dashboard</button>
                    <button onClick={handleLogout} className="btn" style={{ background: 'var(--error)', boxShadow: 'none' }}>Logout</button>
                </div>
            </div>

            <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <form onSubmit={onSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">Height (cm)</label>
                            <input type="number" name="height" value={height} onChange={onChange} className="form-input" required placeholder="e.g. 175" />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Weight (kg)</label>
                            <input type="number" name="weight" value={weight} onChange={onChange} className="form-input" required placeholder="e.g. 70" />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Age</label>
                        <input type="number" name="age" value={age} onChange={onChange} className="form-input" required placeholder="e.g. 25" />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Gender</label>
                        <select name="gender" value={gender} onChange={onChange} className="form-input">
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Activity Level</label>
                        <select name="activityLevel" value={activityLevel} onChange={onChange} className="form-input">
                            <option value="sedentary">Sedentary (Little to no exercise)</option>
                            <option value="lightly_active">Lightly Active (1-3 days/week)</option>
                            <option value="moderately_active">Moderately Active (3-5 days/week)</option>
                            <option value="very_active">Very Active (6-7 days/week)</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Goal</label>
                        <select name="goal" value={goal} onChange={onChange} className="form-input">
                            <option value="lose_weight">Lose Weight</option>
                            <option value="maintain_weight">Maintain Weight</option>
                            <option value="gain_weight">Gain Weight</option>
                        </select>
                    </div>

                    <button type="submit" className="btn btn-block" style={{ fontSize: '1.1rem', padding: '1rem' }}>
                        Save & Generate Plan
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ProfilePage;
