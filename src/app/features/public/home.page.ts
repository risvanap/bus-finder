import { Component, DestroyRef, NgZone, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  chevronForwardOutline,
  closeCircleOutline,
  gitBranchOutline,
  qrCodeOutline,
  searchOutline,
  star,
  starOutline,
  swapHorizontalOutline,
  timeOutline,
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
import { InstallPromptComponent } from '../../shared/components/install-prompt.component';
import { MobileNavComponent } from '../../shared/components/mobile-nav.component';
import { PageFooterComponent } from '../../shared/components/page-footer.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    IonContent,
    IonIcon,
    IonSpinner,
    PageHeaderComponent,
    PageFooterComponent,
    BusDetailModalComponent,
    BusPhotoBadgeComponent,
    InstallPromptComponent,
    MobileNavComponent,
  ],
  template: `
    <app-page-header />

    <ion-content>
      <app-install-prompt />
      @if (viewMode.isMobileView()) {
        <!-- DEDICATED MOBILE APP HOME VIEW -->
        <div class="flex min-h-full w-full max-w-full min-w-0 flex-col overflow-x-hidden">
          <!-- Mobile Top Bus Visual Showcase (100% unobstructed BISMILLAH bus on all phones) -->
          <section class="w-full min-w-0 px-4 pt-3.5">
            <div class="w-full overflow-hidden rounded-[20px] border border-[#D5E3E4] bg-[#0B3B3C] shadow-md">
              <div class="relative aspect-[16/9] w-full overflow-hidden bg-[#0B3B3C]">
                <img
                  src="assets/images/bus-hero-bg.jpg?v=2"
                  alt="BISMILLAH Bus — വണ്ടൂർ | കാരാട് സ്കൂൾ പടി"
                  class="block h-full w-full object-cover object-center"
                />
              </div>
              <div class="bg-gradient-to-r from-[#0B3B3C] to-[#0F5257] px-4 py-3 text-white">
                <span class="mb-1 inline-flex w-fit items-center rounded-full bg-[#EA580C] px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-white shadow-xs">
                  {{ lang.t().home.heroEyebrow }}
                </span>
                <h1 class="m-0 text-[18px] font-bold leading-[1.3] text-white sm:text-[20px]">
                  {{ lang.t().home.welcomeMalayalam }}
                </h1>
                <p class="mt-0.5 text-[11px] font-medium text-teal-100 sm:text-[12px]">
                  {{ lang.t().home.heroTitle }}
                </p>
              </div>
            </div>
          </section>

          <!-- Mobile Sticky-style Search Card -->
          <section class="w-full min-w-0 px-4 pt-3.5">
            <form
              (ngSubmit)="focusSearchResults()"
              class="flex w-full min-w-0 items-center gap-2 rounded-[14px] border border-[#D5E3E4] bg-white py-1.5 pl-3 pr-1.5 shadow-sm"
            >
              <ion-icon name="search-outline" class="shrink-0 text-[18px] text-[#0F766E]" />
              <input
                type="text"
                name="mobileHeroSearch"
                [ngModel]="heroSearch()"
                (ngModelChange)="heroSearch.set($event)"
                [placeholder]="lang.t().home.heroSearchPlaceholder"
                class="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-[#142429] placeholder-[#4B6066] outline-none"
              />
              @if (heroSearch().trim()) {
                <button
                  type="button"
                  (click)="heroSearch.set('')"
                  aria-label="Clear search"
                  class="inline-flex items-center justify-center text-slate-400 hover:text-slate-600"
                >
                  <ion-icon name="close-circle-outline" class="text-lg" />
                </button>
              }
              <button
                type="submit"
                class="shrink-0 rounded-[10px] bg-[#EA580C] px-3.5 py-2.5 text-[12px] font-bold leading-none text-white shadow-xs"
              >
                {{ lang.t().home.searchButton }}
              </button>
            </form>
          </section>

          <!-- Mobile Search Results -->
          @if (heroSearch().trim()) {
            <section id="search-results-panel" class="w-full min-w-0 px-4 pt-4">
              <div class="bf-glass-card w-full min-w-0 rounded-[16px] border border-[#D5E3E4] p-3.5">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="text-[14px] font-bold text-[#0B3B3C]">
                    {{ lang.t().home.heroSearchResultsTitle }} ({{ searchMatches().length }})
                  </h2>
                  <button
                    type="button"
                    (click)="heroSearch.set('')"
                    class="rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-[#EA580C]"
                  >
                    {{ lang.t().home.clearSearch }}
                  </button>
                </div>

                @if (searchMatches().length === 0) {
                  <p class="mt-2.5 text-xs text-[#4B6066]">{{ lang.t().home.heroSearchEmpty }}</p>
                } @else {
                  <div class="mt-3 space-y-2.5">
                    @for (item of searchMatches(); track item.id) {
                      <button
                        type="button"
                        (click)="selectedModalSchedule.set(item)"
                        class="flex w-full items-center justify-between gap-2.5 rounded-[13px] border border-[#D5E3E4] bg-white p-2.5 text-left transition active:scale-[0.99]"
                      >
                        <div class="flex min-w-0 flex-1 items-center gap-2.5">
                          <app-bus-photo-badge
                            [busName]="lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text"
                            [ringClass]="operatorRing(item.bus_name_en || item.raw_poster_text)"
                            size="md"
                          />
                          <div class="min-w-0 flex-1 space-y-1">
                            <span
                              class="bf-time inline-block rounded-[7px] bg-gradient-to-br px-2 py-0.5 text-xs font-bold text-white"
                              [class]="timeGradient(item.departure_time)"
                            >
                              {{ displayTime(item) }}
                            </span>
                            <p class="truncate text-[13px] font-bold text-[#142429]">
                              {{ lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text }}
                            </p>
                            <span
                              class="inline-block max-w-full truncate rounded-full px-2 py-0.5 text-[10px] font-semibold"
                              [class]="routeTheme(item.route_direction_id).pillBgClass + ' ' + routeTheme(item.route_direction_id).pillTextClass"
                            >
                              {{ directionLabel(item.route_direction_id) }}
                            </span>
                          </div>
                        </div>
                        <ion-icon name="chevron-forward-outline" class="shrink-0 text-base text-[#4B6066]" />
                      </button>
                    }
                  </div>
                }
              </div>
            </section>
          }

          <!-- Mobile Favorites Section -->
          @if (favorites.hasAnyFavorite()) {
            <section class="w-full min-w-0 px-4 pt-4">
              <div class="bf-glass-card space-y-2.5 rounded-[16px] border border-amber-200 bg-amber-50/45 p-3.5">
                <div class="flex items-center gap-1.5">
                  <ion-icon name="star" class="text-[16px] text-amber-500" />
                  <h2 class="text-[14px] font-bold text-[#0B3B3C]">
                    {{ lang.t().favorites.sectionTitle }}
                  </h2>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  @for (routeId of favorites.favoriteRoutes(); track routeId) {
                    <a
                      [routerLink]="['/routes', routeSlug(routeId)]"
                      class="inline-flex items-center gap-1 rounded-full border border-[#0F766E]/30 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0F766E] no-underline"
                    >
                      <ion-icon name="star" class="text-[11px] text-amber-500" />
                      <span>{{ directionLabel(routeId) }}</span>
                    </a>
                  }
                  @for (bus of favorites.favoriteBuses(); track bus) {
                    <a
                      [routerLink]="['/buses', bus]"
                      class="inline-flex items-center gap-1 rounded-full border border-[#EA580C]/30 bg-white px-2.5 py-1 text-[11px] font-bold text-[#C2410C] no-underline"
                    >
                      <span>{{ bus }}</span>
                    </a>
                  }
                </div>
              </div>
            </section>
          }

          <!-- Mobile Next Bus Departures -->
          @if (nextBusesByDirection().length > 0) {
            <section class="w-full min-w-0 px-4 pt-4">
              <div class="mb-2 flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <ion-icon name="time-outline" class="text-[16px] text-[#EA580C]" />
                  <h2 class="text-[14px] font-bold text-[#0B3B3C]">
                    {{ lang.t().nextBus.sectionTitle }}
                  </h2>
                </div>
                <span class="truncate text-[10px] font-medium text-[#4B6066]">
                  {{ lang.t().nextBus.sectionSubtitle }}
                </span>
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                @for (entry of nextBusesByDirection(); track entry.direction.id) {
                  <button
                    type="button"
                    (click)="selectedModalSchedule.set(entry.match.schedule)"
                    class="bf-glass-card flex min-w-0 flex-col items-start gap-1.5 rounded-[14px] border border-[#D5E3E4] p-3 text-left transition active:scale-[0.98]"
                  >
                    <span
                      class="max-w-full rounded-full px-2 py-0.5 text-[10px] font-bold leading-snug"
                      [class]="routeTheme(entry.direction.id).pillBgClass + ' ' + routeTheme(entry.direction.id).pillTextClass"
                    >
                      {{ lang.pick(entry.direction.direction_label_en, entry.direction.direction_label_ml) }}
                    </span>
                    <span class="bf-time text-[20px] font-extrabold leading-none text-[#0B3B3C]">
                      {{ displayTime(entry.match.schedule) }}
                    </span>
                    <p class="w-full truncate text-[12px] font-bold text-[#142429]">
                      {{ lang.pick(entry.match.schedule.bus_name_en, entry.match.schedule.bus_name_ml) || entry.match.schedule.raw_poster_text }}
                    </p>
                    <span
                      class="inline-flex max-w-full items-center gap-1 truncate rounded-full px-2 py-0.5 text-[9.5px] font-bold"
                      [class]="entry.match.isTomorrow ? 'bg-slate-100 text-slate-700' : 'bg-orange-50 text-[#EA580C]'"
                    >
                      {{ nextBusCountdown(entry.match) }}
                    </span>
                  </button>
                }
              </div>
            </section>
          }

          <!-- Mobile Route Directory (1-Column App Cards) -->
          <section class="w-full min-w-0 flex-1 space-y-4 px-4 pt-5">
            <div class="space-y-0.5">
              <p class="text-[10px] font-bold tracking-wider text-[#EA580C]">
                {{ lang.t().home.browseEyebrow }}
              </p>
              <h2 class="text-[20px] font-bold leading-tight text-[#0B3B3C]">
                {{ lang.t().home.chooseRouteTitle }}
              </h2>
            </div>

            @if (loading()) {
              <div class="flex items-center py-3 text-[#4B6066]">
                <ion-spinner name="crescent" class="mr-2" />
                <span class="text-xs">{{ lang.t().route.loading }}</span>
              </div>
            }

            <!-- Mobile Group 1 -->
            <article class="bf-glass-card relative w-full min-w-0 overflow-hidden rounded-[16px] border border-[#D5E3E4] p-4">
              <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0F766E] to-[#4338CA]"></div>
              <div class="flex items-center gap-2.5 pt-1">
                <span class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-teal-50 text-[#0F766E]">
                  <ion-icon name="git-branch-outline" class="text-[18px]" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="text-[9px] font-bold tracking-wider text-[#0F766E]">{{ lang.t().home.group1Eyebrow }}</p>
                  <h3 class="truncate text-[16px] font-bold text-[#0B3B3C]">{{ lang.t().home.group1Title }}</h3>
                </div>
              </div>
              <div class="mt-3 space-y-2">
                @for (dir of group1Directions(); track dir.id) {
                  <a
                    [routerLink]="['/routes', dir.slug]"
                    class="flex items-center justify-between gap-2.5 rounded-[12px] border border-[#D5E3E4] bg-white p-2.5 text-[13px] font-semibold text-[#142429] no-underline active:scale-[0.99]"
                  >
                    <div class="flex min-w-0 items-center gap-2.5">
                      <img
                        src="assets/images/bus-card.jpg"
                        alt=""
                        class="h-10 w-[72px] shrink-0 rounded-[9px] bg-[#F4F8F8] object-cover ring-2"
                        [class]="dir.id === 'towards_wandoor' ? 'ring-[#0F766E]/40' : 'ring-[#4338CA]/40'"
                      />
                      <span class="truncate">{{ lang.pick(dir.direction_label_en, dir.direction_label_ml) }}</span>
                    </div>
                    <div class="flex shrink-0 items-center gap-1.5">
                      <span
                        class="rounded-full px-2 py-0.5 text-[11px] font-bold"
                        [class]="routeTheme(dir.id).pillBgClass + ' ' + routeTheme(dir.id).pillTextClass"
                      >
                        {{ directionStats()[dir.id] }}
                      </span>
                      <ion-icon name="chevron-forward-outline" class="text-[15px] text-[#4B6066]" />
                    </div>
                  </a>
                }
              </div>
            </article>

            <!-- Mobile Group 2 -->
            <article class="bf-glass-card relative w-full min-w-0 overflow-hidden rounded-[16px] border border-[#D5E3E4] p-4">
              <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#EA580C] to-[#047857]"></div>
              <div class="flex items-center gap-2.5 pt-1">
                <span class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-orange-50 text-[#EA580C]">
                  <ion-icon name="swap-horizontal-outline" class="text-[18px]" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="text-[9px] font-bold tracking-wider text-[#EA580C]">{{ lang.t().home.group2Eyebrow }}</p>
                  <h3 class="truncate text-[16px] font-bold text-[#0B3B3C]">{{ lang.t().home.group2Title }}</h3>
                </div>
              </div>
              <div class="mt-3 space-y-2">
                @for (dir of group2Directions(); track dir.id) {
                  <a
                    [routerLink]="['/routes', dir.slug]"
                    class="flex items-center justify-between gap-2.5 rounded-[12px] border border-[#D5E3E4] bg-white p-2.5 text-[13px] font-semibold text-[#142429] no-underline active:scale-[0.99]"
                  >
                    <div class="flex min-w-0 items-center gap-2.5">
                      <img
                        src="assets/images/bus-card.jpg"
                        alt=""
                        class="h-10 w-[72px] shrink-0 rounded-[9px] bg-[#F4F8F8] object-cover ring-2"
                        [class]="dir.id === 'wandoor_to_palamadam' ? 'ring-[#C2410C]/40' : 'ring-[#047857]/40'"
                      />
                      <span class="truncate">{{ lang.pick(dir.direction_label_en, dir.direction_label_ml) }}</span>
                    </div>
                    <div class="flex shrink-0 items-center gap-1.5">
                      <span
                        class="rounded-full px-2 py-0.5 text-[11px] font-bold"
                        [class]="routeTheme(dir.id).pillBgClass + ' ' + routeTheme(dir.id).pillTextClass"
                      >
                        {{ directionStats()[dir.id] }}
                      </span>
                      <ion-icon name="chevron-forward-outline" class="text-[15px] text-[#4B6066]" />
                    </div>
                  </a>
                }
              </div>
            </article>
          </section>

          <!-- Mobile QR Code Poster Link (Home only) -->
          <section class="px-4 pt-3">
            <a
              routerLink="/qr-poster"
              class="bf-glass-card flex items-center justify-between gap-3 rounded-[14px] border border-[#D5E3E4] px-4 py-3 no-underline transition active:scale-[0.99]"
            >
              <div class="flex min-w-0 items-center gap-3">
                <span class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-teal-50 text-[#0F766E]">
                  <ion-icon name="qr-code-outline" class="text-[19px]" />
                </span>
                <div class="min-w-0">
                  <p class="truncate text-[13px] font-bold text-[#0B3B3C]">
                    {{ lang.t().qrPoster.pageTitle }}
                  </p>
                  <p class="truncate text-[11px] text-[#4B6066]">
                    {{ lang.t().qrPoster.subheadline }}
                  </p>
                </div>
              </div>
              <ion-icon name="chevron-forward-outline" class="shrink-0 text-[16px] text-[#4B6066]" />
            </a>
          </section>

          <div class="mt-4">
            <app-page-footer />
          </div>
        </div>
      } @else {
        <!-- DEDICATED PC WEBSITE HOME VIEW -->
        <div class="flex min-h-full flex-col">
          <!-- Full-Bleed PC Hero Background Framed to Show the Complete BISMILLAH Bus -->
          <section
            class="relative flex min-h-[450px] w-full items-center overflow-hidden bg-cover px-8 py-12 lg:min-h-[500px] lg:px-[72px] lg:py-14 xl:min-h-[520px]"
            style="background-image: linear-gradient(105deg, rgba(11, 59, 60, 0.88) 0%, rgba(11, 59, 60, 0.68) 38%, rgba(11, 59, 60, 0.14) 58%, rgba(11, 59, 60, 0.04) 100%), url('assets/images/bus-hero-bg.jpg'); background-position: center 66%;"
          >
            <div class="mx-auto flex w-full max-w-[1296px] flex-row items-center justify-between gap-6">
              <div class="flex w-full max-w-xl flex-col items-start gap-[14px]">
                <span class="inline-flex items-center gap-2 rounded-full bg-[#EA580C] px-3.5 py-1 text-[11px] font-bold tracking-wider text-white shadow-xs">
                  {{ lang.t().home.heroEyebrow }}
                </span>

                <h1 class="m-0 font-bold tracking-[-0.02em] text-white text-[36px] leading-[1.32] lg:text-[46px]">
                  {{ lang.t().home.welcomeMalayalam }}
                </h1>

                <p class="m-0 text-[19px] font-semibold leading-[1.44] text-amber-100 lg:text-[22px]">
                  {{ lang.t().home.heroTitle }}
                </p>

                <p class="m-0 max-w-lg text-[14px] font-normal leading-[1.5] text-teal-50/95">
                  {{ lang.t().home.heroSubtitle }}
                </p>

                <!-- Search Input + Vibrant #EA580C Button -->
                <form
                  (ngSubmit)="focusSearchResults()"
                  class="mt-1 flex w-full items-center gap-3 rounded-[14px] border border-white/30 bg-white/95 py-[8px] pl-[14px] pr-[8px] shadow-lg backdrop-blur-sm"
                >
                  <ion-icon name="search-outline" class="shrink-0 text-[20px] text-[#0F766E]" />
                  <input
                    type="text"
                    name="heroSearch"
                    [ngModel]="heroSearch()"
                    (ngModelChange)="heroSearch.set($event)"
                    [placeholder]="lang.t().home.heroSearchPlaceholder"
                    class="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-[#142429] placeholder-[#4B6066] outline-none"
                  />
                  @if (heroSearch().trim()) {
                    <button
                      type="button"
                      (click)="heroSearch.set('')"
                      aria-label="Clear search"
                      class="inline-flex items-center justify-center text-slate-400 hover:text-slate-600"
                    >
                      <ion-icon name="close-circle-outline" class="text-xl" />
                    </button>
                  }
                  <button
                    type="submit"
                    class="shrink-0 rounded-[10px] bg-[#EA580C] px-5 py-3 text-[13px] font-bold leading-none text-white shadow-xs transition hover:bg-[#C2410C]"
                  >
                    {{ lang.t().home.searchButton }}
                  </button>
                </form>
              </div>
            </div>
          </section>

          <!-- Search Results Panel -->
          @if (heroSearch().trim()) {
            <section id="search-results-panel" class="w-full px-8 pt-6 lg:px-[72px]">
              <div class="bf-glass-card mx-auto max-w-[1296px] rounded-[18px] border border-[#D5E3E4] p-5">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="text-[16px] font-bold text-[#0B3B3C]">
                    {{ lang.t().home.heroSearchResultsTitle }} ({{ searchMatches().length }})
                  </h2>
                  <button
                    type="button"
                    (click)="heroSearch.set('')"
                    class="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#EA580C] hover:bg-orange-100"
                  >
                    {{ lang.t().home.clearSearch }}
                  </button>
                </div>

                @if (searchMatches().length === 0) {
                  <p class="mt-3 text-sm text-[#4B6066]">{{ lang.t().home.heroSearchEmpty }}</p>
                } @else {
                  <div class="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-3">
                    @for (item of searchMatches(); track item.id) {
                      <button
                        type="button"
                        (click)="selectedModalSchedule.set(item)"
                        class="flex items-center justify-between gap-3 rounded-[14px] border border-[#D5E3E4] bg-white p-3 text-left transition hover:border-[#0F766E] hover:shadow-sm"
                      >
                        <div class="flex min-w-0 flex-1 items-center gap-3">
                          <app-bus-photo-badge
                            [busName]="lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text"
                            [ringClass]="operatorRing(item.bus_name_en || item.raw_poster_text)"
                            size="md"
                          />
                          <div class="min-w-0 flex-1 space-y-1">
                            <span
                              class="bf-time inline-block rounded-[8px] bg-gradient-to-br px-2 py-0.5 text-xs font-bold text-white"
                              [class]="timeGradient(item.departure_time)"
                            >
                              {{ displayTime(item) }}
                            </span>
                            <p class="truncate text-sm font-bold text-[#142429]">
                              {{ lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text }}
                            </p>
                            <span
                              class="inline-block max-w-full truncate rounded-full px-2 py-0.5 text-[11px] font-semibold"
                              [class]="routeTheme(item.route_direction_id).pillBgClass + ' ' + routeTheme(item.route_direction_id).pillTextClass"
                            >
                              {{ directionLabel(item.route_direction_id) }}
                            </span>
                          </div>
                        </div>
                        <ion-icon name="chevron-forward-outline" class="shrink-0 text-[#4B6066]" />
                      </button>
                    }
                  </div>
                }
              </div>
            </section>
          }

          <!-- PC Favorites Strip -->
          @if (favorites.hasAnyFavorite()) {
            <section class="w-full px-8 pt-6 lg:px-[72px]">
              <div class="mx-auto max-w-[1296px]">
                <div class="bf-glass-card flex flex-wrap items-center gap-3 rounded-[16px] border border-amber-200 bg-amber-50/50 px-5 py-3.5">
                  <span class="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#0B3B3C]">
                    <ion-icon name="star" class="text-[16px] text-amber-500" />
                    {{ lang.t().favorites.sectionTitle }}:
                  </span>
                  @for (routeId of favorites.favoriteRoutes(); track routeId) {
                    <a
                      [routerLink]="['/routes', routeSlug(routeId)]"
                      class="inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/30 bg-white px-3 py-1 text-xs font-bold text-[#0F766E] no-underline transition hover:border-[#0F766E]"
                    >
                      <ion-icon name="star" class="text-[12px] text-amber-500" />
                      <span>{{ directionLabel(routeId) }}</span>
                    </a>
                  }
                  @for (bus of favorites.favoriteBuses(); track bus) {
                    <a
                      [routerLink]="['/buses', bus]"
                      class="inline-flex items-center gap-1.5 rounded-full border border-[#EA580C]/30 bg-white px-3 py-1 text-xs font-bold text-[#C2410C] no-underline transition hover:border-[#EA580C]"
                    >
                      <span>{{ bus }}</span>
                    </a>
                  }
                </div>
              </div>
            </section>
          }

          <!-- PC Next Bus Departures Strip -->
          @if (nextBusesByDirection().length > 0) {
            <section class="w-full px-8 pt-7 lg:px-[72px]">
              <div class="mx-auto max-w-[1296px] space-y-3">
                <div class="flex items-center gap-2">
                  <span class="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-orange-50 text-[#EA580C]">
                    <ion-icon name="time-outline" class="text-[18px]" />
                  </span>
                  <div>
                    <h2 class="text-[18px] font-bold leading-tight text-[#0B3B3C]">
                      {{ lang.t().nextBus.sectionTitle }}
                    </h2>
                    <p class="text-[11px] font-medium text-[#4B6066]">
                      {{ lang.t().nextBus.sectionSubtitle }}
                    </p>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
                  @for (entry of nextBusesByDirection(); track entry.direction.id) {
                    <button
                      type="button"
                      (click)="selectedModalSchedule.set(entry.match.schedule)"
                      class="bf-glass-card group flex min-w-0 flex-col items-start gap-2 rounded-[16px] border border-[#D5E3E4] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#EA580C]"
                    >
                      <div class="flex w-full items-center justify-between gap-2">
                        <span
                          class="max-w-[70%] truncate rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                          [class]="routeTheme(entry.direction.id).pillBgClass + ' ' + routeTheme(entry.direction.id).pillTextClass"
                        >
                          {{ lang.pick(entry.direction.direction_label_en, entry.direction.direction_label_ml) }}
                        </span>
                        <span
                          class="shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-bold"
                          [class]="entry.match.isTomorrow ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-[#047857]'"
                        >
                          {{ entry.match.isTomorrow ? lang.t().nextBus.tomorrowBadge : lang.t().nextBus.badgeLabel }}
                        </span>
                      </div>

                      <div class="flex w-full items-center justify-between gap-3">
                        <div class="min-w-0">
                          <p class="truncate text-[15px] font-bold text-[#142429]">
                            {{ lang.pick(entry.match.schedule.bus_name_en, entry.match.schedule.bus_name_ml) || entry.match.schedule.raw_poster_text }}
                          </p>
                          <p
                            class="mt-0.5 text-[11px] font-bold"
                            [class]="entry.match.isTomorrow ? 'text-[#4B6066]' : 'text-[#EA580C]'"
                          >
                            {{ nextBusCountdown(entry.match) }}
                          </p>
                        </div>
                        <span
                          class="bf-time shrink-0 whitespace-nowrap rounded-[10px] bg-gradient-to-br px-3 py-1.5 text-[16px] font-extrabold text-white shadow-xs"
                          [class]="timeGradient(entry.match.schedule.departure_time)"
                        >
                          {{ displayTime(entry.match.schedule) }}
                        </span>
                      </div>
                    </button>
                  }
                </div>
              </div>
            </section>
          }

          <!-- Main Route Selection Cards (2-Column PC Layout) -->
          <section class="w-full flex-1 px-8 py-9 pb-10 lg:px-[72px]">
            <div class="mx-auto max-w-[1296px] space-y-5">
              <div class="space-y-1">
                <p class="text-[11px] font-bold tracking-wider text-[#EA580C]">
                  {{ lang.t().home.browseEyebrow }}
                </p>
                <h2 class="text-[28px] font-bold leading-[1.17] tracking-[-0.02em] text-[#0B3B3C] lg:text-[30px]">
                  {{ lang.t().home.chooseRouteTitle }}
                </h2>
                <p class="text-[14px] font-normal text-[#4B6066]">
                  {{ lang.t().home.browseSubtitle }}
                </p>
              </div>

              @if (loading()) {
                <div class="flex items-center py-4 text-[#4B6066]">
                  <ion-spinner name="crescent" class="mr-2" />
                  <span class="text-sm">{{ lang.t().route.loading }}</span>
                </div>
              }

              <div class="grid grid-cols-2 gap-5">
                <!-- Group 1: Kayattam -> Wandoor / Pookkottupadam (Teal & Indigo) -->
                <article class="bf-glass-card relative overflow-hidden rounded-[18px] border border-[#D5E3E4] p-5">
                  <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0F766E] to-[#4338CA]"></div>
                  <div class="flex items-center gap-3 pt-1">
                    <span class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-teal-50 text-[#0F766E]">
                      <ion-icon name="git-branch-outline" class="text-[22px]" />
                    </span>
                    <div class="min-w-0 flex-1">
                      <p class="text-[10px] font-bold tracking-wider text-[#0F766E]">
                        {{ lang.t().home.group1Eyebrow }}
                      </p>
                      <h3 class="truncate text-[20px] font-bold text-[#0B3B3C]">
                        {{ lang.t().home.group1Title }}
                      </h3>
                    </div>
                  </div>

                  <div class="my-3.5 h-px w-full bg-[#D5E3E4]"></div>

                  <div class="space-y-2.5">
                    @for (dir of group1Directions(); track dir.id) {
                      <a
                        [routerLink]="['/routes', dir.slug]"
                        class="group flex min-h-[54px] items-center justify-between gap-3 rounded-[12px] border border-[#D5E3E4] bg-white px-3.5 py-2.5 text-[14px] font-semibold text-[#142429] no-underline transition hover:-translate-y-0.5 hover:shadow-sm"
                      >
                        <div class="flex items-center gap-3">
                          <img
                            src="assets/images/bus-card.jpg"
                            alt=""
                            class="h-11 w-[78px] shrink-0 rounded-[10px] bg-[#F4F8F8] object-cover ring-2"
                            [class]="dir.id === 'towards_wandoor' ? 'ring-[#0F766E]/40' : 'ring-[#4338CA]/40'"
                          />
                          <span>{{ lang.pick(dir.direction_label_en, dir.direction_label_ml) }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                          <span
                            class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                            [class]="routeTheme(dir.id).pillBgClass + ' ' + routeTheme(dir.id).pillTextClass"
                          >
                            {{ directionStats()[dir.id] }}
                          </span>
                          <ion-icon name="chevron-forward-outline" class="text-[17px] text-[#4B6066]" />
                        </div>
                      </a>
                    }
                  </div>
                </article>

                <!-- Group 2: Wandoor <-> Palamadam (Orange & Emerald) -->
                <article class="bf-glass-card relative overflow-hidden rounded-[18px] border border-[#D5E3E4] p-5">
                  <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#EA580C] to-[#047857]"></div>
                  <div class="flex items-center gap-3 pt-1">
                    <span class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-orange-50 text-[#EA580C]">
                      <ion-icon name="swap-horizontal-outline" class="text-[22px]" />
                    </span>
                    <div class="min-w-0 flex-1">
                      <p class="text-[10px] font-bold tracking-wider text-[#EA580C]">
                        {{ lang.t().home.group2Eyebrow }}
                      </p>
                      <h3 class="truncate text-[20px] font-bold text-[#0B3B3C]">
                        {{ lang.t().home.group2Title }}
                      </h3>
                    </div>
                  </div>

                  <div class="my-3.5 h-px w-full bg-[#D5E3E4]"></div>

                  <div class="space-y-2.5">
                    @for (dir of group2Directions(); track dir.id) {
                      <a
                        [routerLink]="['/routes', dir.slug]"
                        class="group flex min-h-[54px] items-center justify-between gap-3 rounded-[12px] border border-[#D5E3E4] bg-white px-3.5 py-2.5 text-[14px] font-semibold text-[#142429] no-underline transition hover:-translate-y-0.5 hover:shadow-sm"
                      >
                        <div class="flex items-center gap-3">
                          <img
                            src="assets/images/bus-card.jpg"
                            alt=""
                            class="h-11 w-[78px] shrink-0 rounded-[10px] bg-[#F4F8F8] object-cover ring-2"
                            [class]="dir.id === 'wandoor_to_palamadam' ? 'ring-[#C2410C]/40' : 'ring-[#047857]/40'"
                          />
                          <span>{{ lang.pick(dir.direction_label_en, dir.direction_label_ml) }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                          <span
                            class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                            [class]="routeTheme(dir.id).pillBgClass + ' ' + routeTheme(dir.id).pillTextClass"
                          >
                            {{ directionStats()[dir.id] }}
                          </span>
                          <ion-icon name="chevron-forward-outline" class="text-[17px] text-[#4B6066]" />
                        </div>
                      </a>
                    }
                  </div>
                </article>
              </div>
            </div>
          </section>

          <!-- PC QR Code Poster Link (Home only) -->
          <section class="w-full px-8 pb-8 lg:px-[72px]">
            <div class="mx-auto max-w-[1296px]">
              <a
                routerLink="/qr-poster"
                class="bf-glass-card flex items-center justify-between gap-4 rounded-[16px] border border-[#D5E3E4] px-6 py-4 no-underline transition hover:border-[#0F766E]"
              >
                <div class="flex items-center gap-4">
                  <span class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-teal-50 text-[#0F766E]">
                    <ion-icon name="qr-code-outline" class="text-[22px]" />
                  </span>
                  <div>
                    <p class="text-[16px] font-bold text-[#0B3B3C]">
                      {{ lang.t().qrPoster.pageTitle }}
                    </p>
                    <p class="text-[13px] text-[#4B6066]">
                      {{ lang.t().qrPoster.subheadline }}
                    </p>
                  </div>
                </div>
                <span class="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] bg-[#0B3B3C] px-4 py-2 text-[12px] font-bold text-white">
                  <span>{{ lang.t().qrPoster.linkLabel }}</span>
                  <ion-icon name="chevron-forward-outline" class="text-[15px]" />
                </span>
              </a>
            </div>
          </section>

          <app-page-footer />
        </div>
      }
    </ion-content>

    <app-bus-detail-modal
      [isOpen]="selectedModalSchedule() !== null"
      [schedule]="selectedModalSchedule()"
      [direction]="selectedModalDirection()"
      [source]="selectedModalSource()"
      (closed)="selectedModalSchedule.set(null)"
    />

    <app-mobile-nav />
  `,
})
export class HomePage implements OnInit {
  readonly lang = inject(LanguageService);
  readonly viewMode = inject(ViewModeService);
  readonly favorites = inject(FavoritesService);
  private readonly supabase = inject(SupabaseService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ngZone = inject(NgZone);

  readonly now = signal<Date>(new Date());
  readonly loading = signal<boolean>(false);
  readonly sources = signal<Record<SourceId, ScheduleSource>>(FIXED_SOURCES);
  readonly directions = signal<readonly RouteDirection[]>(FIXED_DIRECTIONS);
  readonly schedules = signal<BusSchedule[]>([]);
  readonly heroSearch = signal<string>('');
  readonly selectedModalSchedule = signal<BusSchedule | null>(null);

  readonly group1Directions = computed(() =>
    this.directions().filter((d) => d.route_group_id === 'poster_1_group')
  );
  readonly group2Directions = computed(() =>
    this.directions().filter((d) => d.route_group_id === 'poster_2_group')
  );

  readonly selectedModalDirection = computed(() => {
    const item = this.selectedModalSchedule();
    return item ? this.directions().find((d) => d.id === item.route_direction_id) ?? null : null;
  });

  readonly selectedModalSource = computed(() => {
    const item = this.selectedModalSchedule();
    return item ? this.sources()[item.source_id] ?? null : null;
  });

  readonly searchMatches = computed(() => {
    const query = this.heroSearch().trim().toLowerCase();
    if (!query) return [];
    return this.schedules().filter((item) =>
      [
        item.bus_name_en,
        item.bus_name_ml,
        item.raw_time_text,
        item.raw_poster_text,
        item.service_note_en,
        item.service_note_ml,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  });

  readonly directionStats = computed<Record<string, number>>(() => {
    const stats: Record<string, number> = {};
    for (const d of this.directions()) {
      stats[d.id] = 0;
    }
    for (const item of this.schedules()) {
      stats[item.route_direction_id] = (stats[item.route_direction_id] ?? 0) + 1;
    }
    return stats;
  });

  readonly nextBusesByDirection = computed(() => {
    const currentNow = this.now();
    const list = this.schedules();
    return this.directions()
      .map((direction) => {
        const match = findNextBus(
          list.filter((s) => s.route_direction_id === direction.id),
          currentNow
        );
        return match ? { direction, match } : null;
      })
      .filter((entry): entry is { direction: RouteDirection; match: NextBusMatch } => entry !== null);
  });

  constructor() {
    addIcons({
      searchOutline,
      closeCircleOutline,
      gitBranchOutline,
      qrCodeOutline,
      swapHorizontalOutline,
      chevronForwardOutline,
      star,
      starOutline,
      timeOutline,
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
    this.loading.set(true);
    try {
      const [sources, directions, schedules] = await Promise.all([
        this.supabase.fetchSources(),
        this.supabase.fetchDirections(),
        this.supabase.fetchActiveSchedules(),
      ]);
      this.sources.set(sources);
      this.directions.set(directions);
      this.schedules.set(schedules);
    } catch {
      // Retain fixed route metadata with empty schedule list
    } finally {
      this.loading.set(false);
    }
  }

  focusSearchResults(): void {
    if (typeof document !== 'undefined' && this.heroSearch().trim()) {
      setTimeout(() => {
        document.getElementById('search-results-panel')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 40);
    }
  }

  directionLabel(directionId: RouteDirectionId): string {
    const match = this.directions().find((d) => d.id === directionId);
    return match ? this.lang.pick(match.direction_label_en, match.direction_label_ml) : directionId;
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

  nextBusCountdown(match: NextBusMatch): string {
    return formatCountdown(match.minutesUntil, this.lang.language(), match.isTomorrow);
  }

  routeSlug(directionId: RouteDirectionId): string {
    return this.directions().find((d) => d.id === directionId)?.slug ?? 'towards-wandoor';
  }
}
