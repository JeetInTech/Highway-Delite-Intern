import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Welcome from './components/Welcome';
import Notes from './components/Notes';

interface User {
  id: string;
  name: string;
  email: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'auth' | 'welcome' | 'notes'>('auth');
  const [user, setUser] = useState<User | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  // API helper with auth headers
  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('token');

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('token');
        setUser(null);
        setCurrentView('auth');
        throw new Error('Authentication failed');
      }
      throw new Error(`API call failed: ${response.statusText}`);
    }

    return response.json();
  };

  // Verify token and load user
  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userData = await apiCall('/auth/profile');
        setUser(userData.user);
        setCurrentView('welcome');
      } catch (error) {
        console.error('Token verification failed:', error);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, []);

  // Fetch notes when user logs in
  useEffect(() => {
    const fetchNotes = async () => {
      if (!user) return;

      try {
        const notesData = await apiCall('/notes');
        setNotes(notesData.notes || []);
      } catch (error) {
        console.error('Failed to fetch notes:', error);
      }
    };

    fetchNotes();
  }, [user]);

  const handleLogin = async (credentials: { email: string; password: string }) => {
    try {
      const response = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });

      if (response.token) {
        localStorage.setItem('token', response.token);
        setUser(response.user);
        setCurrentView('welcome');
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const handleRegister = async (userData: { name: string; email: string; password: string }) => {
    try {
      const response = await apiCall('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(userData),
      });

      // Registration successful, but needs OTP verification
      return response;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  const handleVerifyOTP = async (otpData: { email: string; otp: string }) => {
    try {
      const response = await apiCall('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify(otpData),
      });

      if (response.token) {
        localStorage.setItem('token', response.token);
        setUser(response.user);
        setCurrentView('welcome');
      }
      return response;
    } catch (error) {
      console.error('OTP verification failed:', error);
      throw error;
    }
  };

  const handleResendOTP = async (email: string) => {
    try {
      const response = await apiCall('/auth/resend-otp', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      return response;
    } catch (error) {
      console.error('Resend OTP failed:', error);
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await apiCall('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      setUser(null);
      setNotes([]);
      localStorage.removeItem('token');
      setCurrentView('auth');
    }
  };

  const addNote = async (noteData: { title: string; content: string }) => {
    try {
      const response = await apiCall('/notes', {
        method: 'POST',
        body: JSON.stringify(noteData),
      });

      setNotes((prev) => [response.note, ...prev]);
      return response.note;
    } catch (error) {
      console.error('Failed to add note:', error);
      throw error;
    }
  };

  const updateNote = async (noteId: string, updateData: { title?: string; content?: string }) => {
    try {
      const response = await apiCall(`/notes/${noteId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData),
      });

      setNotes((prev) =>
        prev.map((note) => (note.id === noteId ? response.note : note))
      );
      return response.note;
    } catch (error) {
      console.error('Failed to update note:', error);
      throw error;
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      await apiCall(`/notes/${noteId}`, {
        method: 'DELETE',
      });

      setNotes((prev) => prev.filter((note) => note.id !== noteId));
    } catch (error) {
      console.error('Failed to delete note:', error);
      throw error;
    }
  };

  const navigateTo = (view: 'auth' | 'welcome' | 'notes') => {
    setCurrentView(view);
  };

  const renderView = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-lg">Loading...</div>
        </div>
      );
    }

    switch (currentView) {
      case 'welcome':
        return (
          <Welcome
            user={user}
            notes={notes}
            onNavigate={navigateTo}
            onLogout={handleLogout}
          />
        );
      case 'notes':
        return (
          <Notes
            user={user}
            notes={notes}
            onAddNote={addNote}
            onUpdateNote={updateNote}
            onDeleteNote={deleteNote}
            onNavigate={navigateTo}
            onLogout={handleLogout}
          />
        );
      default:
        return (
          <Auth
            onLogin={handleLogin}
            onRegister={handleRegister}
          />
        );
    }
  };

  return <div className="App">{renderView()}</div>;
};

export default App;