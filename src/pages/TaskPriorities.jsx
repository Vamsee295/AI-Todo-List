import React, { useEffect, useState } from 'react';
import '../styles/Pages.css';

const PRIORITY_LEVELS = [
  { value: 'high', label: 'High', color: '#ff4d4f' },
  { value: 'medium', label: 'Medium', color: '#faad14' },
  { value: 'low', label: 'Low', color: '#52c41a' },
];

function getPriorityColor(priority) {
  const found = PRIORITY_LEVELS.find(p => p.value === priority);
  return found ? found.color : '#8884d8';
}

function TaskPriorities({ darkMode }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [search, setSearch] = useState('');
  const [draggedTask, setDraggedTask] = useState(null);

  // Load tasks from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('tasks') || '[]');
    // Ensure each task has a priority
    const withPriority = stored.map(task => ({
      ...task,
      priority: task.priority || 'medium',
    }));
    setTasks(withPriority);
  }, []);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Inline priority update
  const handlePriorityChange = (id, newPriority) => {
    setTasks(tasks => tasks.map(task =>
      task.id === id ? { ...task, priority: newPriority } : task
    ));
  };

  // Drag-and-drop handlers
  const handleDragStart = (task) => setDraggedTask(task);
  const handleDrop = (priority) => {
    if (draggedTask) {
      handlePriorityChange(draggedTask.id, priority);
      setDraggedTask(null);
    }
  };

  // Filtering, sorting, searching
  let filtered = tasks.filter(task =>
    (filter === 'all' || task.priority === filter) &&
    (search === '' || (task.title || task.text || '').toLowerCase().includes(search.toLowerCase()))
  );
  filtered = filtered.sort((a, b) => {
    const aIdx = PRIORITY_LEVELS.findIndex(p => p.value === a.priority);
    const bIdx = PRIORITY_LEVELS.findIndex(p => p.value === b.priority);
    return sortOrder === 'asc' ? aIdx - bIdx : bIdx - aIdx;
  });

  // Analytics
  const priorityCounts = PRIORITY_LEVELS.map(p => ({
    ...p,
    count: tasks.filter(t => t.priority === p.value).length
  }));
  const total = tasks.length;

  return (
    <div className={`page-container ${darkMode ? 'dark' : 'light'}`}> 
      <header className="page-header">
        <h1>Task Priorities</h1>
        <p>Organize tasks by priority level</p>
      </header>

      {/* Controls */}
      <div className="priority-controls">
        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Priorities</option>
          {PRIORITY_LEVELS.map(p => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
        <select value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
          <option value="desc">High → Low</option>
          <option value="asc">Low → High</option>
        </select>
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Analytics */}
      <div className="priority-summary">
        <h3>Summary</h3>
        <div className="priority-stats">
          {priorityCounts.map(p => (
            <div key={p.value} className="priority-stat" style={{ color: p.color }}>
              <span className="priority-badge" style={{ background: p.color }}></span>
              {p.label}: {p.count}
            </div>
          ))}
          <div>Total: {total}</div>
        </div>
        {/* Simple bar visualization */}
        <div className="priority-bar-chart">
          {priorityCounts.map(p => (
            <div
              key={p.value}
              className="priority-bar"
              style={{
                background: p.color,
                width: total ? `${(p.count / total) * 100}%` : 0,
                height: '10px',
                display: 'inline-block',
                marginRight: 2
              }}
              title={`${p.label}: ${p.count}`}
            />
          ))}
        </div>
      </div>

      {/* Task List by Priority */}
      <div className="priority-task-list">
        {PRIORITY_LEVELS.map(p => {
          const groupTasks = filtered.filter(task => task.priority === p.value);
          return (
            <div
              key={p.value}
              className="priority-group"
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(p.value)}
            >
              <h2 style={{ color: p.color }}>
                {p.label.toUpperCase()} TASKS
                <span className="priority-count-badge">{groupTasks.length}</span>
              </h2>
              <ul>
                {groupTasks.length === 0 ? (
                  <li className="no-tasks">No tasks</li>
                ) : (
                  groupTasks.map(task => (
                    <li
                      key={task.id}
                      className="priority-task"
                      draggable
                      onDragStart={() => handleDragStart(task)}
                    >
                      <span className="priority-badge" style={{ background: getPriorityColor(task.priority) }}></span>
                      <span className="task-title">{task.title || task.text}</span>
                      <span className="task-subject">{task.subject ? `(${task.subject})` : '(No Subject)'}</span>
                      <select
                        className="priority-select"
                        value={task.priority}
                        onChange={e => handlePriorityChange(task.id, e.target.value)}
                      >
                        {PRIORITY_LEVELS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                        <option value="custom">Custom</option>
                      </select>
                      {/* Custom tag input if selected */}
                      {task.priority === 'custom' && (
                        <input
                          type="text"
                          className="custom-priority-input"
                          placeholder="Custom tag"
                          value={task.customPriority || ''}
                          onChange={e => setTasks(tasks => tasks.map(t =>
                            t.id === task.id ? { ...t, customPriority: e.target.value } : t
                          ))}
                        />
                      )}
                    </li>
                  ))
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TaskPriorities; 