import { Component, DestroyRef, NgZone, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonToggle } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  busOutline,
  chevronBackOutline,
  chevronForwardOutline,
  gitBranchOutline,
  locationOutline,
  logoWhatsapp,
  printOutline,
  refreshOutline,
  searchOutline,
  star,
  starOutline,
  swapHorizontalOutline,
  timeOutline,
  warningOutline,
} from 'ionicons/icons';
import {
  BusSchedule,
  FIXED_DIRECTIONS,
  FIXED_SOURCES,
  RouteDirection,
  RouteDirectionId,
  ScheduleSource,
  SourceId,
} from '../../core/models/timetable.models';
import { FavoritesService } from '../../core/services/favorites.service';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { ViewModeService } from '../../core/services/view-mode.service';
import { WhatsAppShareService } from '../../core/services/whatsapp-share.service';
import {
  getOperatorRingClass,
  getRouteTheme,
  getTimeBadgeGradient,
} from '../../core/utils/color-themes';
import {
  NextBusMatch,
  findNextBus,
  formatCountdown,
  formatTimeAmPm,
} from '../../core/utils/next-bus.util';
import { BusDetailModalComponent } from '../../shared/components/bus-detail-modal.component';
import { BusPhotoBadgeComponent } from '../../shared/components/bus-photo-badge.component';
import { MobileNavComponent } from '../../shared/components/mobile-nav.component';
import { PageFooterComponent } from '../../shared/components/page-footer.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { VerificationBadgeComponent } from '../../shared/components/verification-badge.component';

type TimePeriodFilter = 'all' | 'morning' | 'afternoon' | 'evening' | 'night' | 'unclear';

