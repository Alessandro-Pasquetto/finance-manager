import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const { refreshAuth } = useAuth();

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        try {
            await api.post('/auth/login', {
                username,
                password
            });

            await api.get('/auth/csrf');

            await refreshAuth();

        } catch (error) {
            setError(error.message);
        }
    }

    return (
        <main className="login-page">
            <div className="login-container">
                <h1>Finance Manager</h1>
                <p>Sign in to your account</p>

                {error && <p className="form-error">{error}</p>}

                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="username">Username</label>
                        <input
                            id="username"
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            autoComplete={"username"}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete={"current-password"}
                            required
                        />
                    </div>

                    <button type="submit">Sign in</button>
                </form>

                <p className="auth-link">
                    Don't have an account? <Link to="/register">Create one</Link>
                </p>
            </div>
        </main>
    );
}

export default Login;
