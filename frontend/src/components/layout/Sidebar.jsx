import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Wallet,
    ArrowLeftRight,
    ChartNoAxesCombined,
    FileChartColumn,
    Settings as SettingsIcon,
    LogOut,
    Menu,
    X
} from 'lucide-react';

import SettingsPopup from '../Settings/Settings';
import './Sidebar.css';

function Sidebar({ onLogout }) {
    const [isOpen, setIsOpen] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const menuItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Accounts', path: '/accounts', icon: Wallet },
        { name: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
        { name: 'Investments', path: '/investments', icon: ChartNoAxesCombined },
        { name: 'Reports', path: '/reports', icon: FileChartColumn },
    ];

    function closeSidebar() {
        setIsOpen(false);
    }

    return (
        <>
            {!isOpen && (
                <button
                    className="sidebar-toggle"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open menu"
                >
                    <Menu size={24} />
                </button>
            )}

            {isOpen && (
                <button
                    className="sidebar-overlay"
                    onClick={closeSidebar}
                    aria-label="Close menu"
                />
            )}

            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h2>Finance Manager</h2>

                    <button
                        className="sidebar-close"
                        onClick={closeSidebar}
                        aria-label="Close menu"
                    >
                        <X size={24} />
                    </button>
                </div>

                <nav className="sidebar-nav">
                    <div className="sidebar-menu">
                        {menuItems.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    onClick={closeSidebar}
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
                        <button
                            className="sidebar-link"
                            onClick={() => {
                                closeSidebar();
                                setShowSettings(true);
                            }}
                        >
                            <SettingsIcon size={20} />
                            <span>Settings</span>
                        </button>

                        <button
                            className="sidebar-link logout-button"
                            onClick={() => {
                                closeSidebar();
                                onLogout();
                            }}
                        >
                            <LogOut size={20} />
                            <span>Logout</span>
                        </button>
                    </div>
                </nav>
            </aside>

            {showSettings && (
                <SettingsPopup
                    onClose={() => setShowSettings(false)}
                />
            )}
        </>
    );
}

export default Sidebar;