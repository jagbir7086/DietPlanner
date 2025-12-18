import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const InputForm = ({ setAuth }) => {
    const [formData, setFormData] = useState({
        height: '',
        weight: '',
        age: '',
        gender: 'male',
        activityLevel: 'sedentary',
        goal: 'lose_weight'
    });

    const navigate = useNavigate();

    const { height, weight, age, gender, activityLevel, goal } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            // In a real app we'd save this to the profile in DB
            // For now, we will pass it to the plan generator directly or save in local state/context
            // We will send it to the planner API

            const config = {
                headers: { 'Content-Type': 'application/json' }
            };

            const res = await axios.post('http://localhost:5000/api/planner/calculate', formData, config);

            // Navigate to dashboard with result state
            navigate('/dashboard', { state: { result: res.data } });

        } catch (err) {
            console.error(err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setAuth(false);
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 className="text-2xl">Your Details</h2>
                <button onClick={handleLogout} style={{ color: 'var(--text-secondary)', background: 'none' }}>Logout</button>
            </div>

            <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <form onSubmit={onSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">Height (cm)</label>
                            <input type="number" name="height" value={height} onChange={onChange} className="form-input" required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Weight (kg)</label>
                            <input type="number" name="weight" value={weight} onChange={onChange} className="form-input" required />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Age</label>
                        <input type="number" name="age" value={age} onChange={onChange} className="form-input" required />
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

                    <button type="submit" className="btn btn-block">Generate Plan</button>
                </form>
            </div>
        </div>
    );
};

export default InputForm;
