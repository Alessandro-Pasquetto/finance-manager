import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Wallet,
    ArrowLeftRight,
    ChartNoAxesCombined,
    FileChartColumn,
    Settings,
    LogOut
} from 'lucide-react';

import './Sidebar.css';

function Sidebar({ onLogout }) {
    const menuItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Accounts', path: '/accounts', icon: Wallet },
        { name: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
        { name: 'Investments', path: '/investments', icon: ChartNoAxesCombined },
        { name: 'Reports', path: '/reports', icon: FileChartColumn },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h2>Finance Manager</h2>
            </div>

            <nav className="sidebar-nav">
                <div className="sidebar-menu">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? 'active' : ''}`
                                }
                            >
                                <Icon size={20} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}
                </div>

                <div className="sidebar-bottom">
                    <NavLink
                        to="/settings"
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <Settings size={20} />
                        <span>Settings</span>
                    </NavLink>

                    <button className="sidebar-link logout-button" onClick={onLogout}>
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </nav>
        </aside>
    );
}

export default Sidebar;