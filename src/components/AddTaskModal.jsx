import React, { useState } from 'react';
import '../styles/Modal.css';

function AddTaskModal({ onClose, darkMode }) {
  const [taskTitle, setTaskTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (taskTitle.trim()) {
      const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
      const newTask = {
        id: Date.now(),
        title: taskTitle,
        completed: false,
        createdAt: new Date()
      };
      tasks.push(newTask);
      localStorage.setItem('tasks', JSON.stringify(tasks));
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className={`modal ${darkMode ? 'dark' : 'light'}`}
        onClick={e => e.stopPropagation()}
      >
        <h2>Add New Task</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Enter task title"
            autoFocus
          />
          <div className="modal-actions">
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit">Add Task</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddTaskModal; 