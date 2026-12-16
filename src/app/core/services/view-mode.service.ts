import { Injectable, computed, effect, signal } from '@angular/core';

export type ViewModePreference = 'auto' | 'mobile' | 'desktop';
export type ActiveViewMode = 'mobile' | 'desktop';

const STORAGE_KEY = 'bus_finder_view_mode';

@Injectable({ providedIn: 'root' })
export class ViewModeService {
  readonly preference = signal<ViewModePreference>(this.loadInitialPreference());
  readonly viewportIsMobile = signal<boolean>(this.detectMobileViewport());

  readonly activeView = computed<ActiveViewMode>(() => {
    const pref = this.preference();
    if (pref === 'auto') {
      return this.viewportIsMobile() ? 'mobile' : 'desktop';
    }
    return pref;
  });

  readonly isMobileView = computed(() => this.activeView() === 'mobile');
  readonly isDesktopView = computed(() => this.activeView() === 'desktop');

  /** True when user on a desktop screen intentionally previews the dedicated Mobile View */
  readonly isDesktopSimulatingMobile = computed(
    () => this.isMobileView() && !this.viewportIsMobile()
  );

  constructor() {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(max-width: 767px)');
      const handleChange = (event: MediaQueryListEvent) => {
        this.viewportIsMobile.set(event.matches);
      };
      mql.addEventListener('change', handleChange);
    }

    effect(() => {
      const pref = this.preference();
      if (typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY, pref);
        } catch {
          // Ignore storage restrictions
        }
      }
    });

    effect(() => {
      const simulated = this.isDesktopSimulatingMobile();
      if (typeof document !== 'undefined') {
        document.body.classList.toggle('bf-mobile-preview-body', simulated);
      }
    });
  }

  setViewMode(mode: ActiveViewMode): void {
    this.preference.set(mode);
  }

  toggleViewMode(): void {
    this.preference.set(this.isMobileView() ? 'desktop' : 'mobile');
  }

  resetAuto(): void {
    this.preference.set('auto');
  }

  private detectMobileViewport(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    return window.innerWidth < 768;
  }

  private loadInitialPreference(): ViewModePreference {
    if (typeof localStorage === 'undefined') {
      return 'auto';
    }
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'mobile' || stored === 'desktop' || stored === 'auto') {
        return stored;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'auto';
  }
}
