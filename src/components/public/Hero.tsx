import { ArrowRight, Sparkles, Star } from 'lucide-react';
import type { BusinessSettings } from '../../lib/types';
import { studioImages } from '../../lib/imagery';

type Props = {
  settings: BusinessSettings;
  onBook: () => void;
};

export default function Hero({ settings, onBook }: Props) {
  return (
    <section className="relative overflow-hidden pt-28 sm:pt-32">
      {/* Background visual */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-cream-50 via-cream-50 to-cream-100" />
        <div className="absolute -left-32 top-12 h-[28rem] w-[28rem] rounded-full bg-plum-200/40 blur-3xl" />
        <div className="absolute -right-24 top-40 h-[24rem] w-[24rem] rounded-full bg-rose-200/40 blur-3xl" />
        <div className="absolute inset-0 grain opacity-40" />
      </div>

      <div className="container-page">
        <div className="grid grid-cols-1 items-end gap-10 pb-12 sm:pb-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 animate-fade-in">
              <span className="eyebrow">
                <Sparkles size={12} className="text-plum-600" />
                Established 2014 · {new Date().getFullYear() - 2014} seasons of movement
              </span>
            </div>

            <h1 className="display-heading mt-6 text-[44px] leading-[1.02] text-balance sm:text-6xl lg:text-[88px] animate-fade-up">
              Move with{' '}
              <span className="relative inline-block">
                <span className="italic text-plum-700">rhythm.</span>
                <svg
                  viewBox="0 0 220 14"
                  className="absolute inset-x-0 -bottom-1 h-3 w-full text-rose-300"
                  fill="none"
                >
                  <path
                    d="M2 9C40 1 100 1 138 7s60 8 80 1"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <br />
              Dance with{' '}
              <span className="italic text-ink-900">intention.</span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-600 animate-fade-up" style={{ animationDelay: '120ms' }}>
              {settings.business_name} is a contemporary studio for movement, rhythm, and
              expression. Reserve a class with our resident instructors and discover what
              your body wants to say.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3 animate-fade-up" style={{ animationDelay: '220ms' }}>
              <button onClick={onBook} className="btn-primary group !px-7 !py-4 text-[15px]">
                Reserve your class
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </button>
              <a href="#classes" className="btn-ghost !px-6 !py-4 text-[15px]">
                Browse classes
              </a>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-4 text-sm text-ink-600 animate-fade-up" style={{ animationDelay: '320ms' }}>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[
                    'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=120&q=80',
                    'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=120&q=80',
                    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
                  ].map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt=""
                      className="h-8 w-8 rounded-full border-2 border-cream-50 object-cover"
                    />
                  ))}
                </div>
                <span className="text-ink-700">
                  <span className="font-semibold text-ink-900">1,400+</span> dancers trained
                </span>
              </div>
              <div className="hidden h-6 w-px bg-ink-200 sm:block" />
              <div className="flex items-center gap-1.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} className="fill-gold-300 text-gold-400" />
                ))}
                <span className="ml-1.5 text-ink-700">
                  <span className="font-semibold text-ink-900">4.9</span> on Google · 312 reviews
                </span>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative animate-scale-in">
              <div className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-br from-plum-200/60 via-rose-100/60 to-gold-100 blur-2xl" />
              <div className="relative overflow-hidden rounded-[32px] border border-white/60 shadow-lift">
                <img
                  src={studioImages.hero}
                  alt={studioImages.heroAlt}
                  className="aspect-[4/5] w-full object-cover"
                  loading="eager"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-900/40 via-transparent" />
                <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-3 rounded-2xl border border-white/40 bg-white/20 p-3 text-cream-50 backdrop-blur-xl">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.32em] text-cream-100/80">Next class</div>
                    <div className="mt-0.5 text-sm font-medium">Contemporary · Tonight, 7:30 PM</div>
                  </div>
                  <button
                    onClick={onBook}
                    className="rounded-full bg-cream-50 px-4 py-2 text-xs font-semibold text-ink-900 transition-transform hover:scale-105"
                  >
                    Join
                  </button>
                </div>
              </div>

              <div className="absolute -left-6 top-10 hidden rotate-[-6deg] rounded-2xl border border-ink-900/10 bg-white px-4 py-3 text-sm shadow-lift sm:block animate-float-slow">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-plum-100 text-plum-700">
                    <Sparkles size={14} />
                  </span>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.28em] text-ink-500">Trial offer</div>
                    <div className="font-medium text-ink-900">First class on us</div>
                  </div>
                </div>
              </div>

              <div className="absolute -right-4 bottom-20 hidden rotate-3 rounded-2xl border border-ink-900/10 bg-white px-4 py-3 shadow-lift sm:block animate-float-slow" style={{ animationDelay: '600ms' }}>
                <div className="text-[10px] uppercase tracking-[0.28em] text-ink-500">Resident instructors</div>
                <div className="font-display text-lg text-ink-900">12 disciplines</div>
              </div>
            </div>
          </div>
        </div>

        {/* Image marquee strip */}
        <div className="relative -mx-5 mb-6 overflow-hidden pt-4 sm:-mx-8">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-cream-50 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-cream-50 to-transparent" />
          <div className="flex w-[200%] animate-marquee gap-4">
            {[...studioImages.ribbon, ...studioImages.ribbon].map((src, i) => (
              <div
                key={i}
                className="h-44 w-72 flex-shrink-0 overflow-hidden rounded-2xl border border-ink-900/5 bg-white shadow-soft sm:h-52 sm:w-80"
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