@Component({
  selector: 'app-route-timetable-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    IonContent,
    IonToggle,
    IonIcon,
    IonButton,
    PageHeaderComponent,
    PageFooterComponent,
    VerificationBadgeComponent,
    BusDetailModalComponent,
    BusPhotoBadgeComponent,
    MobileNavComponent,
  ],
  template: `
    <app-page-header [showBack]="true" backHref="/" />

    <ion-content>
      <div class="flex min-h-full w-full max-w-full min-w-0 flex-col overflow-x-hidden">
        <main
          class="mx-auto w-full max-w-[1296px] min-w-0 flex-1 px-4 pt-5"
          [class]="viewMode.isMobileView() ? 'pb-24' : 'px-8 py-7 lg:px-12'"
        >
          <div [class]="viewMode.isDesktopView() ? 'grid grid-cols-[320px_1fr] items-start gap-[22px] xl:grid-cols-[348px_1fr]' : ''">
            @if (viewMode.isDesktopView()) {
              <!-- Desktop Left Direction Sidebar -->
              <aside class="flex flex-col gap-3" aria-label="All timetable directions">
              <div class="bf-glass-card flex flex-col gap-3 rounded-[16px] border border-[#D5E3E4] px-5 py-[18px]">
                <div class="flex items-center gap-[10px]">
                  <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-teal-50 text-[#0F766E]">
                    <ion-icon name="git-branch-outline" class="text-[20px]" />
                  </span>
                  <div class="min-w-0 flex-1">
                    <p class="text-[10px] font-bold text-[#0F766E]">{{ lang.t().home.group1Eyebrow }}</p>
                    <p class="text-[18px] font-bold leading-snug text-[#0B3B3C]">
                      {{ lang.t().home.group1Title }}
                    </p>
                  </div>
                </div>
                <div class="h-px w-full bg-[#D5E3E4]"></div>
                @for (item of group1Directions; track item.id) {
                  <a
                    [routerLink]="['/routes', item.slug]"
                    class="flex items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-[14px] no-underline transition"
                    [class]="
                      directionRecord()?.id === item.id
                        ? routeTheme(item.id).pillBgClass + ' ' + routeTheme(item.id).pillTextClass + ' font-bold'
                        : 'font-medium text-[#142429] hover:bg-slate-50'
                    "
                  >
                    <span>{{ lang.pick(item.direction_label_en, item.direction_label_ml) }}</span>
                    <ion-icon name="chevron-forward-outline" class="text-[16px]" />
                  </a>
                }
              </div>

              <div class="bf-glass-card flex flex-col gap-3 rounded-[16px] border border-[#D5E3E4] px-5 py-[18px]">
                <div class="flex items-center gap-[10px]">
                  <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-orange-50 text-[#EA580C]">
                    <ion-icon name="swap-horizontal-outline" class="text-[20px]" />
                  </span>
                  <div class="min-w-0 flex-1">
                    <p class="text-[10px] font-bold text-[#EA580C]">{{ lang.t().home.group2Eyebrow }}</p>
                    <p class="text-[18px] font-bold leading-snug text-[#0B3B3C]">
                      {{ lang.t().home.group2Title }}
                    </p>
                  </div>
                </div>
                <div class="h-px w-full bg-[#D5E3E4]"></div>
                @for (item of group2Directions; track item.id) {
                  <a
                    [routerLink]="['/routes', item.slug]"
                    class="flex items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-[14px] no-underline transition"
                    [class]="
                      directionRecord()?.id === item.id
                        ? routeTheme(item.id).pillBgClass + ' ' + routeTheme(item.id).pillTextClass + ' font-bold'
                        : 'font-medium text-[#142429] hover:bg-slate-50'
                    "
                  >
                    <span>{{ lang.pick(item.direction_label_en, item.direction_label_ml) }}</span>
                    <ion-icon name="chevron-forward-outline" class="text-[16px]" />
                  </a>
                }
              </div>
              </aside>
            }

            <!-- Right Main Timetable Area -->
            <section class="min-w-0 space-y-4">
              @if (viewMode.isMobileView()) {
                <!-- Dedicated Mobile 4-Direction Scroll Switcher -->
                <nav aria-label="Direction switcher" class="flex gap-2 overflow-x-auto pb-1">
                  @for (item of fixedDirections; track item.id) {
                    <a
                      [routerLink]="['/routes', item.slug]"
                      class="shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold no-underline transition"
                      [class]="
                        directionRecord()?.id === item.id
                          ? routeTheme(item.id).badgeBgClass + ' border-transparent text-white shadow-xs'
                          : 'border-[#D5E3E4] bg-white text-[#142429]'
                      "
                    >
                      {{ lang.pick(item.direction_label_en, item.direction_label_ml) }}
                    </a>
                  }
                </nav>
              }

              @if (directionRecord(); as dir) {
                <a
                  routerLink="/"
                  class="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0F766E] no-underline hover:underline"
                >
                  <ion-icon name="chevron-back-outline" class="text-[15px]" />
                  <span>{{ lang.t().nav.timetables }}</span>
                </a>

                <!-- Distinct Route-Colored Header Card -->
                <header
                  class="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-gradient-to-r px-5 py-4 text-white shadow-md"
                  [class]="routeTheme(dir.id).topBarClass"
                >
                  <div class="flex items-center gap-3.5">
                    <img
                      src="assets/images/bus-card.jpg"
                      alt=""
                      class="h-12 w-[88px] shrink-0 rounded-[12px] border border-white/40 bg-white/95 object-cover shadow-xs sm:h-14 sm:w-[104px]"
                    />
                    <div>
                      <p class="text-[10px] font-bold uppercase tracking-wider text-white/80">
                        {{ lang.t().nav.timetables }}
                      </p>
                      <h1 class="text-[20px] font-bold leading-tight text-white sm:text-[26px]">
                        {{ lang.pick(dir.direction_label_en, dir.direction_label_ml) }}
                      </h1>
                    </div>
                  </div>
                  <div class="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      (click)="favorites.toggleRoute(dir.id)"
                      [attr.aria-label]="favorites.isFavoriteRoute(dir.id) ? lang.t().favorites.unpinRoute : lang.t().favorites.pinRoute"
                      class="bf-no-print inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white transition hover:bg-white/25"
                    >
                      <ion-icon
                        [name]="favorites.isFavoriteRoute(dir.id) ? 'star' : 'star-outline'"
                        class="text-[17px]"
                        [class]="favorites.isFavoriteRoute(dir.id) ? 'text-amber-300' : 'text-white'"
                      />
                    </button>
                    <span class="rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
                      {{ filteredSchedules().length }} {{ lang.t().home.entriesCountLabel }}
                    </span>
                  </div>
                </header>

                <!-- Next Bus Live Highlight Card -->
                @if (nextBus(); as nb) {
                  <button
                    type="button"
                    (click)="selectedSchedule.set(nb.schedule)"
                    class="flex w-full items-center justify-between gap-3 rounded-[16px] bg-gradient-to-r from-[#0B3B3C] via-[#0F5E5B] to-[#0F766E] p-4 text-left text-white shadow-md transition hover:brightness-105"
                  >
                    <div class="flex min-w-0 flex-1 items-center gap-3">
                      <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#EA580C] text-white shadow-xs">
                        <ion-icon name="time-outline" class="text-[20px]" />
                      </span>
                      <div class="min-w-0 flex-1">
                        <p class="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                          {{ nb.isTomorrow ? lang.t().nextBus.tomorrowBadge : lang.t().nextBus.badgeLabel }}
                        </p>
                        <p class="truncate text-[16px] font-bold text-white">
                          {{ lang.pick(nb.schedule.bus_name_en, nb.schedule.bus_name_ml) || nb.schedule.raw_poster_text }}
                        </p>
                        <p class="text-[12px] font-semibold text-teal-100">
                          {{ nextBusCountdown(nb) }}
                        </p>
                      </div>
                    </div>
                    <span class="bf-time shrink-0 rounded-[12px] bg-white px-3.5 py-2 text-[22px] font-extrabold text-[#0B3B3C] shadow-xs">
                      {{ displayTime(nb.schedule) }}
                    </span>
                  </button>
                }

                <!-- Search & Time-of-Day Filter Bar -->
                <div class="bf-glass-card space-y-3 rounded-[16px] border border-[#D5E3E4] p-3.5">
                  <div class="flex items-center gap-2.5 rounded-[10px] border border-[#D5E3E4] bg-white px-3 py-2">
                    <ion-icon name="search-outline" class="text-[18px] text-[#EA580C]" />
                    <input
                      type="text"
                      [ngModel]="searchQuery()"
                      (ngModelChange)="searchQuery.set($event)"
                      [placeholder]="lang.t().route.searchPlaceholder"
                      class="min-w-0 flex-1 border-0 bg-transparent text-sm text-[#142429] placeholder-[#4B6066] outline-none"
                    />
                  </div>

                  <div class="flex flex-wrap gap-2">
                    @for (period of visiblePeriodOptions(); track period.key) {
                      <button
                        type="button"
                        (click)="selectedPeriod.set(period.key)"
                        class="inline-flex min-h-[34px] items-center rounded-full border px-3.5 py-1.5 text-xs font-bold transition"
                        [class]="
                          selectedPeriod() === period.key
                            ? period.key === 'unclear'
                              ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
                              : 'border-[#0F766E] bg-[#0F766E] text-white shadow-xs'
                            : 'border-[#D5E3E4] bg-white text-[#142429] hover:border-[#0F766E]'
                        "
                      >
                        {{ getPeriodLabel(period.key) }}
                      </button>
                    }
                  </div>

                  <!-- Route Share (WhatsApp) & Print/PDF Actions -->
                  <div class="bf-no-print flex flex-wrap items-center gap-2 border-t border-[#E6EFF0] pt-2.5">
                    <button
                      type="button"
                      (click)="shareFilteredRoute()"
                      [disabled]="filteredSchedules().length === 0"
                      class="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3.5 py-1.5 text-xs font-bold text-[#15803D] transition hover:bg-green-100 disabled:opacity-50"
                    >
                      <ion-icon name="logo-whatsapp" class="text-[15px]" />
                      <span>{{ lang.t().routeActions.shareRouteWhatsApp }}</span>
                    </button>
                    <button
                      type="button"
                      (click)="printRoute()"
                      [disabled]="filteredSchedules().length === 0"
                      class="inline-flex items-center gap-1.5 rounded-full border border-[#D5E3E4] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0B3B3C] transition hover:border-[#0F766E] disabled:opacity-50"
                    >
                      <ion-icon name="print-outline" class="text-[15px]" />
                      <span>{{ lang.t().routeActions.printPdf }}</span>
                    </button>
                    <button
                      type="button"
                      (click)="reportRouteChange()"
                      class="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-bold text-[#C2410C] transition hover:bg-orange-100"
                    >
                      <ion-icon name="time-outline" class="text-[15px]" />
                      <span>{{ lang.t().feedback.reportShort }}</span>
                    </button>
                  </div>

                  @if (hasUnclearSchedules()) {
                    <div class="flex items-center justify-between border-t border-[#D5E3E4] pt-2.5">
                      <span class="text-xs font-medium text-[#4B6066]">
                        {{ lang.t().route.showUnclearToggle }}
                      </span>
                      <ion-toggle
                        [checked]="showUnclear()"
                        (ionChange)="showUnclear.set($event.detail.checked)"
                        aria-label="Show flagged unclear entries"
                      />
                    </div>
                  }
                </div>

                <!-- Departures List -->
                <div class="space-y-2.5">
                  @if (viewMode.isDesktopView()) {
                    <div class="grid grid-cols-[200px_96px_1fr_auto] items-center gap-4 rounded-[10px] border border-[#D5E3E4] bg-white/90 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#0B3B3C]">
                      <span>Bus</span>
                      <span>{{ lang.t().route.departureTime }}</span>
                      <span>{{ lang.t().route.busName }}</span>
                      <span>{{ lang.t().route.details }}</span>
                    </div>
                  }

                  @if (loading()) {
                    <div class="space-y-2.5" aria-busy="true">
                      @for (n of [1, 2, 3, 4]; track n) {
                        <div class="rounded-[14px] border border-[#D5E3E4] bg-white p-4">
                          <div class="flex items-center gap-4">
                            <div class="h-11 w-20 rounded-[10px] bg-slate-200"></div>
                            <div class="flex-1 space-y-2">
                              <div class="h-4 w-40 rounded bg-slate-200"></div>
                              <div class="h-3 w-24 rounded bg-slate-100"></div>
                            </div>
                          </div>
                        </div>
                      }
                    </div>
                  } @else if (loadError()) {
                    <div class="rounded-[14px] border border-rose-200 bg-rose-50 p-6 text-center">
                      <p class="text-sm font-medium text-rose-900">{{ loadError() }}</p>
                      <ion-button size="small" fill="outline" class="mt-3" (click)="loadSchedules()">
                        <ion-icon slot="start" name="refresh-outline" />
                        {{ lang.t().route.retry }}
                      </ion-button>
                    </div>
                  } @else if (schedules().length === 0) {
                    <div class="rounded-[14px] border border-[#D5E3E4] bg-white px-5 py-6">
                      <div class="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-teal-50 text-[#0F766E]">
                        <ion-icon name="bus-outline" class="text-[20px]" />
                      </div>
                      <h2 class="mt-3 text-[18px] font-bold text-[#0B3B3C]">
                        {{ lang.t().route.noEntriesTitle }}
                      </h2>
                      <p class="mt-1 text-[13px] text-[#4B6066]">
                        {{ lang.t().route.noEntriesBody }}
                      </p>
                    </div>
                  } @else if (filteredSchedules().length === 0) {
                    <div class="rounded-[14px] border border-[#D5E3E4] bg-white p-8 text-center">
                      <p class="text-sm text-[#4B6066]">{{ lang.t().route.noFilteredMatches }}</p>
                      <ion-button size="small" fill="outline" color="secondary" class="mt-3" (click)="resetFilters()">
                        {{ lang.t().route.resetFilters }}
                      </ion-button>
                    </div>
                  } @else {
                    <div class="space-y-2.5">
                      @for (item of filteredSchedules(); track item.id) {
                        @if (viewMode.isMobileView()) {
                          <!-- DEDICATED MOBILE TIMETABLE CARD -->
                          <article
                            (click)="selectedSchedule.set(item)"
                            class="bf-glass-card cursor-pointer rounded-[16px] border p-3 transition active:scale-[0.99]"
                            [class]="
                              nextBus()?.schedule?.id === item.id
                                ? 'border-[#EA580C] bg-orange-50/40 ring-2 ring-[#EA580C]/45'
                                : item.verification_status === 'unclear'
                                  ? 'border-rose-300 bg-rose-50/30'
                                  : 'border-[#D5E3E4]'
                            "
                          >
                            <div class="flex items-center justify-between gap-2.5">
                              <app-bus-photo-badge
                                [busName]="lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text"
                                [ringClass]="operatorRing(item.bus_name_en || item.raw_poster_text)"
                                size="md"
                              />

                              <div class="flex flex-col items-end gap-2">
                                <div
                                  class="bf-time inline-flex whitespace-nowrap items-center justify-center rounded-[10px] bg-gradient-to-br px-3 py-1.5 text-[16px] font-extrabold text-white shadow-xs"
                                  [class]="timeGradient(item.departure_time)"
                                >
                                  {{ displayTime(item) }}
                                </div>

                                <button
                                  type="button"
                                  (click)="shareSchedule($event, item)"
                                  [attr.aria-label]="lang.t().route.shareWhatsApp"
                                  class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-green-200 bg-green-50 text-[#16A34A] transition hover:bg-green-100"
                                >
                                  <ion-icon name="logo-whatsapp" class="text-base" />
                                </button>
                              </div>
                            </div>

                            <div class="mt-2.5 flex items-center justify-between gap-2 border-t border-[#E6EFF0] pt-2">
                              <div class="min-w-0 flex-1">
                                @if (nextBus(); as nb) {
                                  @if (nb.schedule.id === item.id) {
                                    <span class="mb-1 inline-flex items-center gap-1 rounded-full bg-[#EA580C] px-2 py-0.5 text-[10px] font-bold text-white">
                                      <ion-icon name="time-outline" class="text-[11px]" />
                                      {{ nextBusCountdown(nb) }}
                                    </span>
                                  }
                                }
                                <div class="flex flex-wrap items-baseline gap-x-2">
                                  <h3 class="text-[15px] font-bold text-[#142429]">
                                    {{ lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text }}
                                  </h3>
                                  @if (item.bus_name_en && item.bus_name_ml) {
                                    <span class="text-[11px] font-medium text-[#4B6066]">
                                      {{ lang.language() === 'ml' ? item.bus_name_en : item.bus_name_ml }}
                                    </span>
                                  }
                                </div>
                                @if (item.service_note_en || item.service_note_ml) {
                                  <span
                                    class="mt-1 inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                                    [class]="routeTheme(dir.id).pillBgClass + ' ' + routeTheme(dir.id).pillTextClass"
                                  >
                                    <ion-icon name="location-outline" class="shrink-0 text-xs" />
                                    <span class="truncate">{{ lang.pick(item.service_note_en, item.service_note_ml) }}</span>
                                  </span>
                                }
                                @if (item.verification_status !== 'verified') {
                                  <div class="mt-1.5 flex flex-wrap items-center gap-2">
                                    <app-verification-badge [status]="item.verification_status" />
                                    @if (item.verification_status === 'unclear') {
                                      <span class="flex items-center gap-1 text-xs text-rose-800">
                                        <ion-icon name="warning-outline" />
                                        {{ lang.pick(item.unclear_reason_en, item.unclear_reason_ml) }}
                                      </span>
                                    }
                                  </div>
                                }
                              </div>
                              <ion-icon name="chevron-forward-outline" class="shrink-0 text-[16px] text-[#4B6066]" />
                            </div>
                          </article>
                        } @else {
                          <!-- DEDICATED PC TIMETABLE ROW -->
                          <article
                            (click)="selectedSchedule.set(item)"
                            class="bf-glass-card flex cursor-pointer items-center justify-between gap-4 rounded-[14px] border px-4 py-3 transition hover:-translate-y-0.5 hover:border-[#0F766E]"
                            [class]="
                              nextBus()?.schedule?.id === item.id
                                ? 'border-[#EA580C] bg-orange-50/40 ring-2 ring-[#EA580C]/45'
                                : item.verification_status === 'unclear'
                                  ? 'border-rose-300 bg-rose-50/30'
                                  : 'border-[#D5E3E4]'
                            "
                          >
                            <div class="flex min-w-0 flex-1 items-center gap-4">
                              <app-bus-photo-badge
                                [busName]="lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text"
                                [ringClass]="operatorRing(item.bus_name_en || item.raw_poster_text)"
                                size="md"
                              />

                              <div
                                class="bf-time inline-flex min-h-[48px] min-w-[100px] shrink-0 whitespace-nowrap items-center justify-center rounded-[11px] bg-gradient-to-br px-2.5 py-1.5 text-[15px] font-extrabold text-white shadow-xs"
                                [class]="timeGradient(item.departure_time)"
                              >
                                {{ displayTime(item) }}
                              </div>

                              <div class="min-w-0 flex-1">
                                @if (nextBus(); as nb) {
                                  @if (nb.schedule.id === item.id) {
                                    <span class="mb-1 inline-flex items-center gap-1 rounded-full bg-[#EA580C] px-2.5 py-0.5 text-[10px] font-bold text-white">
                                      <ion-icon name="time-outline" class="text-[11px]" />
                                      {{ lang.t().nextBus.badgeLabel }} · {{ nextBusCountdown(nb) }}
                                    </span>
                                  }
                                }
                                <h3 class="truncate text-[16px] font-bold text-[#142429]">
                                  {{ lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text }}
                                </h3>
                                @if (item.bus_name_en && item.bus_name_ml) {
                                  <p class="truncate text-[11px] font-medium text-[#4B6066]">
                                    {{ lang.language() === 'ml' ? item.bus_name_en : item.bus_name_ml }}
                                  </p>
                                }
                                @if (item.service_note_en || item.service_note_ml) {
                                  <span
                                    class="mt-1 inline-flex max-w-full items-center gap-1 truncate rounded-full px-2 py-0.5 text-[11px] font-semibold"
                                    [class]="routeTheme(dir.id).pillBgClass + ' ' + routeTheme(dir.id).pillTextClass"
                                  >
                                    <ion-icon name="location-outline" class="shrink-0 text-xs" />
                                    <span class="truncate">{{ lang.pick(item.service_note_en, item.service_note_ml) }}</span>
                                  </span>
                                }
                                @if (item.verification_status !== 'verified') {
                                  <div class="mt-1.5 flex flex-wrap items-center gap-2">
                                    <app-verification-badge [status]="item.verification_status" />
                                    @if (item.verification_status === 'unclear') {
                                      <span class="flex items-center gap-1 text-xs text-rose-800">
                                        <ion-icon name="warning-outline" />
                                        {{ lang.pick(item.unclear_reason_en, item.unclear_reason_ml) }}
                                      </span>
                                    }
                                  </div>
                                }
                              </div>
                            </div>

                            <div class="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                (click)="shareSchedule($event, item)"
                                [attr.aria-label]="lang.t().route.shareWhatsApp"
                                class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-green-200 bg-green-50 text-[#16A34A] transition hover:bg-green-100"
                              >
                                <ion-icon name="logo-whatsapp" class="text-lg" />
                              </button>
                              <ion-icon name="chevron-forward-outline" class="text-[17px] text-[#4B6066]" />
                            </div>
                          </article>
                        }
                      }
                    </div>
                  }
                </div>
              }
            </section>
          </div>
        </main>

        <app-page-footer />
      </div>
    </ion-content>

    <app-bus-detail-modal
      [isOpen]="selectedSchedule() !== null"
      [schedule]="selectedSchedule()"
      [direction]="directionRecord()"
      [source]="sourceRecord()"
      (closed)="selectedSchedule.set(null)"
    />

    <app-mobile-nav />
  `,
})
export class RouteTimetablePage implements OnInit {
  readonly lang = inject(LanguageService);
  readonly viewMode = inject(ViewModeService);
  readonly favorites = inject(FavoritesService);
  private readonly supabase = inject(SupabaseService);
  private readonly whatsapp = inject(WhatsAppShareService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ngZone = inject(NgZone);

  readonly now = signal<Date>(new Date());
  readonly fixedDirections = FIXED_DIRECTIONS;
  readonly group1Directions = FIXED_DIRECTIONS.filter((d) => d.route_group_id === 'poster_1_group');
  readonly group2Directions = FIXED_DIRECTIONS.filter((d) => d.route_group_id === 'poster_2_group');

  readonly loading = signal<boolean>(false);
  readonly loadError = signal<string | null>(null);
  readonly sources = signal<Record<SourceId, ScheduleSource>>(FIXED_SOURCES);
  readonly directionRecord = signal<RouteDirection | null>(null);
  readonly schedules = signal<BusSchedule[]>([]);
  readonly searchQuery = signal<string>('');
  readonly selectedPeriod = signal<TimePeriodFilter>('all');
  readonly showUnclear = signal<boolean>(true);
  readonly selectedSchedule = signal<BusSchedule | null>(null);

  readonly hasUnclearSchedules = computed(() =>
    this.schedules().some((s) => s.verification_status === 'unclear')
  );

  readonly visiblePeriodOptions = computed<{ key: TimePeriodFilter }[]>(() => {
    const base: { key: TimePeriodFilter }[] = [
      { key: 'all' },
      { key: 'morning' },
      { key: 'afternoon' },
      { key: 'evening' },
      { key: 'night' },
    ];
    return this.hasUnclearSchedules() ? [...base, { key: 'unclear' }] : base;
  });

  readonly sourceRecord = computed<ScheduleSource | null>(() => {
    const dir = this.directionRecord();
    if (!dir) return null;
    return this.sources()[dir.source_id] ?? null;
  });

  readonly nextBus = computed<NextBusMatch | null>(() =>
    findNextBus(this.schedules(), this.now())
  );

  readonly filteredSchedules = computed<BusSchedule[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const period = this.selectedPeriod();
    const includeUnclear = this.showUnclear();

    return this.schedules().filter((item) => {
      if (!includeUnclear && item.verification_status === 'unclear') {
        return false;
      }

      if (period === 'unclear' && item.verification_status !== 'unclear') {
        return false;
      }

      if (period !== 'all' && period !== 'unclear') {
        if (!item.departure_time) return false;
        const hour = Number(item.departure_time.split(':')[0]);
        if (Number.isNaN(hour)) return false;
        if (period === 'morning' && (hour < 4 || hour >= 12)) return false;
        if (period === 'afternoon' && (hour < 12 || hour >= 16)) return false;
        if (period === 'evening' && (hour < 16 || hour >= 20)) return false;
        if (period === 'night' && hour >= 4 && hour < 20) return false;
      }

      if (!query) return true;
      const haystack = [
        item.bus_name_en,
        item.bus_name_ml,
        item.raw_time_text,
        item.raw_poster_text,
        item.service_note_en,
        item.service_note_ml,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  });

  constructor() {
    addIcons({
      busOutline,
      chevronBackOutline,
      chevronForwardOutline,
      gitBranchOutline,
      locationOutline,
      logoWhatsapp,
      printOutline,
      refreshOutline,
      searchOutline,
      star,
      starOutline,
      swapHorizontalOutline,
      timeOutline,
      warningOutline,
    });

    if (typeof window !== 'undefined') {
      this.ngZone.runOutsideAngular(() => {
        const timer = window.setInterval(() => {
          this.ngZone.run(() => this.now.set(new Date()));
        }, 30000);
        this.destroyRef.onDestroy(() => window.clearInterval(timer));
      });
    }
  }

  async ngOnInit(): Promise<void> {
    this.activatedRoute.paramMap.subscribe(async (params) => {
      const slug = params.get('slug');
      const matched = FIXED_DIRECTIONS.find((d) => d.slug === slug);
      if (!matched) {
        await this.router.navigateByUrl('/');
        return;
      }
      this.directionRecord.set(matched);
      await this.loadSchedules();
    });
  }

  async loadSchedules(): Promise<void> {
    const current = this.directionRecord();
    if (!current) {
      this.schedules.set([]);
      return;
    }

    this.loading.set(true);
    this.loadError.set(null);
    try {
      const [sources, schedules] = await Promise.all([
        this.supabase.fetchSources(),
        this.supabase.fetchActiveSchedules(current.id),
      ]);
      this.sources.set(sources);
      this.schedules.set(schedules);
    } catch (err) {
      this.loadError.set(err instanceof Error ? err.message : this.lang.t().route.loadError);
    } finally {
      this.loading.set(false);
    }
  }

  shareSchedule(event: Event, item: BusSchedule): void {
    event.stopPropagation();
    this.whatsapp.shareSchedule(
      item,
      this.directionRecord(),
      this.sourceRecord(),
      this.lang.language()
    );
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedPeriod.set('all');
    this.showUnclear.set(true);
  }

  routeTheme(directionId: RouteDirectionId) {
    return getRouteTheme(directionId);
  }

  timeGradient(departureTime: string | null): string {
    return getTimeBadgeGradient(departureTime);
  }

  displayTime(item: BusSchedule): string {
    return formatTimeAmPm(item.departure_time, item.raw_time_text);
  }

  operatorRing(busName: string): string {
    return getOperatorRingClass(busName);
  }

  getPeriodChipColor(key: TimePeriodFilter): string {
    if (this.selectedPeriod() !== key) return 'medium';
    switch (key) {
      case 'afternoon':
        return 'secondary';
      case 'unclear':
        return 'danger';
      default:
        return 'primary';
    }
  }

  getPeriodLabel(key: TimePeriodFilter): string {
    switch (key) {
      case 'all':
        return this.lang.t().route.allPeriods;
      case 'morning':
        return this.lang.t().route.morning;
      case 'afternoon':
        return this.lang.t().route.afternoon;
      case 'evening':
        return this.lang.t().route.evening;
      case 'night':
        return this.lang.t().route.night;
      case 'unclear':
        return this.lang.t().route.unclearOnly;
    }
  }

  nextBusCountdown(match: NextBusMatch): string {
    return formatCountdown(match.minutesUntil, this.lang.language(), match.isTomorrow);
  }

  shareFilteredRoute(): void {
    const dir = this.directionRecord();
    if (!dir) return;
    this.whatsapp.shareRouteTimetable(
      this.filteredSchedules(),
      dir,
      this.getPeriodLabel(this.selectedPeriod()),
      this.lang.language()
    );
  }

  printRoute(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  reportRouteChange(): void {
    this.whatsapp.reportTimingChange(null, this.directionRecord(), this.lang.language());
  }
}
