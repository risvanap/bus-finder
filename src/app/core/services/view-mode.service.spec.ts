import { TestBed } from '@angular/core/testing';
import { ViewModeService } from './view-mode.service';

describe('ViewModeService', () => {
  let service: ViewModeService;

  beforeEach(() => {
    localStorage.removeItem('bus_finder_view_mode');
    TestBed.configureTestingModule({});
    service = TestBed.inject(ViewModeService);
  });

  it('switches cleanly between mobile and desktop views', () => {
    service.setViewMode('mobile');
    expect(service.isMobileView()).toBeTrue();
    expect(service.isDesktopView()).toBeFalse();

    service.setViewMode('desktop');
    expect(service.isDesktopView()).toBeTrue();
    expect(service.isMobileView()).toBeFalse();
  });

  it('toggles active view mode and resets back to auto', () => {
    service.setViewMode('mobile');
    service.toggleViewMode();
    expect(service.activeView()).toBe('desktop');

    service.resetAuto();
    expect(service.preference()).toBe('auto');
  });
});
