import { ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen, FileText, Shield, LogOut, ChevronRight } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  currentPage: 'notes' | 'admin';
  onNavigate: (page: 'notes' | 'admin') => void;
}

export default function Layout({ children, currentPage, onNavigate }: LayoutProps) {
  const { profile, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-800">
          <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-bold tracking-tight">NoteVault</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavItem
            icon={FileText}
            label="My Notes"
            active={currentPage === 'notes'}
            onClick={() => onNavigate('notes')}
          />
          {profile?.role === 'admin' && (
            <NavItem
              icon={Shield}
              label="Admin Panel"
              active={currentPage === 'admin'}
              onClick={() => onNavigate('admin')}
            />
          )}
        </nav>

        {/* User footer */}
        <div className="px-3 py-3 border-t border-slate-800">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg">
            <div className="w-7 h-7 rounded-full bg-sky-500/20 flex items-center justify-center shrink-0">
              <span className="text-sky-400 text-xs font-semibold">
                {profile?.email?.[0]?.toUpperCase() ?? '?'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">{profile?.email}</p>
              <p className="text-xs text-slate-500 capitalize">{profile?.role}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="w-full mt-1 flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b border-slate-800 flex items-center px-6 gap-2">
          <span className="text-slate-500 text-sm">
            {currentPage === 'notes' ? 'My Notes' : 'Admin Panel'}
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-700" />
          <span className="text-white text-sm font-medium">
            {currentPage === 'notes' ? 'All Notes' : 'Users'}
          </span>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}

function NavItem({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
        active
          ? 'bg-sky-500/20 text-sky-400'
          : 'text-slate-400 hover:text-white hover:bg-slate-800'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}
