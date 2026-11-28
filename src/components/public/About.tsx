import { Award, HeartHandshake, Users } from 'lucide-react';
import type { BusinessSettings } from '../../lib/types';
import { studioImages } from '../../lib/imagery';

type Props = {
  settings: BusinessSettings;
};

const principles = [
  {
    icon: HeartHandshake,
    title: 'Movement, not performance',
    body: 'Classes are designed to be expressive, not intimidating. We meet you where your body is today.',
  },
  {
    icon: Award,
    title: 'Resident instructors',
    body: 'Each session is led by a working choreographer with a decade or more of studio experience.',
  },
  {
    icon: Users,
    title: 'Real community',
    body: 'Small cohorts, open studios on Sundays, and a welcoming room from the second you walk in.',
  },
];

export default function About({ settings }: Props) {
  return (
    <section id="studio" className="relative py-24 sm:py-32">
      <div className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-cream-100/80 to-transparent" />
      <div className="container-page">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="relative">
              <div className="absolute -inset-4 -z-10 rounded-[40px] bg-gradient-to-tr from-plum-100 via-rose-100 to-gold-100 blur-2xl" />
              <div className="relative grid grid-cols-12 grid-rows-6 gap-4">
                <div className="relative col-span-8 row-span-6 overflow-hidden rounded-[28px] border border-white/60 shadow-lift">
                  <img
                    src={studioImages.about}
                    alt={studioImages.aboutAlt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="relative col-span-4 row-span-3 overflow-hidden rounded-[24px] border border-white/60 shadow-lift">
                  <img
                    src={studioImages.aboutDetail}
                    alt={studioImages.aboutDetailAlt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="relative col-span-4 row-span-3 overflow-hidden rounded-[24px] bg-gradient-to-br from-plum-700 via-plum-800 to-ink-900 p-5 text-cream-50 shadow-lift">
                  <div className="text-[10px] uppercase tracking-[0.32em] text-cream-50/70">
                    Studio hours
                  </div>
                  <div className="mt-2 font-display text-2xl leading-tight">
                    Mon–Sat, 9–9
                  </div>
                  <div className="mt-1 text-xs text-cream-50/70">Open studios on Sundays</div>
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-cream-50/80">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-300" /> Live now
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="eyebrow">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-400" />
              About the studio
            </span>
            <h2 className="display-heading mt-4 text-4xl leading-tight text-balance sm:text-5xl">
              A studio that feels like a stage,
              <br />
              and a stage that feels like home.
            </h2>
            <p className="mt-6 text-lg text-ink-600">
              {settings.business_name} is a 4,800 sq. ft. studio set in the heart of the city —
              sprung wood floors, a mirrored wall, and tall windows letting in golden hour
              every evening. We teach beginners, return-to-movement adults, and dancers
              preparing for their next milestone.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {principles.map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-ink-100 bg-white p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-plum-100 text-plum-700">
                    <Icon size={16} />
                  </span>
                  <h3 className="mt-4 font-display text-lg leading-snug text-ink-900">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{body}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-ink-600">
              <div>
                <div className="font-display text-3xl text-ink-900">12</div>
                <div className="text-xs uppercase tracking-[0.2em] text-ink-500">
                  Disciplines
                </div>
              </div>
              <div className="h-10 w-px bg-ink-200" />
              <div>
                <div className="font-display text-3xl text-ink-900">1,400+</div>
                <div className="text-xs uppercase tracking-[0.2em] text-ink-500">
                  Students taught
                </div>
              </div>
              <div className="h-10 w-px bg-ink-200" />
              <div>
                <div className="font-display text-3xl text-ink-900">11 yrs</div>
                <div className="text-xs uppercase tracking-[0.2em] text-ink-500">
                  In residence
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
