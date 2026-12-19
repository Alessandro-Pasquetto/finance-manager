import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function GuestRoute() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <p>Checking authentication...</p>;
    }

    return isAuthenticated
        ? <Navigate to="/dashboard" replace />
        : <Outlet />;
}

export default GuestRoute;