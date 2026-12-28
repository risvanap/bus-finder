import { Injectable } from '@angular/core';
import { AppLanguage } from '../i18n/translations';
import { BusSchedule, RouteDirection, ScheduleSource } from '../models/timetable.models';
import { formatTimeAmPm } from '../utils/next-bus.util';

/**
 * Optional WhatsApp number (country code + digits, e.g. '919876543210') for direct
 * timing-change feedback reports. Leave empty to open WhatsApp's share picker.
 */
export const FEEDBACK_WHATSAPP_NUMBER = '918086380373';

@Injectable({ providedIn: 'root' })
export class WhatsAppShareService {
  private readonly siteUrl = 'https://bus-finder-steel.vercel.app';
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

    const displayTime = formatTimeAmPm(schedule.departure_time, schedule.raw_time_text);
    const lines =
      language === 'ml'
        ? [
            `നെക്സ്റ്റ് ബസ് — ബസ് സമയം`,
            `ദിശ: ${directionLabel}`,
            `ബസ്: ${busName}`,
            `സമയം: ${displayTime}`,
            ...(note ? [note] : []),
          ]
        : [
            `NextBus — Bus Timing`,
            `Direction: ${directionLabel}`,
            `Bus: ${busName}`,
            `Time: ${displayTime}`,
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
            `നെക്സ്റ്റ് ബസ് — ${directionLabel}`,
            `സമയക്രമം: ${filterLabel} (${schedules.length} ബസുകൾ)`,
            `------------------`,
          ]
        : [
            `NextBus — ${directionLabel}`,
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
      const displayTime = formatTimeAmPm(item.departure_time, item.raw_time_text);
      return cleanNote
        ? `${displayTime} - ${busName} (${cleanNote})`
        : `${displayTime} - ${busName}`;
    });

    const footer = [``, `https://bus-finder-steel.vercel.app/routes/${direction.slug}`];
    return [...header, ...rows, ...footer].join('\n');
  }

  buildWhatsAppUrl(message: string, phoneNumber?: string): string {
    const cleaned = (phoneNumber ?? '').replace(/\D/g, '');
    if (cleaned.length >= 8) {
      return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
    }
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  buildTimingFeedbackText(
    schedule: BusSchedule | null,
    direction: RouteDirection | null,
    language: AppLanguage
  ): string {
    const directionLabel = direction
      ? language === 'ml'
        ? direction.direction_label_ml
        : direction.direction_label_en
      : '';

    if (language === 'ml') {
      const lines = ['നെക്സ്റ്റ് ബസ് — സമയമാറ്റം അറിയിക്കുന്നു'];
      if (directionLabel) lines.push(`ദിശ: ${directionLabel}`);
      if (schedule) {
        const busName = schedule.bus_name_ml || schedule.bus_name_en || schedule.raw_poster_text;
        lines.push(`ബസ്: ${busName}`);
        lines.push(
          `ഇപ്പോൾ കാണുന്ന സമയം: ${formatTimeAmPm(schedule.departure_time, schedule.raw_time_text)}`
        );
      }
      lines.push('പുതിയ സമയം / വിവരം: ');
      return lines.join('\n');
    }

    const lines = ['NextBus — Timing Change Report'];
    if (directionLabel) lines.push(`Direction: ${directionLabel}`);
    if (schedule) {
      const busName = schedule.bus_name_en || schedule.bus_name_ml || schedule.raw_poster_text;
      lines.push(`Bus: ${busName}`);
      lines.push(
        `Currently listed time: ${formatTimeAmPm(schedule.departure_time, schedule.raw_time_text)}`
      );
    }
    lines.push('Updated time / details: ');
    return lines.join('\n');
  }

  reportTimingChange(
    schedule: BusSchedule | null,
    direction: RouteDirection | null,
    language: AppLanguage
  ): void {
    const text = this.buildTimingFeedbackText(schedule, direction, language);
    const url = this.buildWhatsAppUrl(text, FEEDBACK_WHATSAPP_NUMBER);
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  shareSitePoster(language: AppLanguage): void {
    const message =
      language === 'ml'
        ? `ബസ് സമയങ്ങൾ ഇനി ഫോണിൽ! 🚌\nകയറ്റം, വണ്ടൂർ, പൂക്കോട്ടുംപാടം, പാലാമഠം ബസ് സമയങ്ങളും ഇനി വരുന്ന ബസും അറിയാൻ:\n${this.siteUrl}`
        : `Bus timings on your phone! 🚌\nCheck Kayattam, Wandoor, Pookkottupadam & Palamadam timings and next bus:\n${this.siteUrl}`;
    const url = this.buildWhatsAppUrl(message);
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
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
