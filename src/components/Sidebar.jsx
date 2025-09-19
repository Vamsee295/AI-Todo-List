import React from 'react';
import { NavLink } from 'react-router-dom';
import '../styles/Sidebar.css';

function Sidebar({ darkMode, setDarkMode }) {
  const menuItems = [
    { path: '/', icon: '🏠', name: 'Home', description: 'Main dashboard' },
    { path: '/my-tasks', icon: '✅', name: 'My Tasks', description: 'Task management' },
    { path: '/completed', icon: '✔️', name: 'Completed', description: 'Finished tasks' },
    { path: '/pending', icon: '⏳', name: 'Pending', description: 'Ongoing tasks' },
    { path: '/auto-scheduler', icon: '📅', name: 'AI Auto-Scheduler', description: 'Smart planning' },
    { path: '/priorities', icon: '🔥', name: 'Task Priorities', description: 'Priority levels' },
    { path: '/focus', icon: '🎯', name: 'Focus Mode', description: 'Distraction-free' },
    { path: '/notes', icon: '📝', name: 'Notes & Ideas', description: 'Quick notes' },
    { path: '/settings', icon: '⚙️', name: 'Settings', description: 'Preferences' }
  ];

  return (
    <aside className={`sidebar ${darkMode ? 'dark' : 'light'}`}>
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">🤖</span>
          <h1>AI Todo List</h1>
        </div>
        <button 
          className="theme-toggle" 
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <div className="nav-content">
              <span className="nav-title">{item.name}</span>
              <span className="nav-description">{item.description}</span>
            </div>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="avatar">👤</div>
          <div className="user-info">
            <h3>Vamsee</h3>
            <span className="status">Online</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar; 