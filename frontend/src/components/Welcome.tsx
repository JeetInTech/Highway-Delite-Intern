import React, { useState, useEffect } from 'react';
import { LogOut, FileText, Calendar, User as UserIcon } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

interface WelcomeProps {
  user: User | null;
  notes: Note[];
  onNavigate: (view: 'auth' | 'welcome' | 'notes') => void;
  onLogout: () => void;
}

const Welcome: React.FC<WelcomeProps> = ({ user, notes, onNavigate, onLogout }) => {
  const [userStats, setUserStats] = useState({
    totalNotes: 0,
    lastUpdated: null as string | null,
    memberSince: null as string | null
  });

  const API_BASE_URL = 'http://localhost:5000/api';

  // API call helper
  const apiCall = async (endpoint: string, method: string = 'GET') => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.message || 'Something went wrong');
    }
    
    return result;
  };

  // Load user statistics
  useEffect(() => {
    loadUserStats();
  }, []);

  const loadUserStats = async () => {
    try {
      const response = await apiCall('/user/stats');
      setUserStats({
        totalNotes: response.totalNotes || 0,
        lastUpdated: response.lastNoteUpdate || null,
        memberSince: user?.createdAt || null
      });
    } catch (err: any) {
      console.error('Error loading user stats:', err.message);
      // Fallback to local data if API fails
      setUserStats({
        totalNotes: notes.length,
        lastUpdated: notes[0]?.updatedAt || notes[0]?.createdAt || null,
        memberSince: user?.createdAt || null
      });
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getRecentActivity = () => {
    const recentNotes = notes
      .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
      .slice(0, 3);
    
    return recentNotes;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-100">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">NoteTaker</h1>
            <button
              onClick={onLogout}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {/* Welcome Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {getGreeting()}, {user?.name}!
          </h2>
          <p className="text-gray-600 mb-6">Welcome back to your personal note-taking space.</p>
          
          {/* Stats Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-xl">
              <div className="flex items-center mb-2">
                <UserIcon className="w-6 h-6 mr-2" />
                <h3 className="text-lg font-semibold">Profile</h3>
              </div>
              <p className="opacity-90 text-sm">Email: {user?.email}</p>
              <p className="opacity-90 text-sm">
                Member since: {formatDate(userStats.memberSince)}
              </p>
            </div>
            
            <div className="bg-gradient-to-r from-green-500 to-teal-600 text-white p-6 rounded-xl">
              <div className="flex items-center mb-2">
                <FileText className="w-6 h-6 mr-2" />
                <h3 className="text-lg font-semibold">Your Notes</h3>
              </div>
              <p className="opacity-90 text-sm">Total notes: {userStats.totalNotes}</p>
              <p className="opacity-90 text-sm">
                Status: {userStats.totalNotes > 0 ? 'Active writer' : 'Get started!'}
              </p>
            </div>
            
            <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white p-6 rounded-xl">
              <div className="flex items-center mb-2">
                <Calendar className="w-6 h-6 mr-2" />
                <h3 className="text-lg font-semibold">Activity</h3>
              </div>
              <p className="opacity-90 text-sm">
                Last updated: {formatDate(userStats.lastUpdated)}
              </p>
              <p className="opacity-90 text-sm">
                {userStats.totalNotes > 0 ? 'Keep it up!' : 'Start writing today!'}
              </p>
            </div>
          </div>
          
          {/* Action Button */}
          <button
            onClick={() => onNavigate('notes')}
            className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            {userStats.totalNotes > 0 ? 'Manage Notes' : 'Create Your First Note'}
          </button>
        </div>

        {/* Recent Activity */}
        {userStats.totalNotes > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {getRecentActivity().map((note) => (
                <div key={note.id} className="border-l-4 border-indigo-500 pl-4 py-2">
                  <h4 className="font-semibold text-gray-800">{note.title}</h4>
                  <p className="text-gray-600 text-sm line-clamp-2">
                    {note.content.length > 100 
                      ? `${note.content.substring(0, 100)}...` 
                      : note.content
                    }
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    {note.updatedAt && note.updatedAt !== note.createdAt 
                      ? `Updated ${formatDate(note.updatedAt)}`
                      : `Created ${formatDate(note.createdAt)}`
                    }
                  </p>
                </div>
              ))}
            </div>
            {notes.length > 3 && (
              <button
                onClick={() => onNavigate('notes')}
                className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium"
              >
                View all {userStats.totalNotes} notes →
              </button>
            )}
          </div>
        )}

        {/* Quick Tips */}
        {userStats.totalNotes === 0 && (
          <div className="bg-blue-50 rounded-2xl p-8 mt-8">
            <h3 className="text-xl font-bold text-blue-900 mb-4">Getting Started</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">📝 Create Notes</h4>
                <p className="text-blue-700 text-sm">
                  Start by creating your first note. Add a title and content to organize your thoughts.
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">✏️ Edit & Update</h4>
                <p className="text-blue-700 text-sm">
                  Your notes are always editable. Click the edit icon to modify any note anytime.
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">🗂️ Stay Organized</h4>
                <p className="text-blue-700 text-sm">
                  All your notes are automatically saved and organized by creation date.
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">🔒 Secure & Private</h4>
                <p className="text-blue-700 text-sm">
                  Your notes are securely stored and only accessible by you.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Welcome;