import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import MyTasks from './pages/MyTasks';
import VoiceTasks from './pages/VoiceTasks';
import CompletedTasks from './pages/CompletedTasks';
import PendingTasks from './pages/PendingTasks';
import AutoScheduler from './pages/AutoScheduler';
import TaskPriorities from './pages/TaskPriorities';
import FocusMode from './pages/FocusMode';
import Notes from './pages/Notes';
import Settings from './pages/Settings';
import './styles/App.css';

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    document.body.classList.toggle('dark-mode', darkMode);
    document.body.classList.toggle('light-mode', !darkMode);
  }, [darkMode]);

  return (
    <Router>
      <div className={`app ${darkMode ? 'dark' : 'light'}`}>
        <Sidebar darkMode={darkMode} setDarkMode={setDarkMode} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home darkMode={darkMode} />} />
            <Route path="/my-tasks" element={<MyTasks darkMode={darkMode} />} />
            <Route path="/voice-tasks" element={<VoiceTasks darkMode={darkMode} />} />
            <Route path="/completed" element={<CompletedTasks darkMode={darkMode} />} />
            <Route path="/pending" element={<PendingTasks darkMode={darkMode} />} />
            <Route path="/auto-scheduler" element={<AutoScheduler darkMode={darkMode} />} />
            <Route path="/priorities" element={<TaskPriorities darkMode={darkMode} />} />
            <Route path="/focus" element={<FocusMode darkMode={darkMode} />} />
            <Route path="/notes" element={<Notes darkMode={darkMode} />} />
            <Route path="/settings" element={<Settings darkMode={darkMode} setDarkMode={setDarkMode} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
