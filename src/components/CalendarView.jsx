import React from 'react';
import '../Styles/CalendarView.css';

function CalendarView() {
  const days = ['07', '08', '09', '10', '11', '12', '13'];
  const weekDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <div className="date-navigation">
          <h2>March 2022</h2>
          <select className="week-select">
            <option>W9</option>
          </select>
          <div className="nav-arrows">
            <button>←</button>
            <button>→</button>
          </div>
        </div>
        <div className="header-actions">
          <button className="today-btn">Today</button>
          <button className="share-btn">Share</button>
        </div>
      </div>

      <div className="calendar-grid">
        <div className="days-header">
          {days.map((day, index) => (
            <div key={day} className={`day-column ${index === 1 ? 'active' : ''}`}>
              <span className="day-number">{day}</span>
              <span className="day-name">{weekDays[index]}</span>
            </div>
          ))}
        </div>

        <div className="time-grid">
          {/* Time slots and events will go here */}
        </div>
      </div>

      <div className="task-types">
        <h3>Task types</h3>
        <div className="type-list">
          <div className="type-item">
            <span className="type-icon">🎯</span>
            <span>Data at risk</span>
          </div>
          <div className="type-item">
            <span className="type-icon">👥</span>
            <span>Meet</span>
          </div>
          <div className="type-item">
            <span className="type-icon">🎨</span>
            <span>Design team</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CalendarView; 