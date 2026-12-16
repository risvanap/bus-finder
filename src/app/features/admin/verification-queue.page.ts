import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonSpinner } from '@ionic/angular/standalone';
import {
  BusSchedule,
  FIXED_DIRECTIONS,
  FIXED_SOURCES,
  ScheduleSource,
  SourceId,
  VerificationStatus,
} from '../../core/models/timetable.models';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { VerificationBadgeComponent } from '../../shared/components/verification-badge.component';
import { AdminSubnavComponent } from './admin-subnav.component';

@Component({
  selector: 'app-verification-queue-page',
  standalone: true,
  imports: [
    FormsModule,
    IonContent,
    IonButton,
    IonSpinner,
    PageHeaderComponent,
    AdminSubnavComponent,
    VerificationBadgeComponent,
  ],
  template: `
    <app-page-header [showBack]="true" backHref="/admin/dashboard" />

    <ion-content>
      <app-admin-subnav />

      <main class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <header>
          <h1 class="text-xl font-bold text-[#172033]">{{ lang.t().admin.verifyQueueTitle }}</h1>
        </header>

        @if (loading()) {
          <div class="flex items-center justify-center py-10 text-slate-500">
            <ion-spinner name="crescent" class="mr-2" />
            <span class="text-sm">{{ lang.t().route.loading }}</span>
          </div>
        } @else if (queueSchedules().length === 0) {
          <div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            {{ lang.t().admin.noQueueItems }}
          </div>
        } @else {
          <div class="grid gap-6 lg:grid-cols-2">
            <section class="space-y-4">
              @for (item of queueSchedules(); track item.id) {
                <article
                  (click)="selectSchedule(item)"
                  class="cursor-pointer rounded-2xl border bg-white p-4 shadow-xs transition"
                  [class]="
                    selectedSchedule()?.id === item.id
                      ? 'border-[#155EEF] ring-2 ring-[#155EEF]/20'
                      : 'border-slate-200 hover:border-slate-300'
                  "
                >
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <p class="text-xs font-semibold text-slate-500">
                        {{ directionLabel(item.route_direction_id) }}
                      </p>
                      <p class="mt-0.5 text-sm font-bold text-[#172033]">
                        {{ item.raw_time_text }} — {{ item.bus_name_en || item.raw_poster_text }}
                      </p>
                    </div>
                    <app-verification-badge [status]="item.verification_status" />
                  </div>
                  <p class="mt-2 text-xs text-slate-600">
                    {{ lang.t().route.posterText }}: {{ item.raw_poster_text }}
                  </p>
                </article>
              }

              @if (selectedSchedule(); as active) {
                <form
                  (ngSubmit)="saveReview()"
                  class="space-y-3 rounded-2xl border border-blue-200 bg-white p-5 shadow-sm"
                >
                  <h2 class="text-sm font-bold text-[#172033]">
                    Reviewing: {{ active.raw_time_text }} ({{ active.raw_poster_text }})
                  </h2>

                  @if (feedback()) {
                    <p class="rounded-lg bg-slate-100 p-2.5 text-xs font-medium text-slate-800">
                      {{ feedback() }}
                    </p>
                  }

                  <div class="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label class="block text-xs font-semibold text-slate-700">
                        {{ lang.t().admin.rawTimeText }}
                      </label>
                      <input
                        type="text"
                        name="raw_time_text"
                        [(ngModel)]="editRawTime"
                        required
                        class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-slate-700">
                        {{ lang.t().admin.normalizedTime }}
                      </label>
                      <input
                        type="time"
                        name="departure_time"
                        [(ngModel)]="editDepartureTime"
                        class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div class="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label class="block text-xs font-semibold text-slate-700">
                        {{ lang.t().admin.busNameEn }}
                      </label>
                      <input
                        type="text"
                        name="bus_name_en"
                        [(ngModel)]="editBusNameEn"
                        class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-semibold text-slate-700">
                        {{ lang.t().admin.busNameMl }}
                      </label>
                      <input
                        type="text"
                        name="bus_name_ml"
                        [(ngModel)]="editBusNameMl"
                        class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-semibold text-slate-700">
                      {{ lang.t().admin.statusLabel }}
                    </label>
                    <select
                      name="verification_status"
                      [(ngModel)]="editStatus"
                      class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="verified">{{ lang.t().verification.verified }}</option>
                      <option value="unclear">{{ lang.t().verification.unclear }}</option>
                      <option value="unverified">{{ lang.t().verification.unverified }}</option>
                    </select>
                  </div>

                  @if (editStatus === 'unclear') {
                    <div class="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label class="block text-xs font-semibold text-rose-800">
                          {{ lang.t().admin.unclearReasonEn }}
                        </label>
                        <input
                          type="text"
                          name="unclear_reason_en"
                          [(ngModel)]="editUnclearEn"
                          required
                          class="mt-1 w-full rounded-lg border border-rose-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label class="block text-xs font-semibold text-rose-800">
                          {{ lang.t().admin.unclearReasonMl }}
                        </label>
                        <input
                          type="text"
                          name="unclear_reason_ml"
                          [(ngModel)]="editUnclearMl"
                          required
                          class="mt-1 w-full rounded-lg border border-rose-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  }

                  <div class="flex flex-wrap gap-2 pt-2">
                    <ion-button type="submit" size="small" color="primary" [disabled]="saving()">
                      {{ lang.t().admin.saveEntry }}
                    </ion-button>
                    <ion-button
                      type="button"
                      size="small"
                      color="success"
                      fill="outline"
                      [disabled]="saving() || !editDepartureTime"
                      (click)="quickMarkVerified()"
                    >
                      {{ lang.t().admin.markVerified }}
                    </ion-button>
                  </div>
                </form>
              }
            </section>

            <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div class="flex items-center justify-between">
                <h2 class="text-sm font-bold text-[#172033]">
                  {{ lang.t().admin.posterReferenceViewer }}
                </h2>
                @if (sourceSignedUrl()) {
                  <button
                    type="button"
                    (click)="zoomed.set(!zoomed())"
                    class="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {{ zoomed() ? 'Fit Width' : 'Zoom 150%' }}
                  </button>
                }
              </div>

              @if (sourceSignedUrl(); as url) {
                <div class="mt-3 max-h-[34rem] overflow-auto rounded-xl border border-slate-200 bg-slate-100 p-2">
                  <img
                    [src]="url"
                    alt="Source poster reference scan"
                    [class]="zoomed() ? 'max-w-none w-[150%]' : 'w-full h-auto'"
                    class="rounded-lg"
                  />
                </div>
              } @else {
                <div class="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-600">
                  {{ lang.t().posters.noPosterImageUploaded }}
                </div>
              }
            </section>
          </div>
        }
      </main>
    </ion-content>
  `,
})
export class VerificationQueuePage implements OnInit {
  readonly lang = inject(LanguageService);
  private readonly supabase = inject(SupabaseService);

