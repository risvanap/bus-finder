import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent, IonIcon, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  busOutline,
  chevronBackOutline,
  chevronForwardOutline,
  locationOutline,
  logoWhatsapp,
  printOutline,
  star,
  starOutline,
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
import { formatTimeAmPm } from '../../core/utils/next-bus.util';
import { BusDetailModalComponent } from '../../shared/components/bus-detail-modal.component';
import { BusPhotoBadgeComponent } from '../../shared/components/bus-photo-badge.component';
import { MobileNavComponent } from '../../shared/components/mobile-nav.component';
import { PageFooterComponent } from '../../shared/components/page-footer.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';

@Component({
  selector: 'app-bus-trips-page',
  standalone: true,
  imports: [
    RouterLink,
    IonContent,
    IonIcon,
    IonSpinner,
    PageHeaderComponent,
    PageFooterComponent,
    BusPhotoBadgeComponent,
    BusDetailModalComponent,
    MobileNavComponent,
  ],
  template: `
    <app-page-header [showBack]="true" backHref="/" />

    <ion-content>
      <div class="flex min-h-full w-full max-w-full min-w-0 flex-col overflow-x-hidden">
        <main
          class="mx-auto w-full max-w-[1040px] min-w-0 flex-1 space-y-5 px-4 pt-5 sm:px-6"
          [class]="viewMode.isMobileView() ? 'pb-24' : 'pb-12'"
        >
          <a
            routerLink="/"
            class="bf-no-print inline-flex items-center gap-1 text-[12px] font-semibold text-[#0F766E] no-underline hover:underline"
          >
            <ion-icon name="chevron-back-outline" class="text-[15px]" />
            <span>{{ lang.t().nav.home }}</span>
          </a>

          <!-- Bus Showcase Header -->
          <header class="rounded-[18px] bg-gradient-to-r from-[#0B3B3C] via-[#0F5E5B] to-[#0F766E] p-5 text-white shadow-md">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
                <app-bus-photo-badge
                  [busName]="displayBusName()"
                  [ringClass]="'ring-white/50'"
                  size="lg"
                />
                <div class="space-y-1">
                  <p class="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                    {{ lang.t().busTrips.pageSubtitle }}
                  </p>
                  <h1 class="text-[26px] font-bold leading-tight text-white sm:text-[32px]">
                    {{ displayBusName() }}
                  </h1>
                  @if (altBusName()) {
                    <p class="text-sm font-medium text-teal-100">{{ altBusName() }}</p>
                  }
                  <span class="inline-flex rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold text-white">
                    {{ matchingSchedules().length }} {{ lang.t().busTrips.totalTrips }}
                  </span>
                </div>
              </div>

              <div class="bf-no-print flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  (click)="favorites.toggleBus(busKey())"
                  class="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/25"
                >
                  <ion-icon
                    [name]="favorites.isFavoriteBus(busKey()) ? 'star' : 'star-outline'"
                    class="text-[15px]"
                    [class]="favorites.isFavoriteBus(busKey()) ? 'text-amber-300' : 'text-white'"
                  />
                  <span>
                    {{ favorites.isFavoriteBus(busKey()) ? lang.t().favorites.unpinBus : lang.t().favorites.pinBus }}
                  </span>
                </button>

                <button
                  type="button"
                  (click)="printPage()"
                  class="inline-flex items-center gap-1.5 rounded-full bg-[#EA580C] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#C2410C]"
                >
                  <ion-icon name="print-outline" class="text-[15px]" />
                  <span>{{ lang.t().routeActions.printPdf }}</span>
                </button>
              </div>
            </div>
          </header>

          @if (loading()) {
            <div class="flex items-center justify-center py-10 text-[#4B6066]">
              <ion-spinner name="crescent" class="mr-2" />
              <span class="text-sm">{{ lang.t().route.loading }}</span>
            </div>
          } @else if (groupedTrips().length === 0) {
            <div class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-8 text-center">
              <ion-icon name="bus-outline" class="text-3xl text-[#0F766E]" />
              <h2 class="mt-2 text-lg font-bold text-[#0B3B3C]">{{ lang.t().busTrips.noTripsTitle }}</h2>
              <p class="mt-1 text-sm text-[#4B6066]">{{ lang.t().busTrips.noTripsBody }}</p>
            </div>
          } @else {
            <div class="space-y-4">
              @for (group of groupedTrips(); track group.direction.id) {
                <section class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-4 sm:p-5">
                  <div class="mb-3 flex items-center justify-between gap-2 border-b border-[#E6EFF0] pb-2.5">
                    <a
                      [routerLink]="['/routes', group.direction.slug]"
                      class="inline-flex items-center gap-2 text-[16px] font-bold text-[#0B3B3C] no-underline hover:underline"
                    >
                      <span
                        class="h-2.5 w-2.5 rounded-full"
                        [class]="routeTheme(group.direction.id).badgeBgClass"
                      ></span>
                      <span>{{ lang.pick(group.direction.direction_label_en, group.direction.direction_label_ml) }}</span>
                    </a>
                    <span
                      class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      [class]="routeTheme(group.direction.id).pillBgClass + ' ' + routeTheme(group.direction.id).pillTextClass"
                    >
                      {{ group.trips.length }}
                    </span>
                  </div>

                  <div class="grid gap-2.5 sm:grid-cols-2">
                    @for (item of group.trips; track item.id) {
                      <article
                        (click)="selectedSchedule.set(item)"
                        class="flex cursor-pointer items-center justify-between gap-3 rounded-[12px] border border-[#D5E3E4] bg-white p-3 transition hover:border-[#0F766E]"
                      >
                        <div class="flex min-w-0 items-center gap-3">
                          <span
                            class="bf-time shrink-0 whitespace-nowrap rounded-[10px] bg-gradient-to-br px-3 py-1.5 text-[15px] font-extrabold text-white"
                            [class]="timeGradient(item.departure_time)"
                          >
                            {{ displayTime(item) }}
                          </span>
                          <div class="min-w-0">
                            <p class="truncate text-sm font-bold text-[#142429]">
                              {{ lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text }}
                            </p>
                            @if (item.service_note_en || item.service_note_ml) {
                              <span class="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-[11px] font-medium text-[#4B6066]">
                                <ion-icon name="location-outline" class="shrink-0 text-xs" />
                                <span class="truncate">{{ lang.pick(item.service_note_en, item.service_note_ml) }}</span>
                              </span>
                            }
                          </div>
                        </div>

                        <div class="bf-no-print flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            (click)="shareTrip($event, item, group.direction)"
                            [attr.aria-label]="lang.t().route.shareWhatsApp"
                            class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-green-200 bg-green-50 text-[#16A34A] transition hover:bg-green-100"
                          >
                            <ion-icon name="logo-whatsapp" class="text-base" />
                          </button>
                          <ion-icon name="chevron-forward-outline" class="text-base text-[#4B6066]" />
                        </div>
                      </article>
                    }
                  </div>
                </section>
              }
            </div>
          }
        </main>

        <app-page-footer />
      </div>
    </ion-content>

    <app-bus-detail-modal
      [isOpen]="selectedSchedule() !== null"
      [schedule]="selectedSchedule()"
      [direction]="selectedModalDirection()"
      [source]="selectedModalSource()"
      (closed)="selectedSchedule.set(null)"
    />

    <app-mobile-nav />
  `,
})
export class BusTripsPage implements OnInit {
  readonly lang = inject(LanguageService);
  readonly viewMode = inject(ViewModeService);
  readonly favorites = inject(FavoritesService);
  private readonly supabase = inject(SupabaseService);
  private readonly whatsapp = inject(WhatsAppShareService);
  private readonly activatedRoute = inject(ActivatedRoute);

