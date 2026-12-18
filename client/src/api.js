import axios from 'axios';

const DEFAULT_API_URL = import.meta.env.PROD
    ? 'https://dietplanner-ufzu.onrender.com'
    : 'http://localhost:5000';

const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL)
    .trim()
    .replace(/\/+$/, '');

const api = axios.create({
    baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['x-auth-token'] = token;
    }
    return config;
});

export default api;
