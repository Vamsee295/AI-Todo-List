import React from 'react';
import '../Styles/Pages.css';

function VoiceTasks({ darkMode }) {
  return (
    <div className={`page-container ${darkMode ? 'dark' : 'light'}`}>
      <h1>Voice Tasks</h1>
      <div className="voice-container">
        {/* Voice content will go here */}
      </div>
    </div>
  );
}

export default VoiceTasks; 