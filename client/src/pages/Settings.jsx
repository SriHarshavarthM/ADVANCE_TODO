import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Palette, Bell, Save, Sun, Moon } from 'lucide-react';

const Settings = () => {
    const { user, updatePreferences, theme, toggleTheme } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const [preferences, setPreferences] = useState({
        defaultView: user?.preferences?.defaultView || 'daily',
        notifications: user?.preferences?.notifications ?? true
    });

    const handleSavePreferences = async () => {
        setSaving(true);
        const result = await updatePreferences(preferences);
        if (result.success) {
            setMessage('Preferences saved successfully!');
            setTimeout(() => setMessage(''), 3000);
        }
        setSaving(false);
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'notifications', label: 'Notifications', icon: Bell }
    ];

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Settings</h1>
                    <p className="page-subtitle">
                        Manage your account and preferences.
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-xl)' }}>
                {/* Sidebar */}
                <div style={{ width: 240 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                                style={{
                                    border: 'none',
                                    background: activeTab === tab.id ? 'var(--accent-gradient)' : 'transparent',
                                    textAlign: 'left',
                                    width: '100%'
                                }}
                            >
                                <tab.icon size={20} />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="card" style={{ flex: 1 }}>
                    {message && (
                        <div style={{
                            padding: 'var(--space-md)',
                            background: 'var(--success-soft)',
                            borderRadius: 'var(--radius-md)',
                            color: 'var(--success)',
                            marginBottom: 'var(--space-lg)'
                        }}>
                            {message}
                        </div>
                    )}

                    {activeTab === 'profile' && (
                        <div>
                            <h3 style={{ marginBottom: 'var(--space-lg)' }}>Profile Information</h3>

                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-lg)',
                                marginBottom: 'var(--space-xl)'
                            }}>
                                <div style={{
                                    width: 80,
                                    height: 80,
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--accent-gradient)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    fontSize: '2rem',
                                    fontWeight: 600
                                }}>
                                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <div>
                                    <h4>{user?.name}</h4>
                                    <p style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
                                </div>
                            </div>

                            <div className="form-group" style={{ marginBottom: 'var(--space-md)', maxWidth: 400 }}>
                                <label className="form-label">Name</label>
                                <input
                                    type="text"
                                    value={user?.name || ''}
                                    className="form-input"
                                    disabled
                                />
                            </div>

                            <div className="form-group" style={{ marginBottom: 'var(--space-md)', maxWidth: 400 }}>
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    value={user?.email || ''}
                                    className="form-input"
                                    disabled
                                />
                            </div>

                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                Profile editing will be available in a future update.
                            </p>
                        </div>
                    )}

                    {activeTab === 'appearance' && (
                        <div>
                            <h3 style={{ marginBottom: 'var(--space-lg)' }}>Appearance</h3>

                            {/* Theme Toggle */}
                            <div style={{ marginBottom: 'var(--space-lg)' }}>
                                <label className="form-label" style={{ marginBottom: 'var(--space-md)' }}>Theme</label>
                                <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                                    <button
                                        onClick={() => theme !== 'light' && toggleTheme()}
                                        className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
                                        style={{ flex: 1, maxWidth: 180 }}
                                    >
                                        <Sun size={18} />
                                        Light Mode
                                    </button>
                                    <button
                                        onClick={() => theme !== 'dark' && toggleTheme()}
                                        className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
                                        style={{ flex: 1, maxWidth: 180 }}
                                    >
                                        <Moon size={18} />
                                        Dark Mode
                                    </button>
                                </div>
                                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: 'var(--space-sm)' }}>
                                    Choose your preferred color scheme. Changes are saved automatically.
                                </p>
                            </div>

                            <div className="form-group" style={{ marginBottom: 'var(--space-lg)', maxWidth: 400 }}>
                                <label className="form-label">Default View</label>
                                <select
                                    value={preferences.defaultView}
                                    onChange={(e) => setPreferences({ ...preferences, defaultView: e.target.value })}
                                    className="form-select"
                                >
                                    <option value="daily">Daily</option>
                                    <option value="monthly">Monthly</option>
                                    <option value="yearly">Yearly</option>
                                    <option value="calendar">Calendar</option>
                                </select>
                                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: 'var(--space-xs)' }}>
                                    Your preferred task view when opening the app.
                                </p>
                            </div>

                            <button
                                className="btn btn-primary"
                                onClick={handleSavePreferences}
                                disabled={saving}
                            >
                                <Save size={18} />
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div>
                            <h3 style={{ marginBottom: 'var(--space-lg)' }}>Notifications</h3>

                            <div style={{ marginBottom: 'var(--space-lg)' }}>
                                <label style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: 'var(--space-md)',
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: 'var(--radius-md)',
                                    cursor: 'pointer'
                                }}>
                                    <div>
                                        <p style={{ fontWeight: 500, marginBottom: 4 }}>Enable Notifications</p>
                                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                                            Receive reminders for upcoming tasks and deadlines.
                                        </p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={preferences.notifications}
                                        onChange={(e) => setPreferences({ ...preferences, notifications: e.target.checked })}
                                        style={{ width: 20, height: 20 }}
                                    />
                                </label>
                            </div>

                            <button
                                className="btn btn-primary"
                                onClick={handleSavePreferences}
                                disabled={saving}
                            >
                                <Save size={18} />
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;