  readonly loading = signal<boolean>(false);
  readonly busKey = signal<string>('');
  readonly sources = signal<Record<SourceId, ScheduleSource>>(FIXED_SOURCES);
  readonly allSchedules = signal<BusSchedule[]>([]);
  readonly selectedSchedule = signal<BusSchedule | null>(null);

  readonly matchingSchedules = computed(() => {
    const key = this.busKey().trim().toUpperCase();
    if (!key) return [];
    return this.allSchedules().filter(
      (item) => (item.bus_name_en ?? '').trim().toUpperCase() === key
    );
  });

  readonly displayBusName = computed(() => {
    const first = this.matchingSchedules()[0];
    if (!first) return this.busKey();
    return this.lang.pick(first.bus_name_en, first.bus_name_ml) || this.busKey();
  });

  readonly altBusName = computed(() => {
    const first = this.matchingSchedules()[0];
    if (!first || !first.bus_name_en || !first.bus_name_ml) return '';
    return this.lang.language() === 'ml' ? first.bus_name_en : first.bus_name_ml;
  });

  readonly groupedTrips = computed(() =>
    FIXED_DIRECTIONS.map((direction) => ({
      direction,
      trips: this.matchingSchedules().filter((item) => item.route_direction_id === direction.id),
    })).filter((group) => group.trips.length > 0)
  );

  readonly selectedModalDirection = computed<RouteDirection | null>(() => {
    const item = this.selectedSchedule();
    return item ? FIXED_DIRECTIONS.find((d) => d.id === item.route_direction_id) ?? null : null;
  });

  readonly selectedModalSource = computed<ScheduleSource | null>(() => {
    const item = this.selectedSchedule();
    return item ? this.sources()[item.source_id] ?? null : null;
  });

  constructor() {
    addIcons({
      busOutline,
      chevronBackOutline,
      chevronForwardOutline,
      locationOutline,
      logoWhatsapp,
      printOutline,
      star,
      starOutline,
    });
  }

  async ngOnInit(): Promise<void> {
    this.activatedRoute.paramMap.subscribe(async (params) => {
      const name = decodeURIComponent(params.get('name') ?? '').trim().toUpperCase();
      this.busKey.set(name);
      await this.load();
    });
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    try {
      const [sources, schedules] = await Promise.all([
        this.supabase.fetchSources(),
        this.supabase.fetchActiveSchedules(),
      ]);
      this.sources.set(sources);
      this.allSchedules.set(schedules);
    } finally {
      this.loading.set(false);
    }
  }

  shareTrip(event: Event, item: BusSchedule, direction: RouteDirection): void {
    event.stopPropagation();
    const source = this.sources()[item.source_id] ?? null;
    this.whatsapp.shareSchedule(item, direction, source, this.lang.language());
  }

  printPage(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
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
}
