import React, { useState, useEffect } from 'react';
import '../styles/Home.css';
import AddTaskModal from '../components/AddTaskModal';
import VoiceTaskModal from '../components/VoiceTaskModal';
import ReminderModal from '../components/ReminderModal';
import StatsModal from '../components/StatsModal';

function Home({ darkMode }) {
  const [showAddTask, setShowAddTask] = useState(false);
  const [showVoiceTask, setShowVoiceTask] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [taskStats, setTaskStats] = useState({
    total: 0,
    pending: 0,
    completed: 0
  });
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    // Load tasks and calculate stats
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    setTaskStats({
      total: tasks.length,
      pending: tasks.filter(task => !task.completed).length,
      completed: tasks.filter(task => task.completed).length
    });

    // Load reminders
    const savedReminders = JSON.parse(localStorage.getItem('reminders') || '[]');
    setReminders(savedReminders);
  }, [showAddTask, showVoiceTask, showReminder]);

  const quickActions = [
    { 
      title: 'Add Voice Task', 
      icon: '🎤', 
      color: '#0066FF',
      onClick: () => setShowVoiceTask(true)
    },
    { 
      title: 'New Task', 
      icon: '✏️', 
      color: '#34C759',
      onClick: () => setShowAddTask(true)
    },
    { 
      title: 'Set Reminder', 
      icon: '⏰', 
      color: '#FF9500',
      onClick: () => setShowReminder(true)
    },
    { 
      title: 'View Reports', 
      icon: '📊', 
      color: '#FF3B30',
      onClick: () => setShowStats(true)
    }
  ];

  // Get upcoming reminders (today and next 3 days)
  const today = new Date();
  const nextThreeDays = new Date(today);
  nextThreeDays.setDate(today.getDate() + 3);
  
  const upcomingReminders = reminders
    .filter(reminder => {
      const reminderDate = new Date(`${reminder.date}T${reminder.time}`);
      return reminderDate >= today && reminderDate <= nextThreeDays;
    })
    .sort((a, b) => {
      return new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`);
    })
    .slice(0, 3); // Only show 3 closest reminders

  return (
    <div className={`home-container ${darkMode ? 'dark' : 'light'}`}>
      <header className="welcome-header">
        <h1>Welcome Back, Vamsee! 👋</h1>
        <p>Here's an overview of your tasks</p>
      </header>

      <div className="dashboard-grid">
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: 'rgba(0, 122, 255, 0.1)' }}>✅</div>
            <div className="stat-info">
              <h3>Total Tasks</h3>
              <p className="stat-number">{taskStats.total}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: 'rgba(255, 149, 0, 0.1)' }}>⏳</div>
            <div className="stat-info">
              <h3>Pending</h3>
              <p className="stat-number">{taskStats.pending}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: 'rgba(52, 199, 89, 0.1)' }}>✔️</div>
            <div className="stat-info">
              <h3>Completed</h3>
              <p className="stat-number">{taskStats.completed}</p>
            </div>
          </div>
        </div>

        <div className="upcoming-reminders">
          <h2>Upcoming Reminders</h2>
          {upcomingReminders.length > 0 ? (
            <div className="reminders-list">
              {upcomingReminders.map(reminder => (
                <div 
                  key={reminder.id} 
                  className={`reminder-preview priority-${reminder.priority}`}
                >
                  <div className="reminder-time">
                    {new Date(`${reminder.date}T${reminder.time}`).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                  <div className="reminder-content">
                    <h4>{reminder.title}</h4>
                    <p>{new Date(reminder.date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-reminders">No upcoming reminders. Create one now!</p>
          )}
        </div>
      </div>

      <section className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          {quickActions.map((action, index) => (
            <button 
              key={index} 
              className="action-button"
              style={{ '--button-color': action.color }}
              onClick={action.onClick}
            >
              <span className="action-icon">{action.icon}</span>
              {action.title}
            </button>
          ))}
        </div>
      </section>

      {showAddTask && (
        <AddTaskModal 
          onClose={() => setShowAddTask(false)} 
          darkMode={darkMode}
        />
      )}

      {showVoiceTask && (
        <VoiceTaskModal 
          onClose={() => setShowVoiceTask(false)}
          darkMode={darkMode}
        />
      )}

      {showReminder && (
        <ReminderModal 
          onClose={() => setShowReminder(false)}
          darkMode={darkMode}
        />
      )}

      {showStats && (
        <StatsModal 
          onClose={() => setShowStats(false)}
          darkMode={darkMode}
          stats={taskStats}
        />
      )}
    </div>
  );
}

export default Home; 