import React, { useState } from 'react';
import '../Styles/List.css';

function TaskItem({ task, onToggleComplete, onDeleteTask, onEditTask }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);

  const handleSubmit = (e) => {
    e.preventDefault();
    onEditTask(task.id, editText);
    setIsEditing(false);
  };

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggleComplete(task.id)}
      />
      
      {isEditing ? (
        <form onSubmit={handleSubmit} className="edit-form">
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            autoFocus
          />
          <button type="submit">Save</button>
        </form>
      ) : (
        <>
          <span className="task-text">{task.text}</span>
          <div className="task-actions">
            <button onClick={() => setIsEditing(true)}>
              ✏️
            </button>
            <button onClick={() => onDeleteTask(task.id)}>
              🗑️
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default TaskItem; 