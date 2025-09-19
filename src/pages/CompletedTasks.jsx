import React, { useState, useEffect } from 'react';
import '../styles/Tasks.css';

function CompletedTasks({ darkMode }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    // Load tasks from localStorage
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const completedTasks = allTasks.filter(task => task.completed);
    setTasks(completedTasks);
  }, []);

  const deleteTask = (id) => {
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const updatedTasks = allTasks.filter(task => task.id !== id);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    
    // Update the displayed tasks
    const updatedCompletedTasks = tasks.filter(task => task.id !== id);
    setTasks(updatedCompletedTasks);
  };

  const restoreTask = (id) => {
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const updatedTasks = allTasks.map(task => 
      task.id === id ? { ...task, completed: false } : task
    );
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    
    // Update the displayed tasks
    const updatedCompletedTasks = tasks.filter(task => task.id !== id);
    setTasks(updatedCompletedTasks);
  };

  return (
    <div className={`tasks-container ${darkMode ? 'dark' : 'light'}`}>
      <header className="tasks-header">
        <h1>Completed Tasks</h1>
        <p>Archive of your finished tasks</p>
      </header>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">✓</div>
          <p>No completed tasks yet. Finish some tasks to see them here!</p>
        </div>
      ) : (
        <div className="tasks-list">
          {tasks.map(task => (
            <div 
              key={task.id} 
              className="task-item completed"
            >
              <span className="task-title">{task.title}</span>
              <span className="completion-date">
                {new Date(task.createdAt).toLocaleDateString()}
              </span>
              <div className="task-actions">
                <button 
                  title="Restore task"
                  onClick={() => restoreTask(task.id)}
                >
                  ↩️
                </button>
                <button 
                  title="Delete task"
                  onClick={() => deleteTask(task.id)}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CompletedTasks; 