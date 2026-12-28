import { TestBed } from '@angular/core/testing';
import { POSTER_OPERATORS_SEED, POSTER_SCHEDULES_SEED } from '../data/poster-schedules.seed';
import {
  FIXED_DIRECTIONS,
  FIXED_ROUTE_GROUPS,
  FIXED_SOURCES,
} from './timetable.models';
import { LanguageService } from '../services/language.service';

describe('Source Poster Constraints, Seed Data & Bilingual Service', () => {
  it('enforces Poster 1 date 2022-06-01 and Poster 2 unknown date', () => {
    expect(FIXED_SOURCES.poster_1.publication_date).toBe('2022-06-01');
    expect(FIXED_SOURCES.poster_1.is_date_known).toBeTrue();

    expect(FIXED_SOURCES.poster_2.publication_date).toBeNull();
    expect(FIXED_SOURCES.poster_2.is_date_known).toBeFalse();
  });

  it('exposes strictly 2 route groups and 4 permitted directions', () => {
    expect(FIXED_ROUTE_GROUPS.length).toBe(2);
    expect(FIXED_DIRECTIONS.length).toBe(4);
    expect(FIXED_DIRECTIONS.map((d) => d.slug)).toEqual([
      'towards-wandoor',
      'towards-pookkottupadam',
      'wandoor-to-palamadam',
      'palamadam-to-wandoor',
    ]);
  });

  it('contains exact verbatim counts from Poster 1 and Poster 2 with no blank poster text', () => {
    expect(POSTER_OPERATORS_SEED.length).toBe(21);
    expect(POSTER_SCHEDULES_SEED.length).toBe(106);

    const byDirection = (id: string) =>
      POSTER_SCHEDULES_SEED.filter((s) => s.route_direction_id === id).length;

    expect(byDirection('towards_wandoor')).toBe(44);
    expect(byDirection('towards_pookkottupadam')).toBe(43);
    expect(byDirection('wandoor_to_palamadam')).toBe(9);
    expect(byDirection('palamadam_to_wandoor')).toBe(10);

    for (const s of POSTER_SCHEDULES_SEED) {
      expect(s.raw_time_text.trim().length).toBeGreaterThan(0);
      expect(s.raw_poster_text.trim().length).toBeGreaterThan(0);
    }
  });

  it('switches cleanly between English and Malayalam', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LanguageService);

    service.setLanguage('en');
    expect(service.t().appName).toBe('NextBus');
    expect(service.pick('Wandoor', 'വണ്ടൂർ')).toBe('Wandoor');

    service.setLanguage('ml');
    expect(service.t().appName).toBe('നെക്സ്റ്റ് ബസ്');
    expect(service.pick('Wandoor', 'വണ്ടൂർ')).toBe('വണ്ടൂർ');
  });
});
