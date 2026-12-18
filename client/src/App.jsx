import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './pages/Auth';
import ProfilePage from './pages/ProfilePage';
import Dashboard from './pages/Dashboard';
import Progress from './pages/Progress';
import { useState, useEffect } from 'react';
import api from './api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem('token'))
  );

  useEffect(() => {
    // Global API Interceptor for 401
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          localStorage.removeItem('token');
          setIsAuthenticated(false);
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  const setAuth = (boolean) => {
    setIsAuthenticated(boolean);
  };

  return (
    <Router>
      <div className="container">
        <Routes>
          <Route
            path="/"
            element={!isAuthenticated ? <Auth setAuth={setAuth} /> : <Navigate to="/profile" />}
          />
          <Route
            path="/login"
            element={!isAuthenticated ? <Auth setAuth={setAuth} /> : <Navigate to="/profile" />}
          />
          <Route
            path="/profile"
            element={isAuthenticated ? <ProfilePage setAuth={setAuth} /> : <Navigate to="/login" />}
          />
          <Route
            path="/details"
            element={<Navigate to="/profile" />}
          />
          <Route
            path="/dashboard"
            element={isAuthenticated ? <Dashboard setAuth={setAuth} /> : <Navigate to="/login" />}
          />
          <Route
            path="/progress"
            element={isAuthenticated ? <Progress setAuth={setAuth} /> : <Navigate to="/login" />}
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
