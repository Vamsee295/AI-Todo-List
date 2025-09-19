import React, { useState, useEffect } from 'react';
import '../styles/Tasks.css';

function PendingTasks({ darkMode }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    // Load tasks from localStorage
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const pendingTasks = allTasks.filter(task => !task.completed);
    setTasks(pendingTasks);
  }, []);

  const completeTask = (id) => {
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const updatedTasks = allTasks.map(task => 
      task.id === id ? { ...task, completed: true } : task
    );
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    
    // Update the displayed tasks
    const updatedPendingTasks = tasks.filter(task => task.id !== id);
    setTasks(updatedPendingTasks);
  };

  return (
    <div className={`tasks-container ${darkMode ? 'dark' : 'light'}`}>
      <header className="tasks-header">
        <h1>Pending Tasks</h1>
        <p>Tasks that are yet to be completed</p>
      </header>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⏳</div>
          <p>No pending tasks. Great job staying on top of things!</p>
        </div>
      ) : (
        <div className="tasks-list">
          {tasks.map(task => (
            <div 
              key={task.id} 
              className="task-item"
            >
              <label className="checkbox-container">
                <input
                  type="checkbox"
                  checked={false}
                  onChange={() => completeTask(task.id)}
                />
                <span className="checkmark"></span>
              </label>
              <span className="task-title">{task.title}</span>
              <div className="task-actions">
                <button 
                  title="Complete task"
                  onClick={() => completeTask(task.id)}
                >
                  ✓
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PendingTasks; 