import { ReactNode, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  CalendarCheck2,
  CalendarX,
  Clock4,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Music2,
  Settings,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { resolveTimeZone } from '../lib/businessTime';
import { useStudioSettings } from '../hooks/useStudioSettings';
import Logo from '../components/public/Logo';

type Props = {
  session: Session | null;
  children: ReactNode;
};

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarCheck2 },
  { to: '/admin/services', label: 'Classes', icon: Music2 },
  { to: '/admin/hours', label: 'Business Hours', icon: Clock4 },
  { to: '/admin/blocked', label: 'Blocked Dates', icon: CalendarX },
  { to: '/admin/settings', label: 'Studio Settings', icon: Settings },
];

export default function AdminLayout({ session, children }: Props) {
  const [open, setOpen] = useState(false);
  // "Today" on the business's clock (device clock only while settings load or if the zone is invalid).
  const { row: settingsRow, loading: settingsLoading, failed: settingsFailed } = useStudioSettings();
  const timeZone = settingsLoading || settingsFailed ? null : resolveTimeZone(settingsRow);

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <div className="min-h-screen bg-cream-50">
      <div className="lg:flex">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-72 transform border-r border-ink-100 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-6 py-5">
              <Link to="/" className="flex items-center gap-3">
                <Logo />
                <div>
                  <div className="font-display text-base leading-none text-ink-900">
                    Lumière
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">
                    Studio admin
                  </div>
                </div>
              </Link>
              <button
                className="rounded-full border border-ink-100 p-2 text-ink-700 lg:hidden"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>

            <nav className="flex-1 space-y-1 px-3">
              {navItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-ink-900 text-cream-50 shadow-soft'
                        : 'text-ink-700 hover:bg-ink-50'
                    }`
                  }
                >
                  <Icon size={16} />
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="border-t border-ink-100 p-4">
              <Link
                to="/"
                className="flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs text-ink-600 hover:bg-ink-50"
              >
                <ExternalLink size={14} /> View public site
              </Link>
              <div className="mt-3 rounded-2xl bg-cream-100 p-3">
                <div className="text-[10px] uppercase tracking-[0.28em] text-ink-500">
                  Signed in as
                </div>
                <div className="mt-1 truncate text-sm font-medium text-ink-900">
                  {session?.user?.email}
                </div>
                <button
                  onClick={signOut}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  <LogOut size={12} /> Sign out
                </button>
              </div>
            </div>
          </div>
        </aside>

        {open && (
          <div
            className="fixed inset-0 z-30 bg-ink-900/40 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        {/* Main */}
        <div className="flex-1 lg:pl-0">
          <header className="sticky top-0 z-20 border-b border-ink-100 bg-cream-50/85 px-5 py-4 backdrop-blur-md lg:px-10">
            <div className="flex items-center justify-between">
              <button
                className="rounded-full border border-ink-200 bg-white p-2 text-ink-800 lg:hidden"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={16} />
              </button>
              <div className="hidden lg:block">
                <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">
                  Studio admin
                </div>
                <div className="font-display text-xl text-ink-900">Welcome back</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700 sm:inline-flex">
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live
                </span>
                <div className="hidden text-right sm:block">
                  <div className="text-xs text-ink-500">Today</div>
                  <div className="text-sm font-medium text-ink-900">
                    {new Date().toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      timeZone: timeZone ?? undefined,
                    })}
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="px-5 pb-16 pt-6 sm:px-8 lg:px-10">{children}</main>
        </div>
      </div>
    </div>
  );
}
