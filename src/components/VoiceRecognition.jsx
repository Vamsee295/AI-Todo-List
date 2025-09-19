import React, { useState } from 'react';
import '../Styles/Voice.css';

function VoiceRecognition({ onAddTask }) {
  const [isListening, setIsListening] = useState(false);
  const [feedback, setFeedback] = useState('');

  const startListening = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        setFeedback('Listening...');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setFeedback(`Adding task: ${transcript}`);
        onAddTask(transcript);
      };

      recognition.onerror = (event) => {
        setFeedback('Error: ' + event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setTimeout(() => setFeedback(''), 2000);
      };

      recognition.start();
    } else {
      setFeedback('Speech recognition not supported in your browser.');
    }
  };

  return (
    <div className="voice-recognition">
      <button
        className={`voice-button ${isListening ? 'listening' : ''}`}
        onClick={startListening}
        disabled={isListening}
      >
        {isListening ? '🎤 Listening...' : '🎤 Add Task by Voice'}
      </button>
      {feedback && <div className="feedback">{feedback}</div>}
    </div>
  );
}

export default VoiceRecognition; 