import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import './Home.css';

function Home() {
    const { setIsAuthenticated } = useAuth();

    async function handleLogout() {
        try {
            await api.post('/auth/logout', {});

            setIsAuthenticated(false);

        } catch (error) {
            console.error('Logout failed:', error);
        }
    }

    return (
        <main className="home-page">
            <h1>Home Page</h1>
            <button onClick={handleLogout}>
                Logout
            </button>
        </main>
    );
}

export default Home;