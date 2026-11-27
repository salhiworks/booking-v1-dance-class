import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import Overview from './pages/Overview';
import Appointments from './pages/Appointments';
import ServicesPage from './pages/ServicesPage';
import BusinessHoursPage from './pages/BusinessHoursPage';
import BlockedDatesPage from './pages/BlockedDatesPage';
import SettingsPage from './pages/SettingsPage';
import { LockKeyhole, ShieldAlert } from 'lucide-react';

type GateState = 'loading' | 'unauthenticated' | 'unauthorized' | 'authorized';

export default function AdminGate() {
  const [state, setState] = useState<GateState>('loading');
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function checkAdminAccess(): Promise<GateState> {
      try {
        const { data: sessionRes } = await supabase.auth.getSession();
        const currentSession = sessionRes.session;
        if (cancelled) return 'loading';
        if (!currentSession) {
          setSession(null);
          return 'unauthenticated';
        }
        setSession(currentSession);
        const { data: userRes } = await supabase.auth.getUser();
        const user = userRes.user;
        if (!user) return 'unauthenticated';
        const { data: adminRow, error } = await supabase
          .from('admin_users')
          .select('id, user_id')
          .eq('user_id', user.id)
          .maybeSingle();
        if (error) {
          // Don't sign out automatically — keep the session and report unauthorized.
          return 'unauthorized';
        }
        return adminRow ? 'authorized' : 'unauthorized';
      } catch {
        return 'unauthorized';
      }
    }

    (async () => {
      try {
        const next = await checkAdminAccess();
        if (!cancelled) setState(next);
      } finally {
        // no-op
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      // Supabase: never await another Supabase call inside this callback (it can
      // deadlock the client, e.g. "Verifying access" forever). Run it right after.
      setTimeout(async () => {
        if (cancelled) return;
        setSession(newSession);
        if (event === 'SIGNED_OUT') {
          setState('unauthenticated');
          return;
        }
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          const next = await checkAdminAccess();
          if (!cancelled) setState(next);
        }
      }, 0);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (state === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center bg-cream-50">
        <div className="flex flex-col items-center gap-4 text-ink-600">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-plum-100 text-plum-700 animate-pulse">
            <LockKeyhole size={20} />
          </div>
          <div className="text-sm">Verifying access…</div>
        </div>
      </div>
    );
  }

  if (state === 'unauthenticated') {
    return <AdminLogin />;
  }

  if (state === 'unauthorized') {
    return (
      <div className="grid min-h-screen place-items-center bg-cream-50 px-4">
        <div className="max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-lift">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-rose-100 text-rose-500">
            <ShieldAlert size={20} />
          </div>
          <h2 className="mt-4 font-display text-2xl text-ink-900">
            Almost there.
          </h2>
          <p className="mt-2 text-ink-600">
            You are signed in, but you are not authorized as an admin.
          </p>
          <p className="mt-2 text-xs text-ink-500">
            {session?.user?.email}
          </p>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
            }}
            className="btn-ghost mt-6"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout session={session}>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="hours" element={<BusinessHoursPage />} />
        <Route path="blocked" element={<BlockedDatesPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Routes>
    </AdminLayout>
  );
}
