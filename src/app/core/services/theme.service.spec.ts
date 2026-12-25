import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.removeItem('bus_finder_theme');
    document.documentElement.classList.remove('dark');
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('defaults to light mode and toggles cleanly to dark mode', () => {
    expect(service.theme()).toBe('light');
    expect(service.isDark()).toBeFalse();

    service.toggleTheme();
    expect(service.theme()).toBe('dark');
    expect(service.isDark()).toBeTrue();

    service.setTheme('light');
    expect(service.theme()).toBe('light');
  });
});
