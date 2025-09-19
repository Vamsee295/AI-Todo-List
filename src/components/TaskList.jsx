import React from 'react';
import TaskItem from './TaskItem';
import '../Styles/List.css';

function TaskList({ tasks, onToggleComplete, onDeleteTask, onEditTask }) {
  return (
    <div className="task-list">
      {tasks.length === 0 ? (
        <div className="empty-state">
          <span className="icon">📝</span>
          <p>No tasks yet! Add one using the input below or try voice commands.</p>
        </div>
      ) : (
        tasks.map(task => (
          <TaskItem
            key={task.id}
            task={task}
            onToggleComplete={onToggleComplete}
            onDeleteTask={onDeleteTask}
            onEditTask={onEditTask}
          />
        ))
      )}
    </div>
  );
}

export default TaskList; 