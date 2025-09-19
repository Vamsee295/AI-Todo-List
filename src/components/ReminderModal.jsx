import React, { useState } from 'react';
import '../styles/Modal.css';

function ReminderModal({ onClose, darkMode }) {
  const [reminder, setReminder] = useState({
    title: '',
    date: '',
    time: '',
    priority: 'medium'
  });

  const today = new Date().toISOString().split('T')[0];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setReminder(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!reminder.title || !reminder.date || !reminder.time) {
      alert('Please fill in all fields');
      return;
    }

    // Create new reminder
    const newReminder = {
      ...reminder,
      id: Date.now(),
      createdAt: new Date()
    };

    // Save to localStorage
    const reminders = JSON.parse(localStorage.getItem('reminders') || '[]');
    reminders.push(newReminder);
    localStorage.setItem('reminders', JSON.stringify(reminders));

    // Schedule notification
    if ('Notification' in window && Notification.permission === 'granted') {
      const reminderTime = new Date(`${reminder.date}T${reminder.time}`);
      const now = new Date();
      const timeUntilReminder = reminderTime.getTime() - now.getTime();
      
      if (timeUntilReminder > 0) {
        setTimeout(() => {
          new Notification('Reminder: ' + reminder.title, {
            body: `It's time for your scheduled reminder!`,
            icon: '/reminder-icon.png'
          });
        }, timeUntilReminder);
      }
    }

    // Provide feedback and close
    alert(`Reminder "${reminder.title}" has been set for ${reminder.date} at ${reminder.time}`);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className={`modal reminder-modal ${darkMode ? 'dark' : 'light'}`}>
        <h2>Set New Reminder</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Reminder Title</label>
            <input
              type="text"
              id="title"
              name="title"
              value={reminder.title}
              onChange={handleInputChange}
              placeholder="Enter reminder title"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                type="date"
                id="date"
                name="date"
                min={today}
                value={reminder.date}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="time">Time</label>
              <input
                type="time"
                id="time"
                name="time"
                value={reminder.time}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              name="priority"
              value={reminder.priority}
              onChange={handleInputChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit">Set Reminder</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReminderModal; 