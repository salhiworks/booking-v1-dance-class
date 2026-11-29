import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { BusinessHour } from '../../lib/types';
import { PageHeader, Card } from '../ui';

const weekdayLabels = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const defaultRow = (weekday: number): Partial<BusinessHour> => ({
  weekday,
  is_open: weekday >= 1 && weekday <= 6,
  start_time: '09:00:00',
  end_time: '21:00:00',
});

export default function BusinessHoursPage() {
  const [rows, setRows] = useState<(BusinessHour | (Partial<BusinessHour> & { _new?: true }))[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    void load();
  }, []);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from('business_hours').select('*').order('weekday');
    const existing = (data as BusinessHour[]) ?? [];
    const merged: (BusinessHour | (Partial<BusinessHour> & { _new?: true }))[] = [];
    for (let w = 0; w < 7; w++) {
      const row = existing.find((r) => r.weekday === w);
      if (row) merged.push(row);
      else merged.push({ ...defaultRow(w), _new: true });
    }
    setRows(merged);
    setLoading(false);
  }

  function update(index: number, patch: Partial<BusinessHour>) {
    setRows((prev) => {
      const next = prev.slice();
      next[index] = { ...next[index], ...patch };
      return next;
    });
  }

  async function saveAll() {
    setSaving(true);
    setFeedback(null);
    try {
      for (const row of rows) {
        const payload = {
          weekday: row.weekday!,
          is_open: !!row.is_open,
          start_time: normalizeTime(row.start_time ?? '09:00'),
          end_time: normalizeTime(row.end_time ?? '21:00'),
        };
        if ('id' in row && row.id) {
          await supabase.from('business_hours').update(payload).eq('id', row.id);
        } else {
          await supabase.from('business_hours').insert(payload);
        }
      }
      setFeedback('Saved');
      await load();
    } catch (err: any) {
      setFeedback(err?.message ?? 'Save failed.');
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 2500);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Schedule"
        title="Business hours"
        description="Set when the studio is open. Booking slots are generated from these hours."
        actions={
          <button onClick={saveAll} disabled={saving} className="btn-primary">
            <Save size={14} /> {saving ? 'Saving…' : 'Save changes'}
          </button>
        }
      />

      {feedback && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {feedback}
        </div>
      )}

      <Card className="divide-y divide-ink-100">
        {loading
          ? Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-5">
                <div className="h-6 w-24 animate-pulse rounded-full bg-ink-100" />
                <div className="h-6 flex-1 animate-pulse rounded-full bg-ink-100" />
              </div>
            ))
          : rows.map((row, idx) => (
              <div
                key={row.weekday}
                className="grid grid-cols-12 items-center gap-4 p-5"
              >
                <div className="col-span-12 sm:col-span-3">
                  <div className="font-display text-lg text-ink-900">
                    {weekdayLabels[row.weekday!]}
                  </div>
                  <div className="text-xs text-ink-500">
                    {row.is_open ? 'Open' : 'Closed'}
                  </div>
                </div>
                <div className="col-span-12 flex items-center gap-2 sm:col-span-3">
                  <Switch
                    on={!!row.is_open}
                    onChange={(on) => update(idx, { is_open: on })}
                    label={`Open on ${weekdayLabels[row.weekday!]}`}
                  />
                  <span className="text-sm text-ink-700">
                    {row.is_open ? 'Studio is open' : 'Studio is closed'}
                  </span>
                </div>
                <div className="col-span-6 sm:col-span-3">
                  <label className="label-field" htmlFor={`hours-${row.weekday}-opens`}>Opens</label>
                  <input
                    id={`hours-${row.weekday}-opens`}
                    type="time"
                    disabled={!row.is_open}
                    className="input-field disabled:bg-cream-100 disabled:text-ink-400"
                    value={timeForInput(row.start_time)}
                    onChange={(e) => update(idx, { start_time: `${e.target.value}:00` })}
                  />
                </div>
                <div className="col-span-6 sm:col-span-3">
                  <label className="label-field" htmlFor={`hours-${row.weekday}-closes`}>Closes</label>
                  <input
                    id={`hours-${row.weekday}-closes`}
                    type="time"
                    disabled={!row.is_open}
                    className="input-field disabled:bg-cream-100 disabled:text-ink-400"
                    value={timeForInput(row.end_time)}
                    onChange={(e) => update(idx, { end_time: `${e.target.value}:00` })}
                  />
                </div>
              </div>
            ))}
      </Card>
    </div>
  );
}

function Switch({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 rounded-full transition-colors ${
        on ? 'bg-ink-900' : 'bg-ink-200'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream-50 shadow transition-transform ${
          on ? 'left-5' : 'left-0.5'
        }`}
      />
    </button>
  );
}

function timeForInput(value: string | undefined): string {
  if (!value) return '09:00';
  return value.slice(0, 5);
}

function normalizeTime(value: string): string {
  if (!value) return '09:00:00';
  if (value.length === 5) return `${value}:00`;
  return value;
}
