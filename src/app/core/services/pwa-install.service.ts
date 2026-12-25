import { Injectable, computed, signal } from '@angular/core';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const SESSION_DISMISS_KEY = 'bus_finder_install_dismissed_session';

@Injectable({ providedIn: 'root' })
export class PwaInstallService {
  private readonly deferredPrompt = signal<BeforeInstallPromptEvent | null>(null);
  private readonly dismissed = signal<boolean>(this.loadDismissed());
  private readonly installed = signal<boolean>(this.detectStandalone());

  readonly isIos = signal<boolean>(this.detectIos());
  readonly isAndroid = signal<boolean>(this.detectAndroid());
  readonly hasNativePrompt = computed(() => this.deferredPrompt() !== null);

  readonly canPromptInstall = computed(() => !this.installed() && !this.dismissed());

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeinstallprompt', (event: Event) => {
        event.preventDefault();
        this.deferredPrompt.set(event as BeforeInstallPromptEvent);
      });

      window.addEventListener('appinstalled', () => {
        this.installed.set(true);
        this.deferredPrompt.set(null);
      });
    }
  }

  async promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    const evt = this.deferredPrompt();
    if (!evt) {
      return 'unavailable';
    }
    try {
      await evt.prompt();
      const choice = await evt.userChoice;
      this.deferredPrompt.set(null);
      if (choice.outcome === 'accepted') {
        this.installed.set(true);
        return 'accepted';
      }
      return 'dismissed';
    } catch {
      this.deferredPrompt.set(null);
      return 'unavailable';
    }
  }

  dismiss(): void {
    this.dismissed.set(true);
    if (typeof sessionStorage !== 'undefined') {
      try {
        sessionStorage.setItem(SESSION_DISMISS_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
  }

  private loadDismissed(): boolean {
    if (typeof sessionStorage === 'undefined') return false;
    try {
      return sessionStorage.getItem(SESSION_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  }

  private detectStandalone(): boolean {
    if (typeof window === 'undefined') return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
      window.matchMedia?.('(display-mode: standalone)').matches === true ||
      nav.standalone === true
    );
  }

  private detectIos(): boolean {
    if (typeof window === 'undefined') return false;
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  }

  private detectAndroid(): boolean {
    if (typeof window === 'undefined') return false;
    return /android/i.test(window.navigator.userAgent);
  }
}
