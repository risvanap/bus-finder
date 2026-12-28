import { Component, Input, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowForwardOutline,
  desktopOutline,
  languageOutline,
  moonOutline,
  phonePortraitOutline,
  sunnyOutline,
} from 'ionicons/icons';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { ViewModeService } from '../../core/services/view-mode.service';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonButton,
    IonIcon,
  ],
  template: `
    <ion-header class="border-b border-[#D5E3E4] shadow-none backdrop-blur-md">
      <ion-toolbar
        class="px-2 sm:px-5"
        [class]="viewMode.isDesktopView() ? 'lg:px-14' : ''"
        style="--background: rgba(255, 255, 255, 0.96); --border-width: 0; --min-height: 64px; --padding-start: 6px; --padding-end: 6px;"
      >
        @if (showBack && viewMode.isMobileView()) {
          <ion-buttons slot="start" class="shrink-0">
            <ion-back-button
              [defaultHref]="backHref"
              [text]="''"
              class="text-sm font-semibold text-[#0B3B3C]"
            />
          </ion-buttons>
        }

        <ion-title class="min-w-0 px-0">
          <a routerLink="/" class="inline-flex max-w-full items-center gap-2 text-[#0B3B3C] no-underline sm:gap-[10px]">
            <img
              src="assets/images/bus-thumb.jpg"
              alt="BUS FINDER"
              class="shrink-0 rounded-[10px] border border-[#D5E3E4] object-cover shadow-2xs"
              [class]="viewMode.isMobileView() ? 'h-[32px] w-[32px]' : 'h-[40px] w-[40px]'"
            />
            <span class="flex min-w-0 flex-col leading-[1.3]">
              <span
                class="truncate font-bold tracking-tight text-[#0B3B3C]"
                [class]="viewMode.isMobileView() ? 'text-[13px]' : 'text-[15px]'"
              >
                {{ lang.t().appName }}
              </span>
              @if (viewMode.isDesktopView()) {
                <span class="text-[8px] font-semibold uppercase tracking-wider text-[#0F766E]">
                  {{ lang.t().appTagline }}
                </span>
              }
            </span>
          </a>
        </ion-title>

        <!-- Primary Navigation (Dedicated PC Website View) -->
        @if (viewMode.isDesktopView()) {
          <nav
            slot="secondary"
            class="mr-4 flex items-center gap-6 lg:mr-6 lg:gap-7"
            aria-label="Primary navigation"
          >
            <a
              routerLink="/"
              routerLinkActive="text-[#EA580C] font-bold"
              [routerLinkActiveOptions]="{ exact: true }"
              class="text-[13px] font-semibold text-[#4B6066] no-underline transition hover:text-[#0F766E]"
            >
              {{ lang.t().nav.home }}
            </a>
            <a
              routerLink="/routes/towards-wandoor"
              routerLinkActive="text-[#0F766E] font-bold"
              class="text-[13px] font-semibold text-[#4B6066] no-underline transition hover:text-[#0F766E]"
            >
              {{ lang.t().nav.timetables }}
            </a>
            <a
              routerLink="/about"
              routerLinkActive="text-[#4338CA] font-bold"
              class="text-[13px] font-semibold text-[#4B6066] no-underline transition hover:text-[#4338CA]"
            >
              {{ lang.t().nav.about }}
            </a>
          </nav>
        }

        <ion-buttons slot="end" class="shrink-0 gap-1.5 sm:gap-2.5">
          <!-- Separate Mobile View / PC View Switcher -->
          <div
            role="group"
            [attr.aria-label]="lang.t().viewMode.switchLabel"
            class="inline-flex shrink-0 items-center rounded-full border border-[#D5E3E4] bg-[#F2F6F7] p-0.5 shadow-2xs"
          >
            <button
              type="button"
              (click)="viewMode.setViewMode('mobile')"
              [attr.aria-pressed]="viewMode.isMobileView()"
              [attr.title]="lang.t().viewMode.mobile"
              [attr.aria-label]="lang.t().viewMode.mobile"
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition"
              [class]="
                viewMode.isMobileView()
                  ? 'bg-[#0F766E] text-white shadow-xs'
                  : 'text-[#4B6066] hover:text-[#0B3B3C]'
              "
            >
              <ion-icon name="phone-portrait-outline" class="text-[14px]" />
              <span class="hidden sm:inline">{{ lang.t().viewMode.mobile }}</span>
            </button>
            <button
              type="button"
              (click)="viewMode.setViewMode('desktop')"
              [attr.aria-pressed]="viewMode.isDesktopView()"
              [attr.title]="lang.t().viewMode.pc"
              [attr.aria-label]="lang.t().viewMode.pc"
              class="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition"
              [class]="
                viewMode.isDesktopView()
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'text-[#4B6066] hover:text-[#0B3B3C]'
              "
            >
              <ion-icon name="desktop-outline" class="text-[14px]" />
              <span class="hidden sm:inline">{{ lang.t().viewMode.pc }}</span>
            </button>
          </div>

          <ion-button
            fill="outline"
            size="small"
            (click)="lang.toggleLanguage()"
            [attr.aria-label]="lang.t().lang.toggleLabel"
            class="min-h-[32px] font-semibold"
            [style.--border-color]="theme.isDark() ? '#2DD4BF' : '#0F766E'"
            [style.--color]="theme.isDark() ? '#E6F4F1' : '#0B3B3C'"
            style="--border-radius: 9999px; --padding-start: 8px; --padding-end: 8px;"
          >
            <ion-icon slot="start" name="language-outline" class="hidden sm:inline-block" />
            <span class="text-[11px]">
              {{ lang.language() === 'en' ? lang.t().lang.malayalam : lang.t().lang.english }}
            </span>
          </ion-button>

          <button
            type="button"
            (click)="theme.toggleTheme()"
            [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
            [attr.title]="theme.isDark() ? 'Light Mode' : 'Dark Mode'"
            class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D5E3E4] bg-white text-[#0B3B3C] transition hover:border-[#0F766E]"
          >
            <ion-icon [name]="theme.isDark() ? 'sunny-outline' : 'moon-outline'" class="text-[16px]" />
          </button>

          @if (viewMode.isDesktopView()) {
            <a
              routerLink="/admin/login"
              class="hidden items-center gap-2 rounded-[9px] border border-[#D5E3E4] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#0B3B3C] no-underline transition hover:border-[#EA580C] hover:text-[#EA580C] lg:inline-flex"
            >
              <span>{{ lang.t().nav.adminSignIn }}</span>
              <ion-icon name="arrow-forward-outline" class="text-[14px]" />
            </a>
          }
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
  `,
})
export class PageHeaderComponent {
  readonly lang = inject(LanguageService);
  readonly viewMode = inject(ViewModeService);
  readonly theme = inject(ThemeService);

  @Input() showBack = false;
  @Input() backHref = '/';

  constructor() {
    addIcons({
      languageOutline,
      arrowForwardOutline,
      phonePortraitOutline,
      desktopOutline,
      moonOutline,
      sunnyOutline,
    });
  }
}
