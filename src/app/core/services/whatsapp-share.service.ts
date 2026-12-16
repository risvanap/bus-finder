import { Injectable } from '@angular/core';
import { AppLanguage } from '../i18n/translations';
import { BusSchedule, RouteDirection, ScheduleSource } from '../models/timetable.models';

@Injectable({ providedIn: 'root' })
export class WhatsAppShareService {
  buildScheduleShareText(
    schedule: BusSchedule,
    direction: RouteDirection | null,
    _source: ScheduleSource | null,
    language: AppLanguage
  ): string {
    const busName =
      language === 'ml'
        ? schedule.bus_name_ml || schedule.bus_name_en || schedule.raw_poster_text
        : schedule.bus_name_en || schedule.bus_name_ml || schedule.raw_poster_text;

    const directionLabel = direction
      ? language === 'ml'
        ? direction.direction_label_ml
        : direction.direction_label_en
      : schedule.route_direction_id;

    const note =
      language === 'ml'
        ? schedule.service_note_ml || schedule.service_note_en
        : schedule.service_note_en || schedule.service_note_ml;

    const lines =
      language === 'ml'
        ? [
            `ബസ് ഫൈൻഡർ — ബസ് സമയം`,
            `ദിശ: ${directionLabel}`,
            `ബസ്: ${busName}`,
            `സമയം: ${schedule.raw_time_text}`,
            ...(note ? [note] : []),
          ]
        : [
            `BUS FINDER — Bus Timing`,
            `Direction: ${directionLabel}`,
            `Bus: ${busName}`,
            `Time: ${schedule.raw_time_text}`,
            ...(note ? [note] : []),
          ];

    return lines.join('\n');
  }

  buildWhatsAppUrl(message: string): string {
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  shareSchedule(
    schedule: BusSchedule,
    direction: RouteDirection | null,
    source: ScheduleSource | null,
    language: AppLanguage
  ): void {
    const text = this.buildScheduleShareText(schedule, direction, source, language);
    const url = this.buildWhatsAppUrl(text);
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}
