import { Instagram, Mail, MapPin, Music, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BusinessSettings } from '../../lib/types';
import Logo from './Logo';

type Props = { settings: BusinessSettings };

// Social profiles: fill in a real URL to show an icon (entries without one stay hidden).
const SOCIAL_LINKS = [
  { label: 'Instagram', href: '', icon: Instagram },
  { label: 'TikTok', href: '', icon: Music },
];

export default function Footer({ settings }: Props) {
  const socialLinks = SOCIAL_LINKS.filter((s) => s.href);
  return (
    <footer className="relative mt-24 overflow-hidden bg-gradient-to-br from-ink-900 via-plum-900 to-ink-900 text-cream-100">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />
      <div className="container-page relative py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <Logo tone="light" />
              <div>
                <div className="font-display text-xl text-cream-50">
                  {settings.business_name}
                </div>
                <div className="text-[10px] uppercase tracking-[0.32em] text-cream-100/70">
                  Dance studio
                </div>
              </div>
            </div>

            <p className="mt-6 max-w-md text-cream-100/80">
              A premium dance studio for every age, every body, every rhythm. Stop by
              for a class, a private lesson, or our open studio on Sundays.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`mailto:${settings.business_email}`}
                className="btn-outline-light !py-2.5 !px-4 text-xs"
              >
                <Mail size={14} /> {settings.business_email}
              </a>
              <a
                href={`tel:${(settings.business_phone ?? '').replace(/\s/g, '')}`}
                className="btn-outline-light !py-2.5 !px-4 text-xs"
              >
                <Phone size={14} /> {settings.business_phone}
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="text-[10px] uppercase tracking-[0.32em] text-cream-100/60">
              Visit the studio
            </div>
            <div className="mt-3 flex items-start gap-3 text-cream-50">
              <MapPin size={16} className="mt-1 text-rose-300" />
              <span>{settings.business_address}</span>
            </div>
            {socialLinks.length > 0 && (
              <div className="mt-6 flex items-center gap-3">
                {socialLinks.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="grid h-10 w-10 place-items-center rounded-full border border-cream-100/20 transition-colors hover:bg-white/10"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <div className="text-[10px] uppercase tracking-[0.32em] text-cream-100/60">
              Studio
            </div>
            <ul className="mt-3 space-y-2 text-cream-100/85">
              <li><a className="hover:text-cream-50" href="#classes">Classes</a></li>
              <li><a className="hover:text-cream-50" href="#studio">Our space</a></li>
              <li><a className="hover:text-cream-50" href="#booking">Booking</a></li>
              <li><Link className="hover:text-cream-50" to="/admin">Admin</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-cream-100/60 sm:flex-row">
          <div>© {new Date().getFullYear()} {settings.business_name}. Made with rhythm.</div>
          <div>San Francisco · Studio open by appointment</div>
        </div>
      </div>
    </footer>
  );
}
