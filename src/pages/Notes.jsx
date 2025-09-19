import React, { useState, useEffect, useRef } from 'react';
import '../styles/Notes.css';

function Notes({ darkMode }) {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState({ title: '', content: '', pinned: false, linkedTask: '' });
  const [tasks, setTasks] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [showLinked, setShowLinked] = useState(false);
  
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Load notes from localStorage
    const savedNotes = JSON.parse(localStorage.getItem('notes') || '[]');
    setNotes(savedNotes);

    // Load tasks for linking
    const savedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    setTasks(savedTasks);

    // Initialize speech recognition if supported
    if ('webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        
        setNewNote(prev => ({ ...prev, content: transcript }));
      };
      
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };
    }

    return () => {
      // Cleanup speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
    
    setIsRecording(!isRecording);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewNote(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const saveNote = (e) => {
    e.preventDefault();
    
    if (!newNote.title.trim() || !newNote.content.trim()) {
      alert('Please add both title and content for your note');
      return;
    }
    
    // Stop recording if active
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
    
    const timestamp = new Date().toISOString();
    
    if (editingNoteId !== null) {
      // Update existing note
      const updatedNotes = notes.map(note => 
        note.id === editingNoteId 
          ? { ...newNote, updatedAt: timestamp } 
          : note
      );
      setNotes(updatedNotes);
      localStorage.setItem('notes', JSON.stringify(updatedNotes));
    } else {
      // Create new note
      const noteToAdd = {
        ...newNote,
        id: Date.now().toString(),
        createdAt: timestamp,
        updatedAt: timestamp
      };
      
      const updatedNotes = [...notes, noteToAdd];
      setNotes(updatedNotes);
      localStorage.setItem('notes', JSON.stringify(updatedNotes));
    }
    
    // Reset form
    setNewNote({ title: '', content: '', pinned: false, linkedTask: '' });
    setEditingNoteId(null);
  };

  const editNote = (note) => {
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
    
    setNewNote(note);
    setEditingNoteId(note.id);
  };

  const deleteNote = (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    
    const updatedNotes = notes.filter(note => note.id !== noteId);
    setNotes(updatedNotes);
    localStorage.setItem('notes', JSON.stringify(updatedNotes));
    
    if (editingNoteId === noteId) {
      setNewNote({ title: '', content: '', pinned: false, linkedTask: '' });
      setEditingNoteId(null);
    }
  };

  const togglePin = (noteId) => {
    const updatedNotes = notes.map(note => 
      note.id === noteId ? { ...note, pinned: !note.pinned } : note
    );
    setNotes(updatedNotes);
    localStorage.setItem('notes', JSON.stringify(updatedNotes));
  };

  const getLinkedTaskTitle = (taskId) => {
    const task = tasks.find(task => task.id === taskId);
    return task ? task.title : 'Unknown Task';
  };

  // Filter and sort notes: pinned first, then by creation date
  const sortedNotes = [...notes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const filteredNotes = showLinked 
    ? sortedNotes.filter(note => note.linkedTask) 
    : sortedNotes;

  return (
    <div className={`notes-container ${darkMode ? 'dark' : 'light'}`}>
      <header className="page-header">
        <h1>Notes & Ideas</h1>
        <p>Capture your thoughts</p>
      </header>
      
      <div className="notes-layout">
        <aside className="notes-sidebar">
          <div className="filter-options">
            <label className="filter-toggle">
              <span>Show Only Linked Notes</span>
              <div className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={showLinked}
                  onChange={() => setShowLinked(!showLinked)}
                />
                <span className="slider round"></span>
              </div>
            </label>
          </div>
          
          <div className="notes-list">
            {filteredNotes.length === 0 ? (
              <p className="empty-notes">No notes available</p>
            ) : (
              filteredNotes.map(note => (
                <div 
                  key={note.id} 
                  className={`note-item ${editingNoteId === note.id ? 'active' : ''} ${note.pinned ? 'pinned' : ''}`}
                  onClick={() => editNote(note)}
                >
                  <div className="note-header">
                    <h3 className="note-title">{note.title}</h3>
                    <button 
                      className="pin-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePin(note.id);
                      }}
                    >
                      {note.pinned ? '📌' : '📍'}
                    </button>
                  </div>
                  <p className="note-preview">
                    {note.content.length > 60 
                      ? note.content.substring(0, 60) + '...' 
                      : note.content}
                  </p>
                  {note.linkedTask && (
                    <div className="linked-task-badge">
                      🔗 {getLinkedTaskTitle(note.linkedTask)}
                    </div>
                  )}
                  <div className="note-controls">
                    <span className="note-date">
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </span>
                    <button 
                      className="delete-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNote(note.id);
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
        
        <main className="note-editor">
          <form onSubmit={saveNote}>
            <div className="editor-header">
              <input
                type="text"
                name="title"
                placeholder="Note Title"
                value={newNote.title}
                onChange={handleInputChange}
                required
              />
              <div className="header-controls">
                <label className="pin-label">
                  <span>Pin Note</span>
                  <input
                    type="checkbox"
                    name="pinned"
                    checked={newNote.pinned}
                    onChange={handleInputChange}
                  />
                </label>
                
                <button 
                  type="button" 
                  className={`voice-button ${isRecording ? 'recording' : ''}`}
                  onClick={toggleRecording}
                >
                  {isRecording ? '🔴 Recording...' : '🎤 Voice Input'}
                </button>
              </div>
            </div>
            
            <textarea
              name="content"
              placeholder="Start typing your note or use voice input..."
              value={newNote.content}
              onChange={handleInputChange}
              required
            />
            
            <div className="editor-footer">
              <div className="task-link">
                <label>Link to Task:</label>
                <select 
                  name="linkedTask" 
                  value={newNote.linkedTask}
                  onChange={handleInputChange}
                >
                  <option value="">-- Not Linked --</option>
                  {tasks.map(task => (
                    <option key={task.id} value={task.id}>
                      {task.title}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="editor-actions">
                <button 
                  type="button" 
                  className="cancel-button"
                  onClick={() => {
                    setNewNote({ title: '', content: '', pinned: false, linkedTask: '' });
                    setEditingNoteId(null);
                    
                    if (isRecording && recognitionRef.current) {
                      recognitionRef.current.stop();
                      setIsRecording(false);
                    }
                  }}
                >
                  Clear
                </button>
                <button type="submit" className="save-button">
                  {editingNoteId !== null ? 'Update Note' : 'Save Note'}
                </button>
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}

export default Notes; 