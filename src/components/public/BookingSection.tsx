import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  addDays,
  addMonths,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  Music2,
  Phone,
  User,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type {
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from '../../lib/types';
import {
  generateAvailableSlots,
  toDateString,
  toTimeString,
} from '../../lib/availability';
import { DEFAULT_TIME_ZONE, businessNow, businessToday, resolveTimeZone } from '../../lib/businessTime';
import { getServiceImage, studioImages } from '../../lib/imagery';
import { formatCurrency, formatDuration } from '../../lib/format';

type Props = {
  services: Service[];
  settings: BusinessSettings;
  /** The real business_settings row (null = none); its time_zone drives the booking clock. */
  settingsRow: BusinessSettings | null;
  /** The public catalog/settings could not be loaded; "missing" = no tables yet. */
  loadError?: false | 'missing' | 'error';
  onRetryLoad?: () => void;
  preselectedServiceId: string | null;
  onConsumed: () => void;
};

type Step = 1 | 2 | 3 | 4;

const stepLabels = ['Choose a class', 'Pick a time', 'Your details', 'Requested'];

export default function BookingSection({
  services,
  settings,
  settingsRow,
  loadError,
  onRetryLoad,
  preselectedServiceId,
  onConsumed,
}: Props) {
  // The business's time zone; null = booking shows a setup message instead of times.
  const timeZone = resolveTimeZone(settingsRow);
  const [step, setStep] = useState<Step>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() =>
    startOfMonth(businessToday(timeZone ?? DEFAULT_TIME_ZONE)),
  );
  // The calendar opens on the business's current month once its settings are known.
  useEffect(() => {
    setCalendarMonth(startOfMonth(businessToday(timeZone ?? DEFAULT_TIME_ZONE)));
  }, [timeZone]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<null | {
    serviceName: string;
    date: Date;
    start: Date;
    end: Date;
    fullName: string;
    email: string;
    phone: string;
    notes: string;
  }>(null);

  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [blocked, setBlocked] = useState<BlockedDate[]>([]);
  const [scheduleFailed, setScheduleFailed] = useState<false | 'missing' | 'error'>(false);
  const [scheduleReload, setScheduleReload] = useState(0);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? null,
    [services, selectedServiceId],
  );

  useEffect(() => {
    if (preselectedServiceId && services.some((s) => s.id === preselectedServiceId)) {
      setSelectedServiceId(preselectedServiceId);
      setStep(2);
      onConsumed();
    }
  }, [preselectedServiceId, services, onConsumed]);

  // Load schedule context
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setScheduleFailed(false);
      const [hoursRes, blockedRes] = await Promise.all([
        supabase.from('business_hours').select('*').order('weekday'),
        supabase.from('blocked_dates').select('*'),
      ]);
      if (cancelled) return;
      if (hoursRes.data) setHours(hoursRes.data as BusinessHour[]);
      if (blockedRes.data) setBlocked(blockedRes.data as BlockedDate[]);
      if (hoursRes.error || blockedRes.error) {
        const missingTable = [hoursRes, blockedRes].some(
          (r) => r.error?.code === 'PGRST205' || r.error?.code === '42P01',
        );
        setScheduleFailed(missingTable ? 'missing' : 'error');
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [scheduleReload]);

  // Group classes: several students may request the same class, so existing
  // requests never remove a class time. Visitors cannot read bookings at all.

  const availableSlots = useMemo(() => {
    if (!selectedService || !selectedDate || !timeZone) return [];
    return generateAvailableSlots({
      date: selectedDate,
      service: selectedService,
      hours,
      blockedDates: blocked,
      settings,
      now: businessNow(timeZone),
    });
  }, [selectedService, selectedDate, hours, blocked, settings, timeZone]);

  // Shown instead of the class times when the business time zone can't be used.
  const slotsNotice: ReactNode = !timeZone ? (
    <BookingNotice
      title={settingsRow?.time_zone === undefined ? DATABASE_UPDATE_TITLE : "Online booking isn't set up yet."}
      detail={
        settingsRow?.time_zone === undefined
          ? DATABASE_UPDATE_DETAIL
          : 'Site owner: choose your business time zone in the dashboard Settings.'
      }
    />
  ) : null;
  const showLoadError =
    loadError === 'missing' || scheduleFailed === 'missing' ? 'missing' : loadError || scheduleFailed;

  function reset() {
    setStep(1);
    setSelectedServiceId(null);
    setSelectedDate(null);
    setSelectedSlot(null);
    setForm({ full_name: '', email: '', phone: '', notes: '' });
    setConfirmation(null);
    setError(null);
  }

  function pickService(s: Service) {
    setSelectedServiceId(s.id);
    setSelectedDate(null);
    setSelectedSlot(null);
    setStep(2);
  }

  function selectDate(date: Date) {
    setSelectedDate(date);
    setSelectedSlot(null);
  }

  function selectSlot(slot: TimeSlot) {
    setSelectedSlot(slot);
    setError(null);
    setStep(3);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!selectedService || !selectedDate || !selectedSlot) {
      setError('Please complete the previous steps.');
      return;
    }
    if (!form.full_name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Please share your full name, email, and phone.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: selectedService.id,
        appointment_date: toDateString(selectedDate),
        start_time: toTimeString(selectedSlot.start),
        end_time: toTimeString(selectedSlot.end),
        status: 'pending' as const,
        notes: form.notes.trim() || null,
      };
      const { error: insertError } = await supabase.from('appointments').insert(payload);
      if (insertError) {
        if (insertError.code === '23P01') {
          setError(insertError.message || 'That time was just booked. Please choose another time.');
          setSelectedSlot(null);
          setStep(2);
          return;
        }
        setError(insertError.message || 'Something went wrong, please try again.');
        return;
      }

      setConfirmation({
        serviceName: selectedService.name,
        date: selectedDate,
        start: selectedSlot.start,
        end: selectedSlot.end,
        fullName: payload.full_name,
        email: payload.email,
        phone: payload.phone,
        notes: payload.notes ?? '',
      });
      setStep(4);
    } catch (err: any) {
      setError(err?.message ?? 'Something went wrong, please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="booking" className="relative py-24 sm:py-32">
      <div className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-plum-50/80 via-cream-50 to-transparent" />
      <div className="container-page">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <aside className="lg:sticky lg:top-28 lg:col-span-4">
            <div className="overflow-hidden rounded-[28px] border border-ink-100 bg-white shadow-soft">
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={studioImages.bookingAccent}
                  alt={studioImages.bookingAccentAlt}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/10" />
                <div className="absolute inset-x-5 bottom-5 text-cream-50">
                  <div className="text-[10px] uppercase tracking-[0.32em] text-cream-50/70">
                    Reserve a class
                  </div>
                  <div className="mt-1 font-display text-2xl leading-tight">
                    Move with intention.
                  </div>
                </div>
              </div>
              <div className="space-y-4 p-6">
                <div className="flex items-start gap-3 text-sm">
                  <MapPin size={16} className="mt-0.5 text-plum-600" />
                  <span className="text-ink-700">{settings.business_address}</span>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <Phone size={16} className="mt-0.5 text-plum-600" />
                  <span className="text-ink-700">{settings.business_phone}</span>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <Mail size={16} className="mt-0.5 text-plum-600" />
                  <span className="text-ink-700">{settings.business_email}</span>
                </div>
                <div className="rounded-2xl bg-cream-100 p-4 text-xs text-ink-600">
                  Reservations require a {settings.booking_notice_hours}-hour advance notice.
                  Cancellations made at least 12 hours before your class keep your full credit.
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8">
            <span className="eyebrow">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-plum-600" />
              Reserve a session
            </span>
            <h2 className="display-heading mt-4 text-4xl text-balance sm:text-5xl">
              Schedule your dance lesson in under a minute.
            </h2>
            <p className="mt-4 text-lg text-ink-600">
              Pick a class, choose a date, and we'll confirm with you shortly. No
              accounts required.
            </p>

            <Stepper step={step} />

            <div className="mt-8">
              {showLoadError === 'missing' && (
                <BookingNotice
                  title="Online booking isn't set up yet."
                  detail="Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor."
                />
              )}
              {showLoadError === 'error' && (
                <BookingNotice
                  title="We couldn't load the available times. Please try again."
                  onRetry={() => {
                    setScheduleReload((n) => n + 1);
                    onRetryLoad?.();
                  }}
                />
              )}
              {!showLoadError && step === 1 && (
                <ServicePicker services={services} onPick={pickService} />
              )}
              {!showLoadError && step === 2 && selectedService && (
                <DateTimePicker
                  service={selectedService}
                  hours={hours}
                  blocked={blocked}
                  month={calendarMonth}
                  setMonth={setCalendarMonth}
                  selectedDate={selectedDate}
                  onSelectDate={selectDate}
                  slots={availableSlots}
                  selectedSlot={selectedSlot}
                  onSelectSlot={selectSlot}
                  onBack={() => setStep(1)}
                  timeZone={timeZone ?? DEFAULT_TIME_ZONE}
                  notice={error}
                  slotsNotice={slotsNotice}
                />
              )}
              {!showLoadError && step === 3 && selectedService && selectedDate && selectedSlot && (
                <DetailsForm
                  service={selectedService}
                  date={selectedDate}
                  slot={selectedSlot}
                  form={form}
                  setForm={setForm}
                  onBack={() => setStep(2)}
                  onSubmit={submit}
                  submitting={submitting}
                  error={error}
                />
              )}
              {step === 4 && confirmation && (
                <SuccessScreen confirmation={confirmation} onReset={reset} />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stepper({ step }: { step: Step }) {
  return (
    <ol className="mt-10 grid grid-cols-4 gap-3">
      {stepLabels.map((label, idx) => {
        const n = (idx + 1) as Step;
        const active = step === n;
        const done = step > n;
        return (
          <li key={label} className="relative">
            <div
              className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors ${
                active
                  ? 'border-plum-300 bg-plum-50 text-plum-800'
                  : done
                  ? 'border-ink-200 bg-white text-ink-700'
                  : 'border-ink-100 bg-white/60 text-ink-500'
              }`}
            >
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold ${
                  active
                    ? 'bg-plum-700 text-cream-50'
                    : done
                    ? 'bg-ink-900 text-cream-50'
                    : 'bg-ink-100 text-ink-500'
                }`}
              >
                {done ? <CheckCircle2 size={12} /> : n}
              </span>
              <span className="hidden text-xs font-medium sm:block">{label}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function ServicePicker({
  services,
  onPick,
}: {
  services: Service[];
  onPick: (s: Service) => void;
}) {
  if (services.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-ink-200 bg-white p-10 text-center text-ink-600">
        No classes are open for booking yet — please check back soon.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {services.map((service) => {
        const visual = getServiceImage(service.name);
        return (
          <button
            key={service.id}
            type="button"
            onClick={() => onPick(service)}
            className="group flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-ink-100 bg-white p-3 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
          >
            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl">
              <img src={visual.image} alt={visual.alt} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-ink-500">
                <Clock size={11} /> {formatDuration(service.duration_minutes)} ·
                <Music2 size={11} /> {formatCurrency(service.price)}
              </div>
              <h3 className="mt-1 font-display text-lg leading-snug text-ink-900">
                {service.name}
              </h3>
              {service.description && (
                <p className="mt-1 line-clamp-2 text-xs text-ink-600">{service.description}</p>
              )}
            </div>
            <ArrowRight
              size={16}
              className="hidden text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-900 sm:block"
            />
          </button>
        );
      })}
    </div>
  );
}

/* An existing database created with an earlier version of the guide's SQL. */
const DATABASE_UPDATE_TITLE = 'Online booking needs a database update.';
const DATABASE_UPDATE_DETAIL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.';

/* Setup or loading problem, shown where the class times (or the booking flow) would be. */
function BookingNotice({
  title,
  detail,
  onRetry,
}: {
  title: string;
  detail?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-cream-100 p-5 text-sm text-ink-600">
      <div className="font-medium text-ink-900">{title}</div>
      {detail && <div className="mt-1 text-xs text-ink-500">{detail}</div>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary mt-4">
          Try again
        </button>
      )}
    </div>
  );
}

function DateTimePicker({
  service,
  hours,
  blocked,
  month,
  setMonth,
  selectedDate,
  onSelectDate,
  slots,
  selectedSlot,
  onSelectSlot,
  onBack,
  timeZone,
  notice,
  slotsNotice,
}: {
  service: Service;
  hours: BusinessHour[];
  blocked: BlockedDate[];
  month: Date;
  setMonth: (d: Date) => void;
  selectedDate: Date | null;
  onSelectDate: (d: Date) => void;
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSelectSlot: (s: TimeSlot) => void;
  onBack: () => void;
  timeZone: string;
  notice?: string | null;
  slotsNotice: ReactNode;
}) {
  const monthStart = startOfMonth(month);
  const gridStart = startOfWeek(monthStart);
  const today = businessToday(timeZone);

  const days: Date[] = [];
  for (let i = 0; i < 42; i++) days.push(addDays(gridStart, i));

  function isDateBookable(d: Date): boolean {
    if (isBefore(d, today)) return false;
    const weekday = d.getDay();
    const h = hours.find((x) => x.weekday === weekday);
    if (!h || !h.is_open) return false;
    if (blocked.some((b) => b.blocked_date === toDateString(d))) return false;
    return true;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-2xl border border-ink-100 bg-white p-4 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-plum-100 text-plum-700">
            <Music2 size={18} />
          </span>
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-ink-500">
              Selected class
            </div>
            <div className="font-display text-lg leading-tight text-ink-900">
              {service.name}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-ink-900"
        >
          <ArrowLeft size={12} /> Change
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-ink-800">
                <CalendarDays size={16} className="text-plum-600" />
                <span className="font-display text-xl">{format(month, 'MMMM yyyy')}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setMonth(addMonths(month, -1))}
                  aria-label="Previous month"
                  disabled={isSameMonth(month, today) || isBefore(month, today)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-ink-200 bg-white text-ink-700 transition-colors hover:bg-ink-50 disabled:opacity-30"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setMonth(addMonths(month, 1))}
                  aria-label="Next month"
                  className="grid h-9 w-9 place-items-center rounded-full border border-ink-200 bg-white text-ink-700 transition-colors hover:bg-ink-50"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-[0.22em] text-ink-500">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} className="py-2">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {days.map((d) => {
                const inMonth = isSameMonth(d, month);
                const bookable = isDateBookable(d);
                const isSelected = selectedDate && isSameDay(d, selectedDate);
                return (
                  <button
                    key={d.toISOString()}
                    type="button"
                    disabled={!bookable}
                    onClick={() => onSelectDate(d)}
                    className={`relative aspect-square rounded-xl text-sm font-medium transition-all ${
                      isSelected
                        ? 'bg-ink-900 text-cream-50 shadow-soft'
                        : bookable
                        ? 'bg-white text-ink-800 hover:bg-plum-50'
                        : 'text-ink-300'
                    } ${!inMonth ? 'opacity-40' : ''}`}
                  >
                    <span>{format(d, 'd')}</span>
                    {isSameDay(d, today) && (
                      <span
                        className={`absolute inset-x-0 bottom-1.5 flex justify-center`}
                      >
                        <span
                          className={`h-1 w-1 rounded-full ${
                            isSelected ? 'bg-cream-50' : 'bg-rose-400'
                          }`}
                        />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-soft">
            <div className="mb-4 flex items-center gap-2 text-ink-800">
              <Clock size={16} className="text-plum-600" />
              <span className="font-display text-xl">
                {selectedDate
                  ? format(selectedDate, "EEE, MMM d")
                  : 'Select a date'}
              </span>
            </div>
            {notice && (
              <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {notice}
              </div>
            )}
            {slotsNotice ? (
              slotsNotice
            ) : !selectedDate ? (
              <div className="rounded-2xl bg-cream-100 p-5 text-sm text-ink-600">
                Pick a date from the calendar to see available class times.
              </div>
            ) : slots.length === 0 ? (
              <div className="rounded-2xl bg-cream-100 p-5 text-sm text-ink-600">
                No class times are available on this day. Try another date.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                {slots.map((s) => {
                  const active =
                    selectedSlot && selectedSlot.start.getTime() === s.start.getTime();
                  return (
                    <button
                      key={s.start.toISOString()}
                      type="button"
                      onClick={() => onSelectSlot(s)}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-all ${
                        active
                          ? 'border-plum-600 bg-plum-700 text-cream-50 shadow-soft'
                          : 'border-ink-200 bg-white text-ink-800 hover:border-plum-300 hover:bg-plum-50'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailsForm({
  service,
  date,
  slot,
  form,
  setForm,
  onBack,
  onSubmit,
  submitting,
  error,
}: {
  service: Service;
  date: Date;
  slot: TimeSlot;
  form: { full_name: string; email: string; phone: string; notes: string };
  setForm: (next: { full_name: string; email: string; phone: string; notes: string }) => void;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="grid grid-cols-1 gap-6 rounded-3xl border border-ink-100 bg-white p-6 shadow-soft lg:grid-cols-5 lg:gap-8 lg:p-8"
    >
      <div className="lg:col-span-3 lg:order-1">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl text-ink-900">Your details</h3>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-ink-900"
          >
            <ArrowLeft size={12} /> Back
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-field" htmlFor="booking-name">
              <User size={11} className="mb-0.5 mr-1 inline" /> Full name
            </label>
            <input
              id="booking-name"
              required
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Maya Castellanos"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field" htmlFor="booking-email">
              <Mail size={11} className="mb-0.5 mr-1 inline" /> Email
            </label>
            <input
              id="booking-email"
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="maya@example.com"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field" htmlFor="booking-phone">
              <Phone size={11} className="mb-0.5 mr-1 inline" /> Phone
            </label>
            <input
              id="booking-phone"
              required
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="(415) 555 0123"
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field" htmlFor="booking-notes">Notes (optional)</label>
            <textarea
              id="booking-notes"
              rows={4}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything we should know — injuries, experience level, or a song you'd love to dance to."
              className="input-field min-h-[110px] resize-y"
            />
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onBack}
            className="btn-ghost"
          >
            Back
          </button>
          <button type="submit" disabled={submitting} className="btn-primary !px-7">
            {submitting ? 'Reserving…' : 'Confirm reservation'}
            {!submitting && <ArrowRight size={16} />}
          </button>
        </div>
      </div>

      <aside className="rounded-2xl bg-gradient-to-br from-plum-700 via-plum-800 to-ink-900 p-6 text-cream-50 lg:col-span-2 lg:order-2">
        <div className="text-[10px] uppercase tracking-[0.32em] text-cream-100/70">
          Reservation summary
        </div>
        <h4 className="mt-3 font-display text-2xl leading-tight">{service.name}</h4>
        <p className="mt-2 text-sm text-cream-100/85">
          {format(date, 'EEEE, MMMM d')} · {format(slot.start, 'h:mm a')} – {format(slot.end, 'h:mm a')}
        </p>

        <div className="mt-6 space-y-3 border-t border-cream-50/20 pt-5 text-sm text-cream-100/90">
          <div className="flex items-center justify-between">
            <span>Duration</span>
            <span className="text-cream-50">{formatDuration(service.duration_minutes)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Price</span>
            <span className="text-cream-50">{formatCurrency(service.price)}</span>
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-white/10 p-4 text-xs text-cream-100/85">
          You'll get a confirmation email from our team. Payment is settled at the
          studio before your first class.
        </div>
      </aside>
    </form>
  );
}

function SuccessScreen({
  confirmation,
  onReset,
}: {
  confirmation: NonNullable<{
    serviceName: string;
    date: Date;
    start: Date;
    end: Date;
    fullName: string;
    email: string;
    phone: string;
    notes: string;
  }>;
  onReset: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-lift">
      <div className="relative bg-gradient-to-br from-plum-700 via-plum-800 to-ink-900 p-10 text-cream-50">
        <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-rose-300/30 blur-3xl" />
        <div className="absolute -left-12 bottom-0 h-44 w-44 rounded-full bg-gold-300/30 blur-3xl" />
        <div role="status" className="relative">
          <div className="inline-flex items-center gap-2 rounded-full bg-cream-50/15 px-3 py-1 text-[11px] uppercase tracking-[0.32em]">
            <CheckCircle2 size={12} /> Reservation received
          </div>
          <h3 className="mt-4 font-display text-4xl leading-tight">
            See you on the floor, {confirmation.fullName.split(' ')[0]}.
          </h3>
          <p className="mt-3 max-w-xl text-cream-100/85 [overflow-wrap:anywhere]">
            Your spot is pending confirmation from our front desk. We'll send a final
            confirmation to {confirmation.email} within a few hours.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 p-8 sm:grid-cols-2">
        <div>
          <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">Class</div>
          <div className="mt-1 font-display text-xl text-ink-900">{confirmation.serviceName}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">When</div>
          <div className="mt-1 font-display text-xl text-ink-900">
            {format(confirmation.date, 'EEEE, MMMM d')}
          </div>
          <div className="text-sm text-ink-600">
            {format(confirmation.start, 'h:mm a')} – {format(confirmation.end, 'h:mm a')}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">Email</div>
          <div className="mt-1 text-ink-800 [overflow-wrap:anywhere]">{confirmation.email}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">Phone</div>
          <div className="mt-1 text-ink-800">{confirmation.phone}</div>
        </div>
        {confirmation.notes && (
          <div className="sm:col-span-2">
            <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">Notes</div>
            <div className="mt-1 rounded-2xl bg-cream-100 p-4 text-sm text-ink-700">
              {confirmation.notes}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col items-stretch justify-end gap-3 border-t border-ink-100 bg-cream-50 p-6 sm:flex-row sm:items-center">
        <button onClick={onReset} className="btn-ghost">
          Book another class
        </button>
        <a href="#studio" className="btn-primary">
          Explore the studio
        </a>
      </div>
    </div>
  );
}
