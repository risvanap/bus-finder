import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { of } from 'rxjs';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { ViewModeService } from '../../core/services/view-mode.service';
import { POSTER_SCHEDULES_SEED } from '../../core/data/poster-schedules.seed';
import { FIXED_DIRECTIONS, FIXED_SOURCES } from '../../core/models/timetable.models';
import { HomePage } from './home.page';
import { RouteTimetablePage } from './route-timetable.page';

describe('Mobile View Rendering (375px)', () => {
  let viewMode: ViewModeService;
  let lang: LanguageService;

  const mockSupabase = {
    isConfigured: signal(false),
    fetchSources: () => Promise.resolve(FIXED_SOURCES),
    fetchDirections: () => Promise.resolve(FIXED_DIRECTIONS),
    fetchActiveSchedules: (directionId?: string) =>
      Promise.resolve(
        directionId
          ? POSTER_SCHEDULES_SEED.filter((s) => s.route_direction_id === directionId)
          : [...POSTER_SCHEDULES_SEED]
      ),
  };

  beforeEach(async () => {
    localStorage.removeItem('bus_finder_view_mode');
    await TestBed.configureTestingModule({
      imports: [HomePage, RouteTimetablePage],
      providers: [
        provideIonicAngular(),
        provideRouter([]),
        { provide: SupabaseService, useValue: mockSupabase },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ slug: 'towards-wandoor' })),
            snapshot: { paramMap: convertToParamMap({ slug: 'towards-wandoor' }) },
          },
        },
      ],
    }).compileComponents();

    viewMode = TestBed.inject(ViewModeService);
    lang = TestBed.inject(LanguageService);
    lang.setLanguage('ml');
    viewMode.setViewMode('mobile');
  });

  afterEach(() => {
    document.body.classList.remove('bf-mobile-preview-body');
  });

  it('renders dedicated mobile home view, search results, and all 4 routes within 375px', async () => {
    const fixture = TestBed.createComponent(HomePage);
    fixture.nativeElement.style.display = 'block';
    fixture.nativeElement.style.width = '375px';
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.textContent).toContain('നെക്സ്റ്റ് ബസിലേക്ക് സ്വാഗതം');
    expect(host.querySelectorAll('app-mobile-nav nav a').length).toBe(4);
    expect(host.querySelector('app-page-footer footer')?.textContent).toContain('Rishvan A P');

    // Test mobile search displaying enlarged single-line windshield bus badge
    fixture.componentInstance.heroSearch.set('ബിസ്മില്ല');
    fixture.detectChanges();

    const badges = host.querySelectorAll('app-bus-photo-badge');
    expect(badges.length).toBeGreaterThan(0);
    expect(host.scrollWidth).toBeLessThanOrEqual(375);
  });

  it('renders dedicated 2-tier mobile timetable cards without horizontal overflow', async () => {
    const fixture = TestBed.createComponent(RouteTimetablePage);
    fixture.nativeElement.style.display = 'block';
    fixture.nativeElement.style.width = '375px';
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    // Mobile timetable uses 4-direction pill bar instead of PC sidebar
    expect(host.querySelector('aside')).toBeNull();
    expect(host.querySelectorAll('nav[aria-label="Direction switcher"] a').length).toBe(4);

    // Timetable rows render enlarged bus photo cards with single-line windshield names
    const cards = host.querySelectorAll('article');
    expect(cards.length).toBe(44);

    const firstBadgeSpan = host.querySelector('app-bus-photo-badge span');
    expect(firstBadgeSpan?.className).toContain('whitespace-nowrap');
    expect(host.scrollWidth).toBeLessThanOrEqual(375);
  });
});
