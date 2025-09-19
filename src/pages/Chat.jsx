import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { db } from '../firebase';
import { collection, addDoc, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import ChatMessage from '../components/ChatMessage';
import VoiceInput from '../components/VoiceInput';
import '../Styles/Chat.css';

function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState('friendly');
  const { currentUser } = useAuth();
  const { darkMode } = useTheme();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (currentUser) {
      const q = query(
        collection(db, `chats/${currentUser.uid}/messages`),
        orderBy('timestamp', 'desc'),
        limit(50)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const newMessages = [];
        snapshot.forEach((doc) => {
          newMessages.push({ id: doc.id, ...doc.data() });
        });
        setMessages(newMessages.reverse());
      });

      return () => unsubscribe();
    }
  }, [currentUser]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsTyping(true);
    try {
      // Add user message to Firestore
      await addDoc(collection(db, `chats/${currentUser.uid}/messages`), {
        text: input,
        sender: 'user',
        timestamp: new Date(),
      });

      // Call OpenAI API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          personality: selectedPersonality,
        }),
      });

      const data = await response.json();

      // Add AI response to Firestore
      await addDoc(collection(db, `chats/${currentUser.uid}/messages`), {
        text: data.message,
        sender: 'ai',
        timestamp: new Date(),
      });

      // Speak the response if text-to-speech is enabled
      if (window.speechSynthesis) {
        const utterance = new SpeechSynthesisUtterance(data.message);
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsTyping(false);
      setInput('');
    }
  };

  return (
    <div className={`chat-container ${darkMode ? 'dark' : ''}`}>
      <div className="messages-container">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {isTyping && <div className="typing-indicator">AI is typing...</div>}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-container">
        <VoiceInput onTranscript={(text) => setInput(text)} />
        <form onSubmit={handleSend}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
          />
          <button type="submit">Send</button>
        </form>
        <select
          value={selectedPersonality}
          onChange={(e) => setSelectedPersonality(e.target.value)}
        >
          <option value="friendly">Friendly</option>
          <option value="professional">Professional</option>
          <option value="sarcastic">Sarcastic</option>
        </select>
      </div>
    </div>
  );
}

export default Chat; 