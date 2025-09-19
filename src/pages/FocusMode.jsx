import React, { useState, useEffect } from 'react';
import '../styles/FocusMode.css';

function FocusMode({ darkMode }) {
  const [tasks, setTasks] = useState([]);
  const [currentTask, setCurrentTask] = useState(null);
  const [timer, setTimer] = useState(25 * 60); // 25 minutes in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [sessionType, setSessionType] = useState('work'); // 'work' or 'break'
  const [sound, setSound] = useState('none');
  const [workDuration, setWorkDuration] = useState(25); // in minutes
  const [breakDuration, setBreakDuration] = useState(5); // in minutes
  const [showTimeSettings, setShowTimeSettings] = useState(false);
  
  const sounds = {
    none: { name: 'None', url: '' },
    rain: { name: 'Rain', url: 'https://soundbible.com/mp3/rain_ambient-Mike_Koenig-570742973.mp3' },
    whitenoise: { name: 'White Noise', url: 'https://soundbible.com/mp3/White_Noise_TV_Static-SoundBible.com-1142332513.mp3' },
    forest: { name: 'Forest', url: 'https://soundbible.com/mp3/forest_ambient-Abhishaik-2032283116.mp3' }
  };

  let audioRef = React.useRef(new Audio());

  useEffect(() => {
    // Load tasks from localStorage
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const pendingTasks = allTasks.filter(task => !task.completed);
    setTasks(pendingTasks);
    
    if (pendingTasks.length > 0 && !currentTask) {
      setCurrentTask(pendingTasks[0]);
    }
    
    // Set up timer interval
    let interval = null;
    if (isRunning && timer > 0) {
      interval = setInterval(() => {
        setTimer(seconds => seconds - 1);
      }, 1000);
    } else if (timer === 0) {
      // Timer finished
      if (sessionType === 'work') {
        // Switch to break
        setSessionType('break');
        setTimer(5 * 60); // 5 minute break
      } else {
        // Switch back to work
        setSessionType('work');
        setTimer(25 * 60); // 25 minute work
      }
      // Play notification sound
      playNotification();
    }
    
    return () => clearInterval(interval);
  }, [isRunning, timer, sessionType]);

  useEffect(() => {
    // If timer is not running, update timer when durations change
    if (!isRunning) {
      setTimer(sessionType === 'work' ? workDuration * 60 : breakDuration * 60);
    }
    // eslint-disable-next-line
  }, [workDuration, breakDuration, sessionType]);

  useEffect(() => {
    // Handle ambient sound changes
    if (sound !== 'none') {
      audioRef.current.src = sounds[sound].url;
      audioRef.current.loop = true;
      audioRef.current.play();
    } else {
      audioRef.current.pause();
    }
    
    return () => {
      audioRef.current.pause();
    };
  }, [sound]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startTimer = () => {
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimer(sessionType === 'work' ? workDuration * 60 : breakDuration * 60);
  };

  const playNotification = () => {
    const notification = new Audio('/notification.mp3');
    notification.play();
    
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(sessionType === 'work' ? 'Break Time!' : 'Back to Work!', {
        body: sessionType === 'work' 
          ? 'Great job! Take a 5-minute break.' 
          : 'Break is over. Time to focus again!',
        icon: '/focus-icon.png'
      });
    }
  };

  const completeTask = () => {
    if (!currentTask) return;
    
    // Mark task as completed
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const updatedTasks = allTasks.map(task => 
      task.id === currentTask.id ? { ...task, completed: true } : task
    );
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    
    // Update displayed tasks
    const updatedPendingTasks = tasks.filter(task => task.id !== currentTask.id);
    setTasks(updatedPendingTasks);
    
    // Move to next task if available
    if (updatedPendingTasks.length > 0) {
      setCurrentTask(updatedPendingTasks[0]);
    } else {
      setCurrentTask(null);
    }
  };

  const selectTask = (task) => {
    setCurrentTask(task);
  };

  return (
    <div className={`focus-mode-container ${darkMode ? 'dark' : 'light'}`}>
      <header className="page-header">
        <h1>Focus Mode</h1>
        <p>Distraction-free productivity</p>
      </header>
      
      <div className="focus-content">
        <div className="current-task-panel">
          {currentTask ? (
            <div className="current-task">
              <h2>Current Task</h2>
              <h3>{currentTask.title}</h3>
              <button className="complete-button" onClick={completeTask}>
                Mark as Completed
              </button>
            </div>
          ) : (
            <div className="no-task">
              <h2>No Tasks Available</h2>
              <p>Add tasks to get started with Focus Mode</p>
            </div>
          )}
        </div>
        
        <div className="pomodoro-timer">
          {/* Select Time Button and Settings Panel */}
          <button
            className="select-time-btn"
            style={{ marginBottom: '1rem', padding: '0.5rem 1.2rem', borderRadius: 8, border: 'none', background: 'var(--primary-color)', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}
            onClick={() => setShowTimeSettings(true)}
          >
            Select Time
          </button>
          {showTimeSettings && (
            <div className="timer-settings-modal" style={{ background: darkMode ? 'var(--dark-secondary)' : 'var(--light-secondary)', borderRadius: 12, padding: '1.2rem 2rem', boxShadow: '0 4px 16px rgba(0,0,0,0.10)', marginBottom: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
              <div className="timer-settings" style={{ marginBottom: '1rem', display: 'flex', gap: '1.5rem', alignItems: 'center', justifyContent: 'center' }}>
                <label>
                  Work (min):
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={workDuration}
                    onChange={e => setWorkDuration(Math.max(1, Math.min(120, Number(e.target.value))))}
                    style={{ width: 60, marginLeft: 8, padding: '0.4rem 0.7rem', borderRadius: 6, border: '1px solid #ccc' }}
                    disabled={isRunning && sessionType === 'work'}
                  />
                </label>
                <label>
                  Break (min):
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={breakDuration}
                    onChange={e => setBreakDuration(Math.max(1, Math.min(60, Number(e.target.value))))}
                    style={{ width: 60, marginLeft: 8, padding: '0.4rem 0.7rem', borderRadius: 6, border: '1px solid #ccc' }}
                    disabled={isRunning && sessionType === 'break'}
                  />
                </label>
              </div>
              <button
                className="done-time-btn"
                style={{ padding: '0.4rem 1.2rem', borderRadius: 8, border: 'none', background: 'var(--primary-color)', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' }}
                onClick={() => setShowTimeSettings(false)}
              >
                Done
              </button>
            </div>
          )}
          {/* Timer Settings */}
          <div className="session-type">
            {sessionType === 'work' ? 'Work Session' : 'Break Time'}
          </div>
          <div className="timer-display">
            {formatTime(timer)}
          </div>
          <div className="timer-controls">
            {!isRunning ? (
              <button className="start-button" onClick={startTimer}>Start</button>
            ) : (
              <button className="pause-button" onClick={pauseTimer}>Pause</button>
            )}
            <button className="reset-button" onClick={resetTimer}>Reset</button>
          </div>
        </div>
        
        <div className="ambient-sounds">
          <h2>Ambient Sounds</h2>
          <div className="sound-options">
            {Object.entries(sounds).map(([key, value]) => (
              <button 
                key={key}
                className={`sound-button ${sound === key ? 'active' : ''}`}
                onClick={() => setSound(key)}
              >
                {value.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="task-selection">
        <h2>Available Tasks</h2>
        {tasks.length === 0 ? (
          <p className="no-tasks-message">No pending tasks available.</p>
        ) : (
          <div className="task-list-focus">
            {tasks.map(task => (
              <div 
                key={task.id} 
                className={`task-item-focus ${currentTask && task.id === currentTask.id ? 'active' : ''}`}
                onClick={() => selectTask(task)}
              >
                {task.title}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default FocusMode; 