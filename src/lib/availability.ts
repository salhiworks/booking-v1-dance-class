import {
  addMinutes,
  format,
  isBefore,
  isSameDay,
  parse,
  startOfDay,
} from 'date-fns';
import type {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from './types';

/**
 * Combine a YYYY-MM-DD date with a HH:mm or HH:mm:ss time string into a real Date object.
 * Returns null if either input is missing or malformed so callers can guard against it.
 */
export function combineDateAndTime(dateStr: string, timeStr: string): Date | null {
  if (!dateStr || !timeStr) return null;
  const time = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
  const iso = `${dateStr}T${time}`;
  const parsed = new Date(iso);
  if (isNaN(parsed.getTime())) return null;
  return parsed;
}

export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function toTimeString(date: Date): string {
  return format(date, 'HH:mm:ss');
}

export function formatTimeLabel(date: Date): string {
  return format(date, 'h:mm a');
}

export function parseTime(dateStr: string, timeStr: string): Date | null {
  return combineDateAndTime(dateStr, timeStr);
}

/**
 * Build the list of available time slots for a service on a specific date
 * based on business hours, blocked dates, existing appointments, slot interval,
 * and minimum booking notice.
 */
export function generateAvailableSlots(params: {
  date: Date;
  service: Service;
  hours: BusinessHour[];
  blockedDates: BlockedDate[];
  appointments: Appointment[];
  settings: BusinessSettings;
  now?: Date;
}): TimeSlot[] {
  const { date, service, hours, blockedDates, appointments, settings } = params;
  const now = params.now ?? new Date();

  const dateStr = toDateString(date);
  const weekday = date.getDay();

  // Blocked date
  if (blockedDates.some((b) => b.blocked_date === dateStr)) {
    return [];
  }

  const hoursForDay = hours.find((h) => h.weekday === weekday);
  if (!hoursForDay || !hoursForDay.is_open) {
    return [];
  }

  const open = parse(hoursForDay.start_time, 'HH:mm:ss', startOfDay(date));
  const close = parse(hoursForDay.end_time, 'HH:mm:ss', startOfDay(date));
  if (!isFinite(open.getTime()) || !isFinite(close.getTime())) {
    return [];
  }

  const earliestAllowed = addMinutes(now, settings.booking_notice_hours * 60);
  const interval = Math.max(5, settings.slot_interval_minutes || 30);
  const duration = Math.max(5, service.duration_minutes || 30);

  // Filter relevant appointments for this date that aren't cancelled
  const dayAppointments = appointments.filter(
    (a) => a.appointment_date === dateStr && a.status !== 'cancelled',
  );

  const slots: TimeSlot[] = [];
  let cursor = open;
  while (true) {
    const slotEnd = addMinutes(cursor, duration);
    if (slotEnd.getTime() > close.getTime()) break;

    // Respect booking notice
    if (isSameDay(cursor, now) && isBefore(cursor, earliestAllowed)) {
      cursor = addMinutes(cursor, interval);
      continue;
    }
    if (isBefore(cursor, now)) {
      cursor = addMinutes(cursor, interval);
      continue;
    }

    // Overlap check
    const overlaps = dayAppointments.some((a) => {
      const existingStart = parseTime(a.appointment_date, a.start_time);
      const existingEnd = parseTime(a.appointment_date, a.end_time);
      if (!existingStart || !existingEnd) return false;
      return cursor < existingEnd && slotEnd > existingStart;
    });

    if (!overlaps) {
      slots.push({
        start: cursor,
        end: slotEnd,
        label: formatTimeLabel(cursor),
      });
    }

    cursor = addMinutes(cursor, interval);
  }

  return slots;
}
