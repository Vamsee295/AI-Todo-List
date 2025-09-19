import React from 'react';
import '../Styles/Modal.css';

function StatsModal({ onClose, darkMode }) {
  const stats = [
    { title: 'Total Tasks', count: 24, icon: '✅', color: '#0066FF' },
    { title: 'Pending', count: 12, icon: '⏳', color: '#FF9500' },
    { title: 'Completed', count: 8, icon: '✔️', color: '#34C759' },
    { title: 'Reminders', count: 4, icon: '⏰', color: '#FF3B30' }
  ];

  return (
    <div className="modal-overlay">
      <div className={`modal stats-modal ${darkMode ? 'dark' : 'light'}`}>
        <h2>Task Statistics</h2>
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div 
              key={index}
              className="stat-card"
              style={{ '--stat-color': stat.color }}
            >
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-info">
                <h3>{stat.title}</h3>
                <p className="stat-count">{stat.count}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="modal-actions">
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default StatsModal; 