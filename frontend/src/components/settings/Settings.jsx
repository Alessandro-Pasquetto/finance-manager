import { useEffect, useState } from 'react';
import { X, Sun, Moon } from 'lucide-react';
import './Settings.css';

function Settings({ onClose }) {
    const [theme, setTheme] = useState(
        localStorage.getItem('theme') || 'dark'
    );

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    return (
        <div className="settings-overlay" onClick={onClose}>
            <div
                className="settings-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="settings-header">
                    <h2>Settings</h2>

                    <button
                        className="settings-close"
                        onClick={onClose}
                        aria-label="Close settings"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="settings-content">
                    <section className="settings-section">
                        <h3>Appearance</h3>

                        <div className="settings-option">
                            <div className="settings-option-info">
                                <div className="settings-option-icon">
                                    {theme === 'dark'
                                        ? <Moon size={20} />
                                        : <Sun size={20} />
                                    }
                                </div>

                                <div>
                                    <div className="settings-option-title">
                                        Theme
                                    </div>
                                    <div className="settings-option-description">
                                        Choose your preferred appearance
                                    </div>
                                </div>
                            </div>

                            <div className="theme-selector">
                                <button
                                    className={`theme-button ${theme === 'light' ? 'active' : ''}`}
                                    onClick={() => setTheme('light')}
                                >
                                    <Sun size={16} />
                                    Light
                                </button>

                                <button
                                    className={`theme-button ${theme === 'dark' ? 'active' : ''}`}
                                    onClick={() => setTheme('dark')}
                                >
                                    <Moon size={16} />
                                    Dark
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

export default Settings;