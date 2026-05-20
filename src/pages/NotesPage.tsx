import { useEffect, useState } from 'react';
import { supabase, Note } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  Plus, Trash2, Save, X, FileText, Search,
  Loader2, AlertCircle, Clock
} from 'lucide-react';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

interface NoteFormProps {
  note?: Note;
  onSave: (title: string, content: string) => Promise<void>;
  onCancel: () => void;
}

function NoteForm({ note, onSave, onCancel }: NoteFormProps) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave(title, content);
    setSaving(false);
  }

  return (
    <div className="flex flex-col h-full">
      <input
        autoFocus
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Note title"
        className="bg-transparent text-white text-xl font-semibold placeholder-slate-600 border-none outline-none mb-4"
      />
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="Write your note here..."
        className="flex-1 bg-transparent text-slate-300 placeholder-slate-600 border-none outline-none resize-none text-sm leading-relaxed"
      />
      <div className="flex justify-end gap-2 pt-4 border-t border-slate-800 mt-4">
        <button
          onClick={onCancel}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" /> Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving || !title.trim()}
          className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-sky-500 hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save
        </button>
      </div>
    </div>
  );
}

export default function NotesPage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchNotes();
  }, [user]);

  async function fetchNotes() {
    setLoading(true);
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', user!.id)
      .order('updated_at', { ascending: false });
    if (error) setError(error.message);
    else setNotes(data ?? []);
    setLoading(false);
  }

  async function createNote(title: string, content: string) {
    const { data, error } = await supabase
      .from('notes')
      .insert({ user_id: user!.id, title, content })
      .select()
      .single();
    if (error) { setError(error.message); return; }
    setNotes(prev => [data, ...prev]);
    setIsCreating(false);
    setSelectedId(data.id);
  }

  async function updateNote(id: string, title: string, content: string) {
    const { data, error } = await supabase
      .from('notes')
      .update({ title, content })
      .eq('id', id)
      .select()
      .single();
    if (error) { setError(error.message); return; }
    setNotes(prev => prev.map(n => n.id === id ? data : n));
    setSelectedId(null);
  }

  async function deleteNote(id: string) {
    setDeletingId(id);
    const { error } = await supabase.from('notes').delete().eq('id', id);
    if (error) setError(error.message);
    else {
      setNotes(prev => prev.filter(n => n.id !== id));
      if (selectedId === id) setSelectedId(null);
    }
    setDeletingId(null);
  }

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase())
  );

  const selectedNote = notes.find(n => n.id === selectedId);

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-72 shrink-0 border-r border-slate-800 flex flex-col">
        {/* Search + New */}
        <div className="p-4 space-y-3 border-b border-slate-800">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-sky-500 transition"
            />
          </div>
          <button
            onClick={() => { setIsCreating(true); setSelectedId(null); }}
            className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-white text-sm font-medium rounded-lg py-2 transition"
          >
            <Plus className="w-4 h-4" /> New Note
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 text-slate-500 animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <FileText className="w-8 h-8 text-slate-700 mb-2" />
              <p className="text-slate-500 text-sm">
                {search ? 'No matching notes' : 'No notes yet'}
              </p>
            </div>
          ) : (
            filtered.map(note => (
              <button
                key={note.id}
                onClick={() => { setSelectedId(note.id); setIsCreating(false); }}
                className={`w-full text-left px-4 py-3 border-b border-slate-800/60 hover:bg-slate-800/50 transition group ${selectedId === note.id ? 'bg-slate-800' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-white truncate">{note.title || 'Untitled'}</p>
                  <button
                    onClick={e => { e.stopPropagation(); deleteNote(note.id); }}
                    disabled={deletingId === note.id}
                    className="shrink-0 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition p-0.5"
                  >
                    {deletingId === note.id
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <Trash2 className="w-3.5 h-3.5" />
                    }
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{note.content || 'Empty note'}</p>
                <div className="flex items-center gap-1 mt-1.5">
                  <Clock className="w-3 h-3 text-slate-600" />
                  <span className="text-xs text-slate-600">{formatDate(note.updated_at)}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Editor pane */}
      <div className="flex-1 p-8 overflow-y-auto">
        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 mb-6">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <p className="text-red-400 text-sm">{error}</p>
            <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {isCreating ? (
          <NoteForm
            onSave={createNote}
            onCancel={() => setIsCreating(false)}
          />
        ) : selectedNote ? (
          <NoteForm
            key={selectedNote.id}
            note={selectedNote}
            onSave={(title, content) => updateNote(selectedNote.id, title, content)}
            onCancel={() => setSelectedId(null)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-slate-600" />
            </div>
            <h2 className="text-lg font-medium text-slate-400 mb-1">Select a note to edit</h2>
            <p className="text-slate-600 text-sm">Or create a new one to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
