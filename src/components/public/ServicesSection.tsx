import { ArrowUpRight, Clock, Music2 } from 'lucide-react';
import type { Service } from '../../lib/types';
import { getServiceImage } from '../../lib/imagery';
import { formatCurrency, formatDuration } from '../../lib/format';

type Props = {
  services: Service[];
  loading: boolean;
  onBook: (id: string) => void;
};

export default function ServicesSection({ services, loading, onBook }: Props) {
  return (
    <section id="classes" className="relative py-24 sm:py-32">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow">
              <Music2 size={12} className="text-rose-400" />
              Class catalogue
            </span>
            <h2 className="display-heading mt-4 text-4xl text-balance sm:text-5xl">
              Movement built for every body, every rhythm.
            </h2>
            <p className="mt-5 text-lg text-ink-600">
              From your very first plié to your wedding-day first dance, our resident
              instructors design sessions around how you actually move — not how a textbook
              says you should.
            </p>
          </div>
          <a
            href="#booking"
            className="group inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-5 py-2.5 text-sm font-medium text-ink-800 shadow-soft transition-all hover:border-ink-900/40"
          >
            View full schedule
            <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-3xl bg-ink-100"
                />
              ))
            : services.length === 0
            ? (
              <div className="col-span-full rounded-3xl border border-dashed border-ink-200 bg-white/60 p-12 text-center">
                <p className="text-ink-600">
                  Our class catalogue is being finalized for this season — please check back soon.
                </p>
              </div>
            )
            : services.map((service, idx) => {
                const visual = getServiceImage(service.name);
                return (
                  <article
                    key={service.id}
                    className="group relative overflow-hidden rounded-[28px] border border-ink-100 bg-white shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-lift"
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    <div className="relative aspect-[5/4] overflow-hidden">
                      <img
                        src={visual.image}
                        alt={visual.alt}
                        className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-900/40 via-transparent" />
                      <div className="absolute left-4 top-4 flex items-center gap-2">
                        <span className="badge bg-white/85 text-ink-800 backdrop-blur">
                          <Clock size={11} /> {formatDuration(service.duration_minutes)}
                        </span>
                      </div>
                      <div className="absolute bottom-4 right-4">
                        <div className="rounded-full bg-cream-50 px-3.5 py-1.5 text-sm font-semibold text-ink-900 shadow-soft">
                          {formatCurrency(service.price)}
                        </div>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="font-display text-2xl leading-tight text-ink-900">
                        {service.name}
                      </h3>
                      {service.description && (
                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-600">
                          {service.description}
                        </p>
                      )}
                      <div className="mt-6 flex items-center justify-between">
                        <button
                          onClick={() => onBook(service.id)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 transition-colors hover:text-plum-900"
                        >
                          Reserve this class
                          <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
        </div>
      </div>
    </section>
  );
}