  readonly loading = signal<boolean>(true);
  readonly saving = signal<boolean>(false);
  readonly feedback = signal<string | null>(null);
  readonly sources = signal<Record<SourceId, ScheduleSource>>(FIXED_SOURCES);
  readonly schedules = signal<BusSchedule[]>([]);
  readonly selectedSchedule = signal<BusSchedule | null>(null);
  readonly sourceSignedUrl = signal<string | null>(null);
  readonly zoomed = signal<boolean>(false);

  readonly queueSchedules = computed(() =>
    this.schedules().filter((s) => s.verification_status !== 'verified')
  );

  editRawTime = '';
  editDepartureTime = '';
  editBusNameEn = '';
  editBusNameMl = '';
  editStatus: VerificationStatus = 'unclear';
  editUnclearEn = '';
  editUnclearMl = '';

  async ngOnInit(): Promise<void> {
    await this.loadQueue();
  }

  async loadQueue(): Promise<void> {
    this.loading.set(true);
    try {
      const [sources, schedules] = await Promise.all([
        this.supabase.fetchSources(),
        this.supabase.fetchAllSchedulesForAdmin(),
      ]);
      this.sources.set(sources);
      this.schedules.set(schedules);
      const first = schedules.find((s) => s.verification_status !== 'verified') ?? null;
      if (first) {
        await this.selectSchedule(first);
      } else {
        this.selectedSchedule.set(null);
      }
    } finally {
      this.loading.set(false);
    }
  }

  async selectSchedule(item: BusSchedule): Promise<void> {
    this.selectedSchedule.set(item);
    this.feedback.set(null);
    this.editRawTime = item.raw_time_text;
    this.editDepartureTime = item.departure_time ? item.departure_time.slice(0, 5) : '';
    this.editBusNameEn = item.bus_name_en ?? '';
    this.editBusNameMl = item.bus_name_ml ?? '';
    this.editStatus = item.verification_status;
    this.editUnclearEn = item.unclear_reason_en ?? '';
    this.editUnclearMl = item.unclear_reason_ml ?? '';

    const source = this.sources()[item.source_id];
    this.sourceSignedUrl.set(
      await this.supabase.getSourceSignedUrl(source?.image_storage_path ?? null)
    );
  }

  async quickMarkVerified(): Promise<void> {
    this.editStatus = 'verified';
    await this.saveReview();
  }

  async saveReview(): Promise<void> {
    const active = this.selectedSchedule();
    if (!active) return;

    if (!this.editDepartureTime && this.editStatus !== 'unclear') {
      this.feedback.set('Schedules without a 24h time must stay marked Unclear.');
      return;
    }
    if (this.editStatus === 'unclear' && (!this.editUnclearEn.trim() || !this.editUnclearMl.trim())) {
      this.feedback.set('Both English and Malayalam unclear reasons are required.');
      return;
    }

    this.saving.set(true);
    this.feedback.set(null);
    try {
      await this.supabase.saveSchedule(
        {
          id: active.id,
          source_id: active.source_id,
          route_direction_id: active.route_direction_id,
          bus_operator_id: active.bus_operator_id,
          departure_time: this.editDepartureTime ? `${this.editDepartureTime}:00` : null,
          raw_time_text: this.editRawTime,
          bus_name_en: this.editBusNameEn || null,
          bus_name_ml: this.editBusNameMl || null,
          service_note_en: active.service_note_en,
          service_note_ml: active.service_note_ml,
          raw_poster_text: active.raw_poster_text,
          poster_row_reference: active.poster_row_reference,
          verification_status: this.editStatus,
          unclear_reason_en: this.editUnclearEn || null,
          unclear_reason_ml: this.editUnclearMl || null,
          is_active: active.is_active,
          sort_order: active.sort_order,
        },
        active
      );
      await this.loadQueue();
    } catch (err) {
      this.feedback.set(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      this.saving.set(false);
    }
  }

  directionLabel(directionId: string): string {
    const dir = FIXED_DIRECTIONS.find((d) => d.id === directionId);
    return dir ? this.lang.pick(dir.direction_label_en, dir.direction_label_ml) : directionId;
  }
}
