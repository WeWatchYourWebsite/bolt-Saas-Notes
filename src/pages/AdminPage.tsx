import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Profile } from '../lib/supabase';
import {
  Users, Trash2, ShieldCheck, ShieldOff, Loader2,
  AlertCircle, X, Crown, UserIcon
} from 'lucide-react';

const API_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-actions`;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function AdminPage() {
  const { session, user } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const authHeaders = {
    Authorization: `Bearer ${session?.access_token}`,
    'Content-Type': 'application/json',
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    const res = await fetch(`${API_BASE}/users`, { headers: authHeaders });
    const json = await res.json();
    if (!res.ok) { setError(json.error); setLoading(false); return; }
    setUsers(json.users);
    setLoading(false);
  }

  async function deleteUser(id: string) {
    setDeletingId(id);
    setConfirmDelete(null);
    const res = await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE', headers: authHeaders });
    const json = await res.json();
    if (!res.ok) setError(json.error);
    else setUsers(prev => prev.filter(u => u.id !== id));
    setDeletingId(null);
  }

  async function toggleRole(target: Profile) {
    setTogglingId(target.id);
    const newRole = target.role === 'admin' ? 'user' : 'admin';
    const res = await fetch(`${API_BASE}/users/${target.id}/role`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ role: newRole }),
    });
    const json = await res.json();
    if (!res.ok) setError(json.error);
    else setUsers(prev => prev.map(u => u.id === target.id ? { ...u, role: newRole } : u));
    setTogglingId(null);
  }

  const admins = users.filter(u => u.role === 'admin');
  const regularUsers = users.filter(u => u.role === 'user');

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Admin Panel</h1>
        <p className="text-slate-400 text-sm">Manage user accounts and permissions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total Users', value: users.length, icon: Users, color: 'sky' },
          { label: 'Admins', value: admins.length, icon: Crown, color: 'amber' },
          { label: 'Regular Users', value: regularUsers.length, icon: UserIcon, color: 'emerald' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${
              color === 'sky' ? 'bg-sky-500/20' : color === 'amber' ? 'bg-amber-500/20' : 'bg-emerald-500/20'
            }`}>
              <Icon className={`w-4 h-4 ${
                color === 'sky' ? 'text-sky-400' : color === 'amber' ? 'text-amber-400' : 'text-emerald-400'
              }`} />
            </div>
            <p className="text-2xl font-bold text-white">{loading ? '—' : value}</p>
            <p className="text-slate-500 text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 mb-6">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <p className="text-red-400 text-sm">{error}</p>
          <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-300">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-white font-semibold text-lg mb-2">Delete Account</h3>
            <p className="text-slate-400 text-sm mb-6">
              This will permanently delete the user and all their notes. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg py-2 text-sm font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteUser(confirmDelete)}
                className="flex-1 bg-red-500 hover:bg-red-400 text-white rounded-lg py-2 text-sm font-medium transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Users table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="text-white font-semibold">All Users</h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 text-slate-500 animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Users className="w-8 h-8 text-slate-700 mb-2" />
            <p className="text-slate-500 text-sm">No users found</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {users.map(u => (
              <div key={u.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-800/30 transition">
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
                  <span className="text-sm font-medium text-slate-300">
                    {u.email[0].toUpperCase()}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white truncate">{u.email}</p>
                    {u.id === user?.id && (
                      <span className="text-xs bg-sky-500/20 text-sky-400 px-2 py-0.5 rounded-full">You</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">Joined {formatDate(u.created_at)}</p>
                </div>

                {/* Role badge */}
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  u.role === 'admin'
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-slate-700 text-slate-400'
                }`}>
                  {u.role}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleRole(u)}
                    disabled={togglingId === u.id || u.id === user?.id}
                    title={u.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                    className="p-1.5 text-slate-500 hover:text-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition rounded-lg hover:bg-amber-400/10"
                  >
                    {togglingId === u.id
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : u.role === 'admin'
                        ? <ShieldOff className="w-4 h-4" />
                        : <ShieldCheck className="w-4 h-4" />
                    }
                  </button>
                  <button
                    onClick={() => setConfirmDelete(u.id)}
                    disabled={deletingId === u.id || u.id === user?.id}
                    title="Delete account"
                    className="p-1.5 text-slate-500 hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition rounded-lg hover:bg-red-400/10"
                  >
                    {deletingId === u.id
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Trash2 className="w-4 h-4" />
                    }
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
