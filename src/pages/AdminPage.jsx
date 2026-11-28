import { useEffect, useState } from 'react';
import Dashboard from '../admin/Dashboard';
import Login from '../admin/Login';
import { api, isDemoMode } from '../lib/api';
import { supabase } from '../lib/supabase';

export default function AdminPage() {
  const [session, setSession] = useState(undefined); // undefined = still checking

  useEffect(() => {
    document.title = 'Staff Dashboard · Saskia Fine Dining';
    api.getSession().then(setSession);
    if (isDemoMode) return undefined;
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return null;
  if (!session) return <Login onLogin={setSession} />;
  return (
    <Dashboard
      session={session}
      onSignOut={async () => {
        await api.signOut();
        setSession(null);
      }}
    />
  );
}
