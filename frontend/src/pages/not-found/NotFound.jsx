import { Link } from 'react-router-dom';
import './NotFound.css';

function NotFound() {
    return (
        <div className="not-found-page">
            <h1>404</h1>
            <h2>Page not found</h2>
            <p>
                The page you're looking for doesn't exist or has been moved.
            </p>

            <Link to="/dashboard" className="back-to-dashboard">
                Back to Dashboard
            </Link>
        </div>
    );
}

export default NotFound;