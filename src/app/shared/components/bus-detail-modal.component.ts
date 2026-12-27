import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonModal,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline, listOutline, logoWhatsapp, star, starOutline, timeOutline } from 'ionicons/icons';
import { BusSchedule, RouteDirection, ScheduleSource } from '../../core/models/timetable.models';
import { FavoritesService } from '../../core/services/favorites.service';
import { LanguageService } from '../../core/services/language.service';
import { ViewModeService } from '../../core/services/view-mode.service';
import { WhatsAppShareService } from '../../core/services/whatsapp-share.service';
import {
  getOperatorRingClass,
  getRouteTheme,
  getTimeBadgeGradient,
} from '../../core/utils/color-themes';
import { formatTimeAmPm } from '../../core/utils/next-bus.util';
import { BusPhotoBadgeComponent } from './bus-photo-badge.component';

@Component({
  selector: 'app-bus-detail-modal',
  standalone: true,
  imports: [
    RouterLink,
    IonModal,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    BusPhotoBadgeComponent,
  ],
  template: `
    <ion-modal [isOpen]="isOpen" (didDismiss)="closed.emit()">
      <ng-template>
        <ion-header class="border-b border-[#D5E3E4] shadow-none">
          <ion-toolbar style="--background: #FFFFFF; --border-width: 0;">
            <ion-title class="text-[15px] font-bold text-[#0B3B3C]">
              {{ lang.t().route.details }}
            </ion-title>
            <ion-buttons slot="end">
              <ion-button (click)="closed.emit()" [attr.aria-label]="lang.t().route.close">
                <ion-icon slot="icon-only" name="close-outline" />
              </ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding" style="--background: #F2F6F7;">
          @if (schedule; as item) {
            <div class="space-y-4">
              <div class="space-y-1">
                <p class="text-[11px] font-bold uppercase tracking-wide text-[#EA580C]">
                  {{ lang.t().route.directionLabel }}
                </p>
                <h2 class="text-[24px] font-bold leading-[1.2] text-[#0B3B3C]">
                  {{ lang.t().route.details }}
                </h2>
              </div>

              <div class="space-y-4 rounded-[16px] border border-[#D5E3E4] bg-white p-5 shadow-xs">
                <div
                  class="flex gap-4"
                  [class]="viewMode.isMobileView() ? 'flex-col items-start' : 'flex-row items-center'"
                >
                  <app-bus-photo-badge
                    [busName]="lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text"
                    [ringClass]="operatorRing(item.bus_name_en || item.raw_poster_text)"
                    size="lg"
                  />
                  <div>
                    <h3 class="text-[20px] font-bold leading-snug text-[#142429]">
                      {{ lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text }}
                    </h3>
                    @if (item.bus_name_en && item.bus_name_ml) {
                      <p class="text-xs font-medium text-[#4B6066]">
                        {{ lang.language() === 'ml' ? item.bus_name_en : item.bus_name_ml }}
                      </p>
                    }
                  </div>
                </div>

                <div class="space-y-1.5">
                  <p class="text-[10px] font-bold uppercase tracking-wide text-[#0F766E]">
                    {{ lang.t().route.departureTime }}
                  </p>
                  <div
                    class="bf-time inline-flex whitespace-nowrap items-center justify-center rounded-[12px] bg-gradient-to-br px-5 py-2.5 text-[28px] font-extrabold leading-none text-white shadow-xs sm:text-[32px]"
                    [class]="timeGradient(item.departure_time)"
                  >
                    {{ displayTime(item) }}
                  </div>
                </div>

                <div class="h-px w-full bg-[#D5E3E4]"></div>

                @if (direction) {
                  <div class="space-y-1">
                    <p class="text-[11px] font-semibold text-[#4B6066]">
                      {{ lang.t().route.directionLabel }}
                    </p>
                    <span
                      class="inline-block rounded-full px-3 py-1 text-[13px] font-bold"
                      [class]="routeTheme(direction.id).pillBgClass + ' ' + routeTheme(direction.id).pillTextClass"
                    >
                      {{ lang.pick(direction.direction_label_en, direction.direction_label_ml) }}
                    </span>
                  </div>
                }

                @if (item.service_note_en || item.service_note_ml) {
                  <div class="space-y-0.5">
                    <p class="text-[11px] font-semibold text-[#4B6066]">
                      {{ lang.t().route.notes }}
                    </p>
                    <p class="text-[14px] font-semibold text-[#142429]">
                      {{ lang.pick(item.service_note_en, item.service_note_ml) }}
                    </p>
                  </div>
                }
              </div>

              <div class="space-y-2.5 pt-1">
                @if (item.bus_name_en) {
                  <div class="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      (click)="favorites.toggleBus(item.bus_name_en)"
                      class="inline-flex items-center justify-center gap-1.5 rounded-[10px] border px-3 py-2.5 text-[12px] font-bold transition"
                      [class]="
                        favorites.isFavoriteBus(item.bus_name_en)
                          ? 'border-amber-300 bg-amber-50 text-amber-800'
                          : 'border-[#D5E3E4] bg-white text-[#0B3B3C] hover:border-amber-300'
                      "
                    >
                      <ion-icon
                        [name]="favorites.isFavoriteBus(item.bus_name_en) ? 'star' : 'star-outline'"
                        class="text-[15px]"
                      />
                      <span class="truncate">
                        {{ favorites.isFavoriteBus(item.bus_name_en) ? lang.t().favorites.unpinBus : lang.t().favorites.pinBus }}
                      </span>
                    </button>

                    <a
                      [routerLink]="['/buses', item.bus_name_en]"
                      (click)="closed.emit()"
                      class="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#0F766E]/35 bg-teal-50 px-3 py-2.5 text-[12px] font-bold text-[#0F766E] no-underline transition hover:bg-teal-100"
                    >
                      <ion-icon name="list-outline" class="text-[15px]" />
                      <span class="truncate">{{ lang.t().busTrips.viewAllTrips }}</span>
                    </a>
                  </div>
                }

                <ion-button
                  expand="block"
                  color="success"
                  (click)="shareOnWhatsApp(item)"
                  class="font-semibold"
                >
                  <ion-icon slot="start" name="logo-whatsapp" />
                  {{ lang.t().route.shareWhatsApp }}
                </ion-button>

                <button
                  type="button"
                  (click)="reportChange(item)"
                  class="flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-orange-200 bg-orange-50 px-4 py-2.5 text-[12px] font-bold text-[#C2410C] transition hover:bg-orange-100"
                >
                  <ion-icon name="time-outline" class="text-[15px]" />
                  <span>{{ lang.t().feedback.reportTimingChange }}</span>
                </button>

                <button
                  type="button"
                  (click)="closed.emit()"
                  class="w-full rounded-[10px] border border-[#D5E3E4] bg-white px-4 py-3 text-[13px] font-semibold text-[#0B3B3C] transition hover:border-[#0F766E]"
                >
                  {{ lang.t().route.close }}
                </button>
              </div>
            </div>
          }
        </ion-content>
      </ng-template>
    </ion-modal>
  `,
})
export class BusDetailModalComponent {
  readonly lang = inject(LanguageService);
  readonly viewMode = inject(ViewModeService);
  readonly favorites = inject(FavoritesService);
  private readonly whatsapp = inject(WhatsAppShareService);

  @Input() isOpen = false;
  @Input() schedule: BusSchedule | null = null;
  @Input() direction: RouteDirection | null = null;
  @Input() source: ScheduleSource | null = null;
  @Output() closed = new EventEmitter<void>();

  constructor() {
    addIcons({ closeOutline, logoWhatsapp, star, starOutline, listOutline, timeOutline });
  }

  shareOnWhatsApp(item: BusSchedule): void {
    this.whatsapp.shareSchedule(item, this.direction, this.source, this.lang.language());
  }

  reportChange(item: BusSchedule): void {
    this.whatsapp.reportTimingChange(item, this.direction, this.lang.language());
  }

  routeTheme(directionId: RouteDirection['id']) {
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
