import { useState } from 'react';
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Logo from '../components/public/Logo';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
        setLoading(false);
      }
      // On success, AdminGate's onAuthStateChange will run the admin check.
    } catch (err: any) {
      setError(err?.message ?? 'Sign in failed.');
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=2000&q=80"
          alt="A dancer practicing in a softly-lit studio."
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-plum-900/80 via-ink-900/60 to-ink-900/90" />
        <div className="absolute inset-0 grain opacity-30" />
        <div className="absolute inset-x-12 bottom-12 max-w-md text-cream-50">
          <div className="text-[10px] uppercase tracking-[0.32em] text-cream-100/70">
            Studio operations
          </div>
          <h2 className="mt-3 font-display text-4xl leading-tight">
            Manage your dance studio with calm and clarity.
          </h2>
          <p className="mt-3 text-cream-100/80">
            Class schedules, reservations, and studio settings — everything you need
            to run the floor.
          </p>
        </div>
        <div className="absolute left-12 top-12 flex items-center gap-3 text-cream-50">
          <Logo tone="light" />
          <div>
            <div className="font-display text-lg leading-none">Lumière</div>
            <div className="text-[10px] uppercase tracking-[0.32em] text-cream-100/70">
              Dance Studio
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-cream-50 px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.32em] text-ink-500 hover:text-ink-900">
            ← Back to public site
          </Link>
          <h1 className="display-heading mt-6 text-3xl sm:text-4xl">Sign in to admin</h1>
          <p className="mt-3 text-ink-600">
            Welcome back. Sign in to manage classes, reservations, and the studio's settings.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="label-field" htmlFor="admin-email">
                <Mail size={11} className="mb-0.5 mr-1 inline" /> Email
              </label>
              <input
                id="admin-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="instructor@lumiere-dance.com"
              />
            </div>
            <div>
              <label className="label-field" htmlFor="admin-password">
                <LockKeyhole size={11} className="mb-0.5 mr-1 inline" /> Password
              </label>
              <input
                id="admin-password"
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full !py-3.5">
              {loading ? 'Signing in…' : 'Sign in'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="mt-6 text-xs text-ink-500">
            Admin access is granted by adding your Supabase auth user.id to the admin_users table.
          </p>
        </div>
      </div>
    </div>
  );
}
