import React, { useState, useEffect } from 'react';
import '../styles/Reminders.css';

function Reminders({ darkMode }) {
  const [reminders, setReminders] = useState([]);
  const [newReminder, setNewReminder] = useState({ title: '', date: '', time: '', priority: 'medium' });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    const savedReminders = JSON.parse(localStorage.getItem('reminders') || '[]');
    setReminders(savedReminders);
  }, []);

  const saveToLocalStorage = (data) => {
    localStorage.setItem('reminders', JSON.stringify(data));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewReminder(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!newReminder.title || !newReminder.date || !newReminder.time) {
      alert('Please fill in all fields');
      return;
    }

    if (isEditing) {
      const updatedReminders = reminders.map(reminder =>
        reminder.id === editId ? { ...newReminder, id: editId } : reminder
      );
      setReminders(updatedReminders);
      saveToLocalStorage(updatedReminders);
      setIsEditing(false);
      setEditId(null);
    } else {
      const reminder = {
        ...newReminder,
        id: Date.now(),
        createdAt: new Date()
      };
      const updatedReminders = [...reminders, reminder];
      setReminders(updatedReminders);
      saveToLocalStorage(updatedReminders);

      // Schedule a notification if browser supports it
      scheduleNotification(reminder);
    }

    setNewReminder({ title: '', date: '', time: '', priority: 'medium' });
  };

  const scheduleNotification = (reminder) => {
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
  };

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission();
    }
  };

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const editReminder = (id) => {
    const reminderToEdit = reminders.find(reminder => reminder.id === id);
    if (reminderToEdit) {
      setNewReminder({
        title: reminderToEdit.title,
        date: reminderToEdit.date,
        time: reminderToEdit.time,
        priority: reminderToEdit.priority || 'medium'
      });
      setIsEditing(true);
      setEditId(id);
    }
  };

  const deleteReminder = (id) => {
    const updatedReminders = reminders.filter(reminder => reminder.id !== id);
    setReminders(updatedReminders);
    saveToLocalStorage(updatedReminders);
  };

  const duplicateReminder = (id) => {
    const reminderToDuplicate = reminders.find(reminder => reminder.id === id);
    if (reminderToDuplicate) {
      const duplicated = {
        ...reminderToDuplicate,
        id: Date.now(),
        title: `${reminderToDuplicate.title} (Copy)`,
        createdAt: new Date()
      };
      const updatedReminders = [...reminders, duplicated];
      setReminders(updatedReminders);
      saveToLocalStorage(updatedReminders);
    }
  };

  // Sort reminders by date and time
  const sortedReminders = [...reminders].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`);
    const dateB = new Date(`${b.date}T${b.time}`);
    return dateA - dateB;
  });

  // Group reminders by date
  const groupedReminders = sortedReminders.reduce((groups, reminder) => {
    const date = reminder.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(reminder);
    return groups;
  }, {});

  // Get upcoming reminders (today and future)
  const today = new Date().toISOString().split('T')[0];
  
  return (
    <div className={`reminders-container ${darkMode ? 'dark' : 'light'}`}>
      <header className="reminders-header">
        <h1>{isEditing ? 'Edit Reminder' : 'Set Reminder'}</h1>
      </header>

      <form onSubmit={handleSubmit} className="reminder-form">
        <div className="form-group">
          <label htmlFor="title">Reminder Title</label>
          <input
            type="text"
            id="title"
            name="title"
            value={newReminder.title}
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
              value={newReminder.date}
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
              value={newReminder.time}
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
            value={newReminder.priority}
            onChange={handleInputChange}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <button type="submit" className="submit-button">
          {isEditing ? 'Update Reminder' : 'Set Reminder'}
        </button>
        
        {isEditing && (
          <button 
            type="button" 
            className="cancel-button" 
            onClick={() => {
              setIsEditing(false);
              setEditId(null);
              setNewReminder({ title: '', date: '', time: '', priority: 'medium' });
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <div className="reminders-list">
        <h2>Your Reminders</h2>
        
        {Object.keys(groupedReminders).length === 0 ? (
          <div className="no-reminders">
            <p>You don't have any reminders yet. Create one above!</p>
          </div>
        ) : (
          Object.entries(groupedReminders)
            .sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
            .map(([date, dateReminders]) => (
              <div key={date} className="date-group">
                <h3 className="date-header">
                  {new Date(date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                
                {dateReminders.map(reminder => (
                  <div 
                    key={reminder.id} 
                    className={`reminder-item priority-${reminder.priority}`}
                  >
                    <div className="reminder-content">
                      <h4 className="reminder-title">{reminder.title}</h4>
                      <p className="reminder-time">
                        {new Date(`${reminder.date}T${reminder.time}`).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="reminder-actions">
                      <button 
                        className="edit-button" 
                        onClick={() => editReminder(reminder.id)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button 
                        className="duplicate-button" 
                        onClick={() => duplicateReminder(reminder.id)}
                        title="Duplicate"
                      >
                        📋
                      </button>
                      <button 
                        className="delete-button" 
                        onClick={() => deleteReminder(reminder.id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))
        )}
      </div>
    </div>
  );
}

export default Reminders; 