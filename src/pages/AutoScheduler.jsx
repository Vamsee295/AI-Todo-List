import React, { useState, useEffect } from 'react';
import '../styles/AutoScheduler.css';

function AutoScheduler({ darkMode }) {
  const [tasks, setTasks] = useState([]);
  const [scheduledTasks, setScheduledTasks] = useState([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Load tasks from localStorage
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const pendingTasks = allTasks.filter(task => !task.completed);
    setTasks(pendingTasks);

    // Load scheduled tasks if any
    const savedSchedule = JSON.parse(localStorage.getItem('scheduledTasks') || '[]');
    setScheduledTasks(savedSchedule);
  }, []);

  const generateSchedule = () => {
    setIsGenerating(true);
    
    // Simulate AI processing
    setTimeout(() => {
      // Sort tasks by priority and deadline
      const sorted = [...tasks].sort((a, b) => {
        // Sort by priority first (high to low)
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        const priorityA = a.priority ? priorityOrder[a.priority] : 1;
        const priorityB = b.priority ? priorityOrder[b.priority] : 1;
        
        if (priorityA !== priorityB) return priorityA - priorityB;
        
        // Then by deadline if available
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        
        return 0;
      });
      
      // Assign time blocks based on task priority
      const now = new Date();
      let currentTime = new Date(now);
      currentTime.setHours(9, 0, 0, 0); // Start at 9 AM
      
      const scheduled = sorted.map(task => {
        // Determine duration based on priority (just an example)
        let durationMinutes = 30; // Default
        if (task.priority === 'high') durationMinutes = 60;
        if (task.priority === 'low') durationMinutes = 15;
        
        const scheduledTime = new Date(currentTime);
        
        // Add the task duration for the next task
        currentTime = new Date(currentTime.getTime() + durationMinutes * 60000);
        
        // Check if we've gone past 5 PM, if so move to next day 9 AM
        if (currentTime.getHours() >= 17) {
          currentTime = new Date(currentTime);
          currentTime.setDate(currentTime.getDate() + 1);
          currentTime.setHours(9, 0, 0, 0);
        }
        
        return {
          ...task,
          scheduledTime: scheduledTime.toISOString(),
          duration: durationMinutes
        };
      });
      
      setScheduledTasks(scheduled);
      localStorage.setItem('scheduledTasks', JSON.stringify(scheduled));
      setIsGenerating(false);
    }, 2000); // Simulate 2-second processing time
  };

  const adjustSchedule = (taskId, newTime) => {
    const updatedSchedule = scheduledTasks.map(task => 
      task.id === taskId ? { ...task, scheduledTime: newTime } : task
    );
    setScheduledTasks(updatedSchedule);
    localStorage.setItem('scheduledTasks', JSON.stringify(updatedSchedule));
  };

  const toggleNotifications = () => {
    setNotificationsEnabled(!notificationsEnabled);
    // Request notification permission if enabling
    if (!notificationsEnabled && 'Notification' in window) {
      Notification.requestPermission();
    }
  };

  return (
    <div className={`auto-scheduler-container ${darkMode ? 'dark' : 'light'}`}>
      <header className="page-header">
        <h1>AI Auto-Scheduler</h1>
        <p>Let AI optimize your day</p>
      </header>
      
      <div className="scheduler-controls">
        <button 
          className="generate-button"
          onClick={generateSchedule}
          disabled={isGenerating || tasks.length === 0}
        >
          {isGenerating ? 'Generating...' : 'Generate Optimal Schedule'}
        </button>
        
        <label className="notification-toggle">
          <span>Enable Notifications</span>
          <div className="toggle-switch">
            <input 
              type="checkbox" 
              checked={notificationsEnabled}
              onChange={toggleNotifications}
            />
            <span className="slider round"></span>
          </div>
        </label>
      </div>
      
      {scheduledTasks.length > 0 ? (
        <div className="schedule-timeline">
          <h2>Your Optimized Schedule</h2>
          <div className="timeline">
            {scheduledTasks.map((task, index) => {
              const scheduledDate = new Date(task.scheduledTime);
              return (
                <div 
                  key={task.id} 
                  className={`timeline-item priority-${task.priority || 'medium'}`}
                >
                  <div className="time-block">
                    {scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="timeline-content">
                    <h3>{task.title}</h3>
                    <p>Duration: {task.duration} minutes</p>
                    <input 
                      type="time" 
                      value={scheduledDate.toTimeString().slice(0, 5)} 
                      onChange={(e) => {
                        const [hours, minutes] = e.target.value.split(':');
                        const newDate = new Date(scheduledDate);
                        newDate.setHours(hours, minutes);
                        adjustSchedule(task.id, newDate.toISOString());
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <p>
            {tasks.length === 0 
              ? "You don't have any pending tasks to schedule. Add some tasks first!" 
              : "Click 'Generate Optimal Schedule' to let AI organize your day."}
          </p>
        </div>
      )}
    </div>
  );
}

export default AutoScheduler; 