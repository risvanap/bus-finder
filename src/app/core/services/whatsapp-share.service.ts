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

  buildRouteShareText(
    schedules: readonly BusSchedule[],
    direction: RouteDirection,
    filterLabel: string,
    language: AppLanguage
  ): string {
    const directionLabel =
      language === 'ml' ? direction.direction_label_ml : direction.direction_label_en;

    const header =
      language === 'ml'
        ? [
            `ബസ് ഫൈൻഡർ — ${directionLabel}`,
            `സമയക്രമം: ${filterLabel} (${schedules.length} ബസുകൾ)`,
            `------------------`,
          ]
        : [
            `BUS FINDER — ${directionLabel}`,
            `Filter: ${filterLabel} (${schedules.length} buses)`,
            `------------------`,
          ];

    const rows = schedules.map((item) => {
      const busName =
        language === 'ml'
          ? item.bus_name_ml || item.bus_name_en || item.raw_poster_text
          : item.bus_name_en || item.bus_name_ml || item.raw_poster_text;
      const note =
        language === 'ml'
          ? item.service_note_ml || item.service_note_en
          : item.service_note_en || item.service_note_ml;
      const cleanNote = note
        ? note.replace(/^Printed note:\s*/i, '').replace(/^കുറിപ്പ്:\s*/i, '')
        : '';
      return cleanNote
        ? `${item.raw_time_text} - ${busName} (${cleanNote})`
        : `${item.raw_time_text} - ${busName}`;
    });

    const footer = [``, `https://bus-finder-steel.vercel.app/routes/${direction.slug}`];
    return [...header, ...rows, ...footer].join('\n');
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

  shareRouteTimetable(
    schedules: readonly BusSchedule[],
    direction: RouteDirection,
    filterLabel: string,
    language: AppLanguage
  ): void {
    const text = this.buildRouteShareText(schedules, direction, filterLabel, language);
    const url = this.buildWhatsAppUrl(text);
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}
