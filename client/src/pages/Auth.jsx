import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Auth = ({ setAuth }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');

    const { username, email, password } = formData;
    const navigate = useNavigate();

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json'
                }
            };

            const body = JSON.stringify(isLogin ? { email, password } : { username, email, password });

            const url = isLogin
                ? 'http://localhost:5000/api/auth/login'
                : 'http://localhost:5000/api/auth/register';

            const res = await axios.post(url, body, config);

            if (res.data.token) {
                localStorage.setItem('token', res.data.token);
                setAuth(true);
                navigate('/details');
            }
        } catch (err) {
            console.error(err.response?.data);
            setError(err.response?.data?.msg || 'Authentication Failed');
        }
    };

    return (
        <div className="card" style={{ maxWidth: '400px', margin: '4rem auto' }}>
            <h2 className="text-2xl text-center">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            {error && <div style={{ color: 'var(--error)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

            <form onSubmit={onSubmit}>
                {!isLogin && (
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input
                            type="text"
                            name="username"
                            value={username}
                            onChange={onChange}
                            className="form-input"
                            required
                        />
                    </div>
                )}
                <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                        type="email"
                        name="email"
                        value={email}
                        onChange={onChange}
                        className="form-input"
                        required
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Password</label>
                    <input
                        type="password"
                        name="password"
                        value={password}
                        onChange={onChange}
                        className="form-input"
                        required
                        minLength="6"
                    />
                </div>

                <button type="submit" className="btn btn-block">
                    {isLogin ? 'Login' : 'Sign Up'}
                </button>
            </form>

            <p className="text-center" style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button
                    onClick={() => { setIsLogin(!isLogin); setError(''); }}
                    style={{ background: 'none', color: 'var(--primary)', fontWeight: 'bold' }}
                >
                    {isLogin ? 'Sign Up' : 'Login'}
                </button>
            </p>
        </div>
    );
};

export default Auth;
