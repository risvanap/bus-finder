import { BusSchedule } from '../models/timetable.models';
import {
  findNextBus,
  formatCountdown,
  formatTimeAmPm,
  parseDepartureMinutes,
} from './next-bus.util';

const makeSchedule = (id: string, time: string | null, isActive = true): BusSchedule => ({
  id,
  source_id: 'poster_1',
  route_direction_id: 'towards_wandoor',
  bus_operator_id: null,
  departure_time: time,
  raw_time_text: time ? time.slice(0, 5) : '-',
  bus_name_en: `BUS ${id}`,
  bus_name_ml: `ബസ് ${id}`,
  service_note_en: null,
  service_note_ml: null,
  raw_poster_text: id,
  poster_row_reference: null,
  verification_status: 'verified',
  unclear_reason_en: null,
  unclear_reason_ml: null,
  is_active: isActive,
  sort_order: 1,
  verified_by: null,
  verified_at: null,
  created_at: '2026-12-16T00:00:00Z',
  updated_at: '2026-12-16T00:00:00Z',
});

describe('next-bus.util', () => {
  it('parses HH:mm:ss and HH:mm strings and rejects invalid values', () => {
    expect(parseDepartureMinutes('06:20:00')).toBe(380);
    expect(parseDepartureMinutes('18:45')).toBe(1125);
    expect(parseDepartureMinutes('25:00:00')).toBeNull();
    expect(parseDepartureMinutes(null)).toBeNull();
  });

  it('finds the next upcoming bus today and formats Malayalam/English countdowns', () => {
    const list = [
      makeSchedule('early', '07:00:00'),
      makeSchedule('next', '09:45:00'),
      makeSchedule('later', '12:00:00'),
      makeSchedule('inactive', '09:35:00', false),
    ];
    const now = new Date(2026, 11, 25, 9, 30, 0);
    const result = findNextBus(list, now);

    expect(result?.schedule.id).toBe('next');
    expect(result?.isTomorrow).toBeFalse();
    expect(result?.minutesUntil).toBe(15);
    expect(formatCountdown(result!.minutesUntil, 'en', false)).toBe('in 15 min');
    expect(formatCountdown(result!.minutesUntil, 'ml', false)).toBe('15 മിനിറ്റിനകം');
  });

  it('returns Leaving now at exact departure minute', () => {
    const now = new Date(2026, 11, 25, 9, 30, 0);
    const result = findNextBus([makeSchedule('now', '09:30:00')], now);
    expect(result?.minutesUntil).toBe(0);
    expect(formatCountdown(0, 'en', false)).toBe('Leaving now');
    expect(formatCountdown(0, 'ml', false)).toBe('ഇപ്പോൾ പുറപ്പെടുന്നു');
  });

  it('wraps around to tomorrow first bus after the last departure of the day', () => {
    const list = [makeSchedule('first', '06:20:00'), makeSchedule('last', '19:25:00')];
    const now = new Date(2026, 11, 25, 22, 0, 0);
    const result = findNextBus(list, now);

    expect(result?.schedule.id).toBe('first');
    expect(result?.isTomorrow).toBeTrue();
    expect(result?.minutesUntil).toBe(500);
    expect(formatCountdown(result!.minutesUntil, 'en', true)).toBe('Tomorrow (8h 20m)');
    expect(formatCountdown(result!.minutesUntil, 'ml', true)).toContain('നാളെ ആദ്യ ബസ്');
  });

  it('formats 24-hour departure times as 12-hour AM/PM strings', () => {
    expect(formatTimeAmPm('06:20:00', '6.20')).toBe('6:20 AM');
    expect(formatTimeAmPm('00:05:00', '12.05')).toBe('12:05 AM');
    expect(formatTimeAmPm('12:00:00', '12.00')).toBe('12:00 PM');
    expect(formatTimeAmPm('13:20:00', '01.20')).toBe('1:20 PM');
    expect(formatTimeAmPm('19:25:00', '07.25')).toBe('7:25 PM');
    expect(formatTimeAmPm(null, 'Unclear')).toBe('Unclear');
  });
});
