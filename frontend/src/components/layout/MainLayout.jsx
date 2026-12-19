import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

import Sidebar from './Sidebar';
import './MainLayout.css';

function MainLayout() {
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
        <div className="main-layout">
            <Sidebar onLogout={handleLogout} />

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}

export default MainLayout;