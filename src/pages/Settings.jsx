import React, { useState, useEffect } from 'react';
import '../styles/Settings.css';

function Settings({ darkMode, setDarkMode }) {
  const [settings, setSettings] = useState({
    theme: darkMode ? 'dark' : 'light',
    themeColor: '#007bff', // default blue
    notifications: true,
    aiSensitivity: 'medium',
    syncEnabled: false,
  });

  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = JSON.parse(localStorage.getItem('appSettings') || '{}');
    if (Object.keys(savedSettings).length > 0) {
      setSettings(prev => ({ ...prev, ...savedSettings }));
    }

    // Check if user is logged in
    const savedUser = JSON.parse(localStorage.getItem('user'));
    if (savedUser) {
      setUser(savedUser);
    }
  }, []);

  useEffect(() => {
    // Update theme whenever settings change
    if (settings.theme === 'dark' && !darkMode) {
      setDarkMode(true);
    } else if (settings.theme === 'light' && darkMode) {
      setDarkMode(false);
    }

    // Apply theme color
    document.documentElement.style.setProperty('--primary-color', settings.themeColor);
    
    // Save settings to localStorage
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings, darkMode, setDarkMode]);

  const themeColors = [
    { name: 'Blue', value: '#007bff' },
    { name: 'Green', value: '#28a745' },
    { name: 'Yellow', value: '#ffc107' },
    { name: 'Grey', value: '#6c757d' },
    { name: 'Purple', value: '#6f42c1' },
    { name: 'Red', value: '#dc3545' }
  ];

  const handleLogin = (e) => {
    e.preventDefault();
    // Simulate login process
    setSyncStatus('Logging in...');
    setTimeout(() => {
      const mockUser = {
        email: loginForm.email,
        name: loginForm.email.split('@')[0],
        id: Date.now()
      };
      setUser(mockUser);
      localStorage.setItem('user', JSON.stringify(mockUser));
      setSyncStatus('Logged in successfully!');
      setTimeout(() => setSyncStatus(''), 2000);
    }, 1500);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setSyncStatus('Logged out successfully!');
    setTimeout(() => setSyncStatus(''), 2000);
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setSettings(prev => ({ ...prev, notifications: true }));
        new Notification('Notifications Enabled', {
          body: 'You will now receive notifications for tasks and reminders'
        });
      } else {
        setSettings(prev => ({ ...prev, notifications: false }));
        alert('Notifications permission denied. You can change this in your browser settings.');
      }
    } else {
      alert('Your browser does not support notifications');
    }
  };

  return (
    <div className={`settings-container ${darkMode ? 'dark' : 'light'}`}>
      <header className="page-header">
        <h1>Settings</h1>
        <p>Customize your experience</p>
      </header>

      <div className="settings-grid">
        {/* Theme Settings */}
        <section className="settings-section">
          <h2>🎨 Theme Customization</h2>
          <div className="setting-group">
            <label>Theme Mode</label>
            <div className="theme-toggle">
              <button 
                className={settings.theme === 'light' ? 'active' : ''}
                onClick={() => setSettings(prev => ({ ...prev, theme: 'light' }))}
              >
                ☀️ Light
              </button>
              <button 
                className={settings.theme === 'dark' ? 'active' : ''}
                onClick={() => setSettings(prev => ({ ...prev, theme: 'dark' }))}
              >
                🌙 Dark
              </button>
            </div>
          </div>

          <div className="setting-group">
            <label>Theme Color</label>
            <div className="color-options">
              {themeColors.map(color => (
                <button
                  key={color.value}
                  className={`color-option ${settings.themeColor === color.value ? 'active' : ''}`}
                  style={{ backgroundColor: color.value }}
                  onClick={() => setSettings(prev => ({ ...prev, themeColor: color.value }))}
                  title={color.name}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Notification Settings */}
        <section className="settings-section">
          <h2>🔔 Notifications</h2>
          <div className="setting-group">
            <label>Task Reminders</label>
            <div className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={() => {
                  if (!settings.notifications) {
                    requestNotificationPermission();
                  } else {
                    setSettings(prev => ({ ...prev, notifications: false }));
                  }
                }}
              />
              <span className="slider round"></span>
            </div>
          </div>
        </section>

        {/* AI Settings */}
        <section className="settings-section">
          <h2>🤖 AI Customization</h2>
          <div className="setting-group">
            <label>AI Sensitivity</label>
            <select
              value={settings.aiSensitivity}
              onChange={(e) => setSettings(prev => ({ 
                ...prev, 
                aiSensitivity: e.target.value 
              }))}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </section>

        {/* Account & Sync */}
        <section className="settings-section">
          <h2>🔄 Account & Sync</h2>
          {user ? (
            <div className="user-profile">
              <div className="user-info">
                <span className="user-email">{user.email}</span>
                <span className="sync-status">{syncStatus}</span>
              </div>
              <button className="logout-button" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <form className="login-form" onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email"
                value={loginForm.email}
                onChange={(e) => setLoginForm(prev => ({ 
                  ...prev, 
                  email: e.target.value 
                }))}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={loginForm.password}
                onChange={(e) => setLoginForm(prev => ({ 
                  ...prev, 
                  password: e.target.value 
                }))}
                required
              />
              <button type="submit">Login</button>
              {syncStatus && <p className="sync-status">{syncStatus}</p>}
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export default Settings; 