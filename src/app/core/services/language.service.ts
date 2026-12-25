import { Injectable, computed, effect, signal } from '@angular/core';
import { AppLanguage, AppTranslation, TRANSLATIONS } from '../i18n/translations';

const STORAGE_KEY = 'bus_finder_lang';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly language = signal<AppLanguage>(this.loadInitialLanguage());
  readonly t = computed<AppTranslation>(() => TRANSLATIONS[this.language()]);

  constructor() {
    effect(() => {
      const lang = this.language();
      if (typeof document !== 'undefined') {
        document.documentElement.lang = lang;
      }
      if (typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY, lang);
        } catch {
          // Ignore storage quota / privacy mode errors
        }
      }
    });
  }

  setLanguage(lang: AppLanguage): void {
    this.language.set(lang);
  }

  toggleLanguage(): void {
    this.language.update((current) => (current === 'en' ? 'ml' : 'en'));
  }

  pick(enValue: string | null | undefined, mlValue: string | null | undefined): string {
    if (this.language() === 'ml') {
      return (mlValue && mlValue.trim()) || (enValue && enValue.trim()) || '';
    }
    return (enValue && enValue.trim()) || (mlValue && mlValue.trim()) || '';
  }

  private loadInitialLanguage(): AppLanguage {
    if (typeof localStorage === 'undefined') {
      return 'ml';
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'en' ? 'en' : 'ml';
    } catch {
      return 'ml';
    }
  }
}
