import { Injectable, computed, signal } from '@angular/core';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'bus_finder_install_dismissed';

@Injectable({ providedIn: 'root' })
export class PwaInstallService {
  private readonly deferredPrompt = signal<BeforeInstallPromptEvent | null>(null);
  private readonly dismissed = signal<boolean>(this.loadDismissed());
  private readonly installed = signal<boolean>(this.detectStandalone());

  readonly isIos = signal<boolean>(this.detectIos());

  readonly canPromptInstall = computed(() => {
    if (this.installed() || this.dismissed()) {
      return false;
    }
    return this.deferredPrompt() !== null || this.isIos();
  });

  readonly hasNativePrompt = computed(() => this.deferredPrompt() !== null);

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

  async promptInstall(): Promise<boolean> {
    const evt = this.deferredPrompt();
    if (!evt) {
      return false;
    }
    await evt.prompt();
    const choice = await evt.userChoice;
    this.deferredPrompt.set(null);
    if (choice.outcome === 'accepted') {
      this.installed.set(true);
      return true;
    }
    return false;
  }

  dismiss(): void {
    this.dismissed.set(true);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(DISMISS_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
  }

  private loadDismissed(): boolean {
    if (typeof localStorage === 'undefined') return false;
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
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
}
