import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { BusinessSettings } from '../../lib/types';
import { PageHeader, Card } from '../ui';
import { DEFAULT_TIME_ZONE, timeZoneOptions } from '../../lib/businessTime';

const TZ_REMINDER_KEY = 'bookingV1:tzReminderDismissed';

type Draft = Partial<BusinessSettings> & {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  slot_interval_minutes: number;
  booking_notice_hours: number;
  time_zone: string;
};

const empty: Draft = {
  business_name: '',
  business_email: '',
  business_phone: '',
  business_address: '',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: DEFAULT_TIME_ZONE,
};

export default function SettingsPage() {
  const [draft, setDraft] = useState<Draft>(empty);
  const [existingId, setExistingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);
  // The saved time zone (not the unsaved select value) drives the reminder; no row = the default.
  const [savedZone, setSavedZone] = useState<string | null>(null);
  const [tzReminderDismissed, setTzReminderDismissed] = useState(() => {
    try {
      return localStorage.getItem(TZ_REMINDER_KEY) === '1';
    } catch {
      return false;
    }
  });

  function dismissTzReminder() {
    setTzReminderDismissed(true);
    try {
      localStorage.setItem(TZ_REMINDER_KEY, '1');
    } catch {
      // Storage unavailable: hide it for this visit only.
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data } = await supabase
        .from('business_settings')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();
      if (cancelled) return;
      if (data) {
        const s = data as BusinessSettings;
        setExistingId(s.id);
        setDraft({
          business_name: s.business_name ?? '',
          business_email: s.business_email ?? '',
          business_phone: s.business_phone ?? '',
          business_address: s.business_address ?? '',
          slot_interval_minutes: s.slot_interval_minutes ?? 30,
          booking_notice_hours: s.booking_notice_hours ?? 2,
          time_zone: s.time_zone ?? DEFAULT_TIME_ZONE,
        });
      }
      setSavedZone(data ? (data as BusinessSettings).time_zone ?? null : DEFAULT_TIME_ZONE);
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const payload = {
      business_name: draft.business_name.trim(),
      business_email: draft.business_email.trim(),
      business_phone: draft.business_phone.trim(),
      business_address: draft.business_address.trim(),
      slot_interval_minutes: Math.max(5, Math.floor(draft.slot_interval_minutes || 30)),
      booking_notice_hours: Math.max(0, Math.floor(draft.booking_notice_hours || 0)),
      time_zone: draft.time_zone,
    };
    try {
      if (existingId) {
        const { error } = await supabase
          .from('business_settings')
          .update(payload)
          .eq('id', existingId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('business_settings')
          .insert(payload)
          .select('id')
          .single();
        if (error) throw error;
        if (data) setExistingId(data.id as string);
      }
      setSavedZone(payload.time_zone);
      setFeedback({ text: 'Studio settings saved.', error: false });
    } catch (err: any) {
      setFeedback({ text: err?.message ?? 'Save failed.', error: true });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 2500);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Settings"
        title="Studio settings"
        description="Your studio's identity, contact information, and the rhythm of your booking calendar."
        actions={
          <button type="submit" form="settings-form" disabled={saving} className="btn-primary">
            <Save size={14} /> {saving ? 'Saving…' : 'Save changes'}
          </button>
        }
      />

      {feedback && (
        <div
          role={feedback.error ? 'alert' : 'status'}
          className={
            feedback.error
              ? 'rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700'
              : 'rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700'
          }
        >
          {feedback.text}
        </div>
      )}

      <form id="settings-form" onSubmit={save} className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">Identity</div>
          <h3 className="mt-2 font-display text-xl text-ink-900">Studio profile</h3>
          <p className="mt-1 text-sm text-ink-500">
            Shown across the public website, footer, and reservation confirmations.
          </p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="label-field" htmlFor="settings-name">Studio name</label>
              <input
                id="settings-name"
                className="input-field"
                value={draft.business_name}
                onChange={(e) => setDraft({ ...draft, business_name: e.target.value })}
                placeholder="Lumière Dance Studio"
                disabled={loading}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-field" htmlFor="settings-email">Studio email</label>
                <input
                  id="settings-email"
                  type="email"
                  className="input-field"
                  value={draft.business_email}
                  onChange={(e) => setDraft({ ...draft, business_email: e.target.value })}
                  placeholder="hello@lumiere-dance.com"
                  disabled={loading}
                />
              </div>
              <div>
                <label className="label-field" htmlFor="settings-phone">Studio phone</label>
                <input
                  id="settings-phone"
                  className="input-field"
                  value={draft.business_phone}
                  onChange={(e) => setDraft({ ...draft, business_phone: e.target.value })}
                  placeholder="(415) 555-0124"
                  disabled={loading}
                />
              </div>
            </div>
            <div>
              <label className="label-field" htmlFor="settings-address">Studio address</label>
              <textarea
                id="settings-address"
                rows={2}
                className="input-field min-h-[80px]"
                value={draft.business_address}
                onChange={(e) => setDraft({ ...draft, business_address: e.target.value })}
                placeholder="210 Linden Street, Studio 4, San Francisco"
                disabled={loading}
              />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">Booking</div>
          <h3 className="mt-2 font-display text-xl text-ink-900">Booking rhythm</h3>
          <p className="mt-1 text-sm text-ink-500">
            These rules shape how time slots are generated on the public booking page.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field" htmlFor="settings-slot-interval">Slot interval (minutes)</label>
              <input
                id="settings-slot-interval"
                type="number"
                min={5}
                step={5}
                className="input-field"
                value={draft.slot_interval_minutes}
                onChange={(e) =>
                  setDraft({ ...draft, slot_interval_minutes: Number(e.target.value) || 0 })
                }
                disabled={loading}
              />
              <p className="mt-2 text-xs text-ink-500">
                How densely slots appear. 30 means a new slot every half hour.
              </p>
            </div>
            <div>
              <label className="label-field" htmlFor="settings-booking-notice">Booking notice (hours)</label>
              <input
                id="settings-booking-notice"
                type="number"
                min={0}
                step={1}
                className="input-field"
                value={draft.booking_notice_hours}
                onChange={(e) =>
                  setDraft({ ...draft, booking_notice_hours: Number(e.target.value) || 0 })
                }
                disabled={loading}
              />
              <p className="mt-2 text-xs text-ink-500">
                Minimum lead time required before a class can be reserved.
              </p>
            </div>
            <div>
              <label className="label-field" htmlFor="settings-time-zone">Time Zone</label>
              <select
                id="settings-time-zone"
                className="input-field"
                value={draft.time_zone}
                onChange={(e) => setDraft({ ...draft, time_zone: e.target.value })}
                disabled={loading}
              >
                {timeZoneOptions(draft.time_zone).map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-ink-500">
                Bookings, availability and booking notice use this time zone.
              </p>
              {savedZone === DEFAULT_TIME_ZONE && !tzReminderDismissed && (
                <p className="mt-2 text-xs text-ink-500">
                  Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}. Choose
                  yours so available times and booking notice are right.{' '}
                  <button
                    type="button"
                    onClick={dismissTzReminder}
                    className="font-semibold text-plum-700 hover:text-plum-800"
                  >
                    It's correct
                  </button>
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-cream-100 p-4 text-xs text-ink-600">
            Adjusting these values changes booking availability immediately for the public site.
          </div>
        </Card>
      </form>
    </div>
  );
}
