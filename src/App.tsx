import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthPage from './pages/AuthPage';
import NotesPage from './pages/NotesPage';
import AdminPage from './pages/AdminPage';
import Layout from './components/Layout';
import { Loader2 } from 'lucide-react';

type Page = 'notes' | 'admin';

function AppShell() {
  const { session, profile, loading } = useAuth();
  const [page, setPage] = useState<Page>('notes');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-sky-500 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <AuthPage />;
  }

  const safePage = page === 'admin' && profile?.role !== 'admin' ? 'notes' : page;

  return (
    <Layout currentPage={safePage} onNavigate={setPage}>
      {safePage === 'notes' ? <NotesPage /> : <AdminPage />}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
