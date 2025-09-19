import React, { useState } from 'react';
import '../styles/Modal.css';

function VoiceTaskModal({ onClose, darkMode }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('');

  const speakConfirmation = (text) => {
    const speech = new SpeechSynthesisUtterance();
    speech.text = `I've added your task: ${text}. Would you like to add another task?`;
    speech.volume = 1;
    speech.rate = 1;
    speech.pitch = 1;
    window.speechSynthesis.speak(speech);
  };

  const startListening = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        setStatus('Listening...');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setTranscript(transcript);
        setStatus('Processing...');
        saveVoiceTask(transcript);
      };

      recognition.onerror = (event) => {
        setStatus('Error: ' + event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } else {
      setStatus('Speech recognition is not supported in your browser.');
    }
  };

  const saveVoiceTask = (text) => {
    const newTask = {
      id: Date.now(),
      title: text,
      createdAt: new Date(),
      type: 'voice',
      completed: false
    };

    // Save to localStorage
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    tasks.push(newTask);
    localStorage.setItem('tasks', JSON.stringify(tasks));

    // Speak confirmation
    speakConfirmation(text);
    setStatus('Task added successfully!');

    // Close modal after delay
    setTimeout(onClose, 3000);
  };

  return (
    <div className="modal-overlay">
      <div className={`modal voice-modal ${darkMode ? 'dark' : 'light'}`}>
        <h2>Voice Task</h2>
        <div className="voice-content">
          <button
            className={`voice-button ${isListening ? 'listening' : ''}`}
            onClick={startListening}
            disabled={isListening}
          >
            {isListening ? '🎤 Listening...' : '🎤 Start Speaking'}
          </button>
          {status && (
            <div className="status-message">
              {status}
            </div>
          )}
          {transcript && (
            <div className="transcript">
              <p>Recognized text:</p>
              <p className="transcript-text">{transcript}</p>
            </div>
          )}
        </div>
        <div className="modal-actions">
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default VoiceTaskModal; 