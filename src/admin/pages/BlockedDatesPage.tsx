import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { CalendarX, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { BlockedDate } from '../../lib/types';
import { PageHeader, Card, Empty } from '../ui';

export default function BlockedDatesPage() {
  const [items, setItems] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void refresh();
  }, []);

  async function refresh() {
    setLoading(true);
    const { data } = await supabase
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true });
    if (data) setItems(data as BlockedDate[]);
    setLoading(false);
  }

  async function addBlocked(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!date) {
      setError('Please choose a date.');
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from('blocked_dates')
      .insert({ blocked_date: date, reason: reason.trim() || null });
    if (error) {
      setError(error.message);
    } else {
      setDate('');
      setReason('');
      await refresh();
    }
    setSaving(false);
  }

  async function removeBlocked(id: string) {
    await supabase.from('blocked_dates').delete().eq('id', id);
    setItems((prev) => prev.filter((b) => b.id !== id));
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Calendar"
        title="Blocked dates"
        description="Close the studio for holidays, retreats, or maintenance days. Blocked dates are excluded from booking."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <form onSubmit={addBlocked} className="p-6">
            <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">
              Add a blocked date
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="label-field" htmlFor="blocked-date">Date</label>
                <input
                  id="blocked-date"
                  required
                  type="date"
                  className="input-field"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div>
                <label className="label-field" htmlFor="blocked-reason">Reason (optional)</label>
                <input
                  id="blocked-reason"
                  type="text"
                  className="input-field"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Studio retreat · Holiday · Maintenance"
                />
              </div>
              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}
              <button type="submit" disabled={saving} className="btn-primary w-full">
                <Plus size={14} /> {saving ? 'Adding…' : 'Block date'}
              </button>
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-3">
          <div className="border-b border-ink-100 px-6 py-4">
            <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">
              Currently blocked
            </div>
            <div className="font-display text-xl text-ink-900">
              {items.length} {items.length === 1 ? 'date' : 'dates'}
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-2xl bg-ink-100" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <Empty
              icon={<CalendarX size={18} />}
              title="No blocked dates"
              description="When you need to close the studio, add the date here. It will be excluded from the public booking calendar."
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {items.map((b) => {
                const parsed = new Date(b.blocked_date + 'T00:00:00');
                return (
                  <li key={b.id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="grid w-14 flex-shrink-0 place-items-center rounded-2xl bg-cream-100 py-2 text-center">
                        <div className="text-[10px] uppercase tracking-[0.22em] text-ink-500">
                          {format(parsed, 'MMM')}
                        </div>
                        <div className="font-display text-xl leading-none text-ink-900">
                          {format(parsed, 'd')}
                        </div>
                      </div>
                      <div>
                        <div className="font-medium text-ink-900">
                          {format(parsed, 'EEEE, MMMM d, yyyy')}
                        </div>
                        {b.reason && <div className="text-xs text-ink-500">{b.reason}</div>}
                      </div>
                    </div>
                    <button
                      onClick={() => removeBlocked(b.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
