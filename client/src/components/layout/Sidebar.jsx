import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    LayoutDashboard,
    CheckSquare,
    Calendar,
    Target,
    BarChart3,
    Settings,
    LogOut,
    Zap,
    Sun,
    Moon
} from 'lucide-react';

const Sidebar = () => {
    const location = useLocation();
    const { user, logout, theme, toggleTheme } = useAuth();

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/tasks', icon: CheckSquare, label: 'Tasks' },
        { path: '/calendar', icon: Calendar, label: 'Calendar' },
        { path: '/planning', icon: Target, label: 'Planning' },
        { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <Zap size={32} style={{ color: 'var(--accent-primary)' }} />
                <h1>TaskFlow</h1>
            </div>

            <nav className="sidebar-nav">
                {navItems.map(({ path, icon: Icon, label }) => (
                    <Link
                        key={path}
                        to={path}
                        className={`nav-item ${isActive(path) ? 'active' : ''}`}
                    >
                        <Icon size={20} />
                        <span>{label}</span>
                    </Link>
                ))}
            </nav>

            <div className="sidebar-footer">
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="nav-item"
                    style={{
                        width: '100%',
                        border: 'none',
                        background: 'transparent',
                        textAlign: 'left',
                        marginBottom: 'var(--space-sm)'
                    }}
                    aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                >
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                </button>

                {/* User Info */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-md)',
                    marginBottom: 'var(--space-md)',
                    padding: 'var(--space-md)',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-md)'
                }}>
                    <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--accent-gradient)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 600
                    }}>
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                            fontWeight: 500,
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                        }}>
                            {user?.name || 'User'}
                        </p>
                        <p style={{
                            fontSize: '0.75rem',
                            color: 'var(--text-muted)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                        }}>
                            {user?.email}
                        </p>
                    </div>
                </div>

                <Link to="/settings" className={`nav-item ${isActive('/settings') ? 'active' : ''}`}>
                    <Settings size={20} />
                    <span>Settings</span>
                </Link>

                <button
                    onClick={logout}
                    className="nav-item"
                    style={{
                        width: '100%',
                        border: 'none',
                        background: 'transparent',
                        textAlign: 'left'
                    }}
                >
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
