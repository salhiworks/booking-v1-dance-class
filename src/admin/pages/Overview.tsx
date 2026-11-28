import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { format, isAfter, isBefore, startOfDay } from 'date-fns';
import {
  ArrowUpRight,
  CalendarCheck2,
  CheckCircle2,
  Clock4,
  Music2,
  Sparkles,
  Timer,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Appointment, Service } from '../../lib/types';
import { combineDateAndTime } from '../../lib/availability';
import { PageHeader, Card, Empty } from '../ui';
import { useStudioSettings } from '../../hooks/useStudioSettings';
import { businessNow, resolveTimeZone } from '../../lib/businessTime';

export default function Overview() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const { row: settingsRow } = useStudioSettings();
  const timeZone = resolveTimeZone(settingsRow);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [apptRes, svcRes] = await Promise.all([
        supabase.from('appointments').select('*').order('appointment_date', { ascending: true }),
        supabase.from('services').select('*'),
      ]);
      if (cancelled) return;
      if (apptRes.data) setAppointments(apptRes.data as Appointment[]);
      if (svcRes.data) setServices(svcRes.data as Service[]);
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // The business's clock (device clock only if the stored time zone is invalid).
  const now = timeZone ? businessNow(timeZone) : new Date();
  const today = startOfDay(now);

  const stats = useMemo(() => {
    const upcoming = appointments.filter((a) => {
      const start = combineDateAndTime(a.appointment_date, a.start_time);
      return start && a.status !== 'cancelled' && isAfter(start, now);
    });
    const pending = appointments.filter((a) => a.status === 'pending');
    const completed = appointments.filter((a) => a.status === 'completed');
    const activeServices = services.filter((s) => s.is_active);
    return { upcoming, pending, completed, activeServices };
  }, [appointments, services, now]);

  const todaysAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.appointment_date === format(today, 'yyyy-MM-dd') && a.status !== 'cancelled')
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
  }, [appointments, today]);

  const nextUp = useMemo(() => {
    return stats.upcoming
      .slice()
      .sort((a, b) => {
        const sa = combineDateAndTime(a.appointment_date, a.start_time)?.getTime() ?? 0;
        const sb = combineDateAndTime(b.appointment_date, b.start_time)?.getTime() ?? 0;
        return sa - sb;
      })
      .slice(0, 5);
  }, [stats.upcoming]);

  function serviceName(id: string) {
    return services.find((s) => s.id === id)?.name ?? 'Class';
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Studio overview"
        title="The floor today"
        description="A live look at reservations, classes, and what's coming up next on the studio calendar."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          icon={<CalendarCheck2 size={16} />}
          tone="plum"
          label="Upcoming"
          value={stats.upcoming.length}
          hint="Future, not cancelled"
        />
        <Metric
          icon={<Timer size={16} />}
          tone="rose"
          label="Pending"
          value={stats.pending.length}
          hint="Awaiting confirmation"
        />
        <Metric
          icon={<CheckCircle2 size={16} />}
          tone="emerald"
          label="Completed"
          value={stats.completed.length}
          hint="All time"
        />
        <Metric
          icon={<Music2 size={16} />}
          tone="gold"
          label="Active classes"
          value={stats.activeServices.length}
          hint="Visible to students"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">Up next</div>
              <div className="font-display text-xl text-ink-900">Reservations queue</div>
            </div>
            <Link
              to="/admin/appointments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-700 hover:text-ink-900"
            >
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-2xl bg-ink-100" />
              ))}
            </div>
          ) : nextUp.length === 0 ? (
            <Empty
              icon={<CalendarCheck2 size={18} />}
              title="No upcoming reservations"
              description="When students reserve a class, they'll appear right here."
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {nextUp.map((a) => {
                const start = combineDateAndTime(a.appointment_date, a.start_time);
                return (
                  <li key={a.id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="grid w-14 flex-shrink-0 place-items-center rounded-2xl bg-cream-100 py-2 text-center">
                        <div className="text-[10px] uppercase tracking-[0.22em] text-ink-500">
                          {start ? format(start, 'MMM') : ''}
                        </div>
                        <div className="font-display text-xl leading-none text-ink-900">
                          {start ? format(start, 'd') : ''}
                        </div>
                      </div>
                      <div>
                        <div className="font-medium text-ink-900">{a.full_name}</div>
                        <div className="text-xs text-ink-500">
                          {serviceName(a.service_id)} ·{' '}
                          {start ? format(start, 'h:mm a') : ''}
                        </div>
                      </div>
                    </div>
                    <StatusPill status={a.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">Today</div>
              <div className="font-display text-xl text-ink-900">{format(today, 'EEEE')}</div>
            </div>
            <Clock4 size={16} className="text-ink-400" />
          </div>
          {todaysAppointments.length === 0 ? (
            <div className="p-6">
              <div className="rounded-2xl bg-cream-100 p-5 text-sm text-ink-600">
                The studio has no reservations today. Time to choreograph something new.
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-ink-100">
              {todaysAppointments.map((a) => {
                const start = combineDateAndTime(a.appointment_date, a.start_time);
                return (
                  <li key={a.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
                    <div>
                      <div className="text-xs uppercase tracking-[0.18em] text-ink-500">
                        {start ? format(start, 'h:mm a') : a.start_time}
                      </div>
                      <div className="text-sm font-medium text-ink-900">{a.full_name}</div>
                      <div className="text-xs text-ink-500">{serviceName(a.service_id)}</div>
                    </div>
                    <StatusPill status={a.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 items-center gap-4 p-6 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-plum-700">
              <Sparkles size={12} /> Studio tip
            </div>
            <h3 className="mt-2 font-display text-2xl text-ink-900">
              Keep your business hours fresh.
            </h3>
            <p className="mt-2 max-w-xl text-sm text-ink-600">
              Availability is generated automatically from your business hours, blocked dates,
              and booking notice. Updating these instantly reshapes what your students can book.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            <Link to="/admin/hours" className="btn-ghost">Edit hours</Link>
            <Link to="/admin/services" className="btn-primary">Manage classes</Link>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  hint: string;
  tone: 'plum' | 'rose' | 'emerald' | 'gold';
}) {
  const toneClass = {
    plum: 'bg-plum-100 text-plum-700',
    rose: 'bg-rose-100 text-rose-500',
    emerald: 'bg-emerald-100 text-emerald-700',
    gold: 'bg-gold-100 text-gold-500',
  }[tone];
  return (
    <Card className="p-5">
      <div className={`inline-grid h-9 w-9 place-items-center rounded-xl ${toneClass}`}>
        {icon}
      </div>
      <div className="mt-5 text-[10px] uppercase tracking-[0.32em] text-ink-500">{label}</div>
      <div className="mt-1 font-display text-4xl leading-none text-ink-900">{value}</div>
      <div className="mt-2 text-xs text-ink-500">{hint}</div>
    </Card>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-rose-100 text-rose-600',
    completed: 'bg-plum-100 text-plum-700',
  };
  return (
    <span className={`badge capitalize ${map[status] ?? 'bg-ink-100 text-ink-700'}`}>
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
