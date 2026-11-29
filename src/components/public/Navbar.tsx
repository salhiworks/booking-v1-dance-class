import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import type { BusinessSettings } from '../../lib/types';
import Logo from './Logo';

type Props = {
  settings: BusinessSettings;
  onBook: () => void;
  onNavigate: (id: string) => void;
};

const links = [
  { id: 'classes', label: 'Classes' },
  { id: 'studio', label: 'Studio' },
  { id: 'booking', label: 'Booking' },
];

export default function Navbar({ settings, onBook, onNavigate }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? 'pt-2' : 'pt-4'
      }`}
    >
      <div className="container-page">
        <div
          className={`flex items-center justify-between rounded-full border px-4 py-2.5 transition-all duration-500 sm:px-5 ${
            scrolled
              ? 'border-ink-900/10 bg-white/80 shadow-soft backdrop-blur-xl'
              : 'border-white/30 bg-white/30 backdrop-blur-md'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigate('top')}
            aria-label={settings.business_name}
            className="flex items-center gap-2.5 text-left"
          >
            <Logo />
            <div className="hidden sm:block">
              <div className="font-display text-[15px] leading-none text-ink-900">
                {settings.business_name}
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.32em] text-ink-500">
                Dance Studio
              </div>
            </div>
          </button>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => onNavigate(l.id)}
                className="rounded-full px-4 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-900/5 hover:text-ink-900"
              >
                {l.label}
              </button>
            ))}
            <Link
              to="/admin"
              className="rounded-full px-4 py-2 text-sm font-medium text-ink-500 transition-colors hover:text-ink-900"
            >
              Admin
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={onBook} className="btn-primary !py-2.5 !px-5">
              Reserve a Class
            </button>
            <button
              type="button"
              className="rounded-full border border-ink-900/10 bg-white/70 p-2 text-ink-800 backdrop-blur md:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="mt-2 rounded-3xl border border-ink-900/10 bg-white/95 p-4 shadow-lift backdrop-blur md:hidden">
            <div className="flex flex-col">
              {links.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    setOpen(false);
                    onNavigate(l.id);
                  }}
                  className="rounded-2xl px-4 py-3 text-left text-base font-medium text-ink-800 hover:bg-ink-50"
                >
                  {l.label}
                </button>
              ))}
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-left text-base font-medium text-ink-500 hover:bg-ink-50"
              >
                Admin Login
              </Link>
            </div>
          </div>
        )}
      </div>
      <div id="top" />
    </header>
  );
}
