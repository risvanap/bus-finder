import { TestBed } from '@angular/core/testing';
import { FIXED_DIRECTIONS, FIXED_SOURCES, BusSchedule } from '../models/timetable.models';
import { WhatsAppShareService } from './whatsapp-share.service';

describe('WhatsAppShareService', () => {
  let service: WhatsAppShareService;

  const sampleSchedule: BusSchedule = {
    id: 'test-1',
    source_id: 'poster_1',
    route_direction_id: 'towards_wandoor',
    bus_operator_id: null,
    departure_time: '07:15:00',
    raw_time_text: '07:15',
    bus_name_en: 'Sample Bus',
    bus_name_ml: 'സാമ്പിൾ ബസ്',
    service_note_en: 'Via: Manjeri',
    service_note_ml: 'വഴി: മഞ്ചേരി',
    raw_poster_text: '07:15 Sample Bus',
    poster_row_reference: null,
    verification_status: 'verified',
    unclear_reason_en: null,
    unclear_reason_ml: null,
    is_active: true,
    sort_order: 1,
    verified_by: null,
    verified_at: null,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WhatsAppShareService);
  });

  it('formats clean English share text with bus, direction, time, and note', () => {
    const text = service.buildScheduleShareText(
      sampleSchedule,
      FIXED_DIRECTIONS[0],
      FIXED_SOURCES.poster_1,
      'en'
    );
    expect(text).toContain('7:15 AM');
    expect(text).toContain('Kayattam to Wandoor');
    expect(text).toContain('Sample Bus');
    expect(text).toContain('Via: Manjeri');
  });

  it('builds valid wa.me share URL in Malayalam', () => {
    const text = service.buildScheduleShareText(
      sampleSchedule,
      FIXED_DIRECTIONS[0],
      FIXED_SOURCES.poster_1,
      'ml'
    );
    expect(text).toContain('കയറ്റം To വണ്ടൂർ');
    expect(text).toContain('സാമ്പിൾ ബസ്');
    const url = service.buildWhatsAppUrl(text);
    expect(url.startsWith('https://wa.me/?text=')).toBeTrue();
  });
});
