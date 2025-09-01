import React, { useState } from 'react';
import { Plus, Trash2, LogOut, Edit3, Save, X } from 'lucide-react';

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

interface NotesProps {
  user: User | null;
  notes: Note[];
  onAddNote: (noteData: { title: string; content: string }) => Promise<any>;
  onUpdateNote: (
    noteId: string,
    updateData: { title?: string; content?: string }
  ) => Promise<any>;
  onDeleteNote: (noteId: string) => Promise<any>;
  onNavigate: (view: 'auth' | 'welcome' | 'notes') => void;
  onLogout: () => void;
}

const Notes: React.FC<NotesProps> = ({
  user,
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onNavigate,
  onLogout,
}) => {
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [editData, setEditData] = useState({ title: '', content: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle create note
  const handleCreateNote = async () => {
    if (!newNote.title.trim() || !newNote.content.trim()) {
      setError('Title and content are required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onAddNote(newNote);
      setNewNote({ title: '', content: '' });
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  };

  // Handle delete note
  const handleDeleteNote = async (noteId: string) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      await onDeleteNote(noteId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Handle edit note
  const handleEditNote = (note: Note) => {
    setEditingNote(note.id);
    setEditData({ title: note.title, content: note.content });
  };

  // Handle save edit
  const handleSaveEdit = async (noteId: string) => {
    if (!editData.title.trim() || !editData.content.trim()) {
      setError('Title and content are required');
      return;
    }
    try {
      await onUpdateNote(noteId, editData);
      setEditingNote(null);
      setEditData({ title: '', content: '' });
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingNote(null);
    setEditData({ title: '', content: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <button
                onClick={() => onNavigate('welcome')}
                className="text-gray-600 hover:text-gray-900 mr-4"
              >
                ← Back
              </button>
              <h1 className="text-2xl font-bold text-gray-900">My Notes</h1>
            </div>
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
        {/* Create Note Form */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Create New Note</h2>
          <div className="space-y-4">
            <input
              type="text"
              value={newNote.title}
              onChange={(e) =>
                setNewNote((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Note title"
            />
            <textarea
              value={newNote.content}
              onChange={(e) =>
                setNewNote((prev) => ({ ...prev, content: e.target.value }))
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-32 resize-none"
              placeholder="Write your note here..."
            />
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}
            <button
              onClick={handleCreateNote}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center"
            >
              <Plus className="w-5 h-5 mr-2" />
              {loading ? 'Creating...' : 'Create Note'}
            </button>
          </div>
        </div>

        {/* Notes List */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-800">Your Notes ({notes.length})</h2>
          {notes.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <p className="text-gray-500 text-lg">
                No notes yet. Create your first note above!
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
                >
                  {editingNote === note.id ? (
                    // Edit mode
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={editData.title}
                        onChange={(e) =>
                          setEditData((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Note title"
                      />
                      <textarea
                        value={editData.content}
                        onChange={(e) =>
                          setEditData((prev) => ({
                            ...prev,
                            content: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-24 resize-none"
                        placeholder="Note content"
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleSaveEdit(note.id)}
                          className="flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <Save className="w-4 h-4 mr-1" />
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="flex items-center bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    // View mode
                    <>
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-semibold text-gray-800">
                          {note.title}
                        </h3>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditNote(note)}
                            className="text-blue-500 hover:text-blue-700 transition-colors p-1"
                            title="Edit note"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-red-500 hover:text-red-700 transition-colors p-1"
                            title="Delete note"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-gray-600 mb-3 whitespace-pre-wrap">
                        {note.content}
                      </p>
                      <div className="text-sm text-gray-400 flex justify-between">
                        <span>
                          Created: {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                        {note.updatedAt && note.updatedAt !== note.createdAt && (
                          <span>
                            Updated: {new Date(note.updatedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notes;
