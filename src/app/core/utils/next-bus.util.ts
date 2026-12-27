import { AppLanguage } from '../i18n/translations';
import { BusSchedule } from '../models/timetable.models';

export interface NextBusMatch {
  schedule: BusSchedule;
  departureMinutes: number;
  minutesUntil: number;
  isTomorrow: boolean;
}

/**
 * Parses a 24-hour SQL TIME string ("HH:mm:ss" or "HH:mm") into minutes since midnight.
 */
export function parseDepartureMinutes(departureTime: string | null | undefined): number | null {
  if (!departureTime) {
    return null;
  }
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(departureTime.trim());
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
}

/**
 * Finds the next active departing bus relative to the provided local clock time.
 * If all buses for today have departed, wraps around to tomorrow's earliest departure.
 */
export function findNextBus(
  schedules: readonly BusSchedule[],
  now: Date = new Date()
): NextBusMatch | null {
  const timed = schedules
    .map((schedule) => ({
      schedule,
      departureMinutes: parseDepartureMinutes(schedule.departure_time),
    }))
    .filter((entry): entry is { schedule: BusSchedule; departureMinutes: number } =>
      entry.schedule.is_active && entry.departureMinutes !== null
    )
    .sort((a, b) => a.departureMinutes - b.departureMinutes);

  if (timed.length === 0) {
    return null;
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const upcoming = timed.find((entry) => entry.departureMinutes >= nowMinutes);

  if (upcoming) {
    return {
      schedule: upcoming.schedule,
      departureMinutes: upcoming.departureMinutes,
      minutesUntil: upcoming.departureMinutes - nowMinutes,
      isTomorrow: false,
    };
  }

  const firstTomorrow = timed[0];
  return {
    schedule: firstTomorrow.schedule,
    departureMinutes: firstTomorrow.departureMinutes,
    minutesUntil: 1440 - nowMinutes + firstTomorrow.departureMinutes,
    isTomorrow: true,
  };
}

/**
 * Formats a countdown duration in clear Malayalam or English text.
 */
export function formatCountdown(
  minutesUntil: number,
  lang: AppLanguage,
  isTomorrow: boolean
): string {
  const safeMinutes = Math.max(0, Math.round(minutesUntil));

  if (!isTomorrow && safeMinutes === 0) {
    return lang === 'ml' ? 'ഇപ്പോൾ പുറപ്പെടുന്നു' : 'Leaving now';
  }

  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;

  if (isTomorrow) {
    if (lang === 'ml') {
      return hours > 0
        ? `നാളെ ആദ്യ ബസ് (${hours} മ. ${mins} മി.)`
        : `നാളെ ആദ്യ ബസ് (${mins} മിനിറ്റിനകം)`;
    }
    return hours > 0
      ? `Tomorrow (${hours}h ${mins}m)`
      : `Tomorrow (${mins} min)`;
  }

  if (hours === 0) {
    return lang === 'ml' ? `${mins} മിനിറ്റിനകം` : `in ${mins} min`;
  }

  if (mins === 0) {
    return lang === 'ml' ? `${hours} മണിക്കൂറിനകം` : `in ${hours} hr`;
  }

  return lang === 'ml'
    ? `${hours} മണിക്കൂർ ${mins} മിനിറ്റിനകം`
    : `in ${hours} hr ${mins} min`;
}

/**
 * Formats a 24-hour SQL TIME string ("HH:mm:ss" or "HH:mm") into 12-hour "h:mm AM/PM".
 * Falls back to the provided raw text when departure_time is null or unparseable.
 */
export function formatTimeAmPm(
  departureTime: string | null | undefined,
  fallbackRawText = ''
): string {
  const totalMinutes = parseDepartureMinutes(departureTime);
  if (totalMinutes === null) {
    return fallbackRawText;
  }
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`;
}
