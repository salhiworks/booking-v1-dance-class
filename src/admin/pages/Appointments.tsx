import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import { CalendarCheck2, Filter, Mail, Music2, Phone, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Appointment, AppointmentStatus, Service } from '../../lib/types';
import { combineDateAndTime } from '../../lib/availability';
import { PageHeader, Card, Empty } from '../ui';
import { StatusPill } from './Overview';

const STATUSES: AppointmentStatus[] = ['pending', 'confirmed', 'cancelled', 'completed'];

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<Appointment | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  useEffect(() => {
    void refresh();
  }, []);

  async function refresh() {
    setLoading(true);
    const [apptRes, svcRes] = await Promise.all([
      supabase.from('appointments').select('*').order('appointment_date', { ascending: false }).order('start_time', { ascending: false }),
      supabase.from('services').select('*'),
    ]);
    if (apptRes.data) setAppointments(apptRes.data as Appointment[]);
    if (svcRes.data) setServices(svcRes.data as Service[]);
    setLoading(false);
  }

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.full_name.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [appointments, filter, search]);

  async function updateStatus(id: string, status: AppointmentStatus) {
    setUpdating(true);
    setUpdateError(null);
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);
    if (!error) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a)),
      );
      setActive((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
    } else {
      // The previous status stays in place.
      setUpdateError(
        error.code === '23P01'
          ? 'This time overlaps another booking.'
          : error.message || 'Could not update this reservation. Please try again.',
      );
    }
    setUpdating(false);
  }

  function serviceName(id: string) {
    return services.find((s) => s.id === id)?.name ?? 'Class';
  }

  const counts = useMemo(() => {
    const out: Record<string, number> = { all: appointments.length };
    for (const s of STATUSES) out[s] = appointments.filter((a) => a.status === s).length;
    return out;
  }, [appointments]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Reservations"
        title="Appointments"
        description="Every class booked by a student, organized by status and easy to update."
      />

      <Card className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-ink-600">
            <Filter size={12} /> Filter
          </div>
          {(['all', ...STATUSES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === s
                  ? 'bg-ink-900 text-cream-50'
                  : 'bg-cream-100 text-ink-700 hover:bg-ink-100'
              }`}
            >
              {s} <span className="opacity-60">· {counts[s] ?? 0}</span>
            </button>
          ))}
          <div className="ml-auto">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name, email, or phone"
              className="w-72 rounded-full border border-ink-200 bg-white px-4 py-2 text-sm focus:border-plum-500 focus:outline-none focus:ring-4 focus:ring-plum-200/40"
            />
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="space-y-1 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-2xl bg-ink-100" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Empty
            icon={<CalendarCheck2 size={18} />}
            title="No reservations yet"
            description="When a student reserves a class on the public site, you'll see it here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-100 bg-cream-50/50 text-left text-[10px] uppercase tracking-[0.18em] text-ink-500">
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Class</th>
                  <th className="px-5 py-3 font-medium">When</th>
                  <th className="px-5 py-3 font-medium">Contact</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => {
                  const start = combineDateAndTime(a.appointment_date, a.start_time);
                  return (
                    <tr
                      key={a.id}
                      className="border-b border-ink-100 transition-colors hover:bg-cream-50/50"
                    >
                      <td className="px-5 py-4 align-middle">
                        <div className="font-medium text-ink-900">{a.full_name}</div>
                        {a.notes && (
                          <div className="mt-1 line-clamp-1 max-w-xs text-xs text-ink-500">
                            {a.notes}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 align-middle">
                        <div className="inline-flex items-center gap-1.5 text-ink-800">
                          <Music2 size={12} className="text-plum-500" />
                          {serviceName(a.service_id)}
                        </div>
                      </td>
                      <td className="px-5 py-4 align-middle">
                        <div className="text-ink-900">
                          {start ? format(start, 'EEE, MMM d') : a.appointment_date}
                        </div>
                        <div className="text-xs text-ink-500">
                          {start ? format(start, 'h:mm a') : a.start_time}
                        </div>
                      </td>
                      <td className="px-5 py-4 align-middle">
                        <div className="text-xs text-ink-700">{a.email}</div>
                        <div className="text-xs text-ink-500">{a.phone}</div>
                      </td>
                      <td className="px-5 py-4 align-middle">
                        <StatusPill status={a.status} />
                      </td>
                      <td className="px-5 py-4 align-middle">
                        <button
                          onClick={() => setActive(a)}
                          className="text-xs font-semibold text-ink-700 hover:text-plum-700"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {active && (
        <Drawer
          onClose={() => {
            setActive(null);
            setUpdateError(null);
          }}
        >
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">
                  Reservation
                </div>
                <h2 className="font-display text-2xl text-ink-900">{active.full_name}</h2>
                <div className="mt-1 text-sm text-ink-500">{serviceName(active.service_id)}</div>
              </div>
              <button
                onClick={() => setActive(null)}
                aria-label="Close"
                className="rounded-full border border-ink-200 p-2 text-ink-700 hover:bg-ink-50"
              >
                <X size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Info label="Date" value={active.appointment_date} />
              <Info
                label="Time"
                value={`${active.start_time.slice(0, 5)} – ${active.end_time.slice(0, 5)}`}
              />
              <Info icon={<Mail size={12} />} label="Email" value={active.email} />
              <Info icon={<Phone size={12} />} label="Phone" value={active.phone} />
            </div>

            {active.notes && (
              <div>
                <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">Notes</div>
                <div className="mt-1 rounded-2xl bg-cream-100 p-4 text-sm text-ink-700">
                  {active.notes}
                </div>
              </div>
            )}

            <div>
              <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">
                Update status
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {STATUSES.map((s) => {
                  const active2 = active.status === s;
                  return (
                    <button
                      key={s}
                      disabled={updating}
                      onClick={() => updateStatus(active.id, s)}
                      className={`rounded-2xl border px-3 py-2.5 text-sm font-medium capitalize transition-colors ${
                        active2
                          ? 'border-ink-900 bg-ink-900 text-cream-50'
                          : 'border-ink-200 bg-white text-ink-800 hover:border-ink-400'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              {updateError && (
                <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {updateError}
                </div>
              )}
            </div>
          </div>
        </Drawer>
      )}
    </div>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-cream-100 p-4">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.28em] text-ink-500">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-sm text-ink-900">{value}</div>
    </div>
  );
}

export function Drawer({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="relative ml-auto h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-lift animate-scale-in sm:p-8">
        {children}
      </div>
    </div>
  );
}
