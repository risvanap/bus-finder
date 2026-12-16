import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline } from 'ionicons/icons';
import {
  BusSchedule,
  FIXED_SOURCES,
  ScheduleSource,
  SourceId,
} from '../../core/models/timetable.models';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { AdminSubnavComponent } from './admin-subnav.component';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [RouterLink, IonContent, IonIcon, IonSpinner, PageHeaderComponent, AdminSubnavComponent],
  template: `
    <app-page-header [showBack]="true" backHref="/" />

    <ion-content style="--background: #F1F5F9;">
      <app-admin-subnav />

      <main class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <header class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wide text-[#155EEF]">
              TIMETABLE MANAGEMENT
            </p>
            <h1 class="mt-0.5 text-[28px] font-bold tracking-[-0.02em] text-[#102D50]">
              {{ lang.t().admin.dashboardTitle }}
            </h1>
          </div>

          <a
            routerLink="/admin/entries"
            class="inline-flex items-center gap-1.5 rounded-[9px] bg-[#155EEF] px-4 py-2.5 text-[13px] font-semibold text-white no-underline transition hover:bg-[#1253D2]"
          >
            <ion-icon name="add-outline" class="text-base" />
            <span>{{ lang.t().admin.addEntryTitle }}</span>
          </a>
        </header>

        @if (loading()) {
          <div class="flex items-center justify-center py-10 text-[#50627A]">
            <ion-spinner name="crescent" class="mr-2" />
            <span class="text-sm">{{ lang.t().route.loading }}</span>
          </div>
        } @else {
          <!-- Figma 3-up / 4-up Metric Cards -->
          <section class="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div class="rounded-[14px] border border-[#D8E2EF] bg-white p-5">
              <p class="text-xs font-semibold text-[#50627A]">{{ lang.t().admin.totalEntries }}</p>
              <p class="bf-time mt-1.5 text-[30px] font-bold text-[#102D50]">
                {{ schedules().length }}
              </p>
            </div>
            <div class="rounded-[14px] border border-[#D8E2EF] bg-white p-5">
              <p class="text-xs font-semibold text-[#50627A]">{{ lang.t().admin.verifiedEntries }}</p>
              <p class="bf-time mt-1.5 text-[30px] font-bold text-[#16A34A]">
                {{ verifiedCount() }}
              </p>
            </div>
            <div class="rounded-[14px] border border-[#D8E2EF] bg-white p-5">
              <p class="text-xs font-semibold text-[#50627A]">{{ lang.t().admin.unclearEntries }}</p>
              <p class="bf-time mt-1.5 text-[30px] font-bold text-rose-700">
                {{ unclearCount() }}
              </p>
            </div>
            <div class="rounded-[14px] border border-[#D8E2EF] bg-white p-5">
              <p class="text-xs font-semibold text-[#50627A]">{{ lang.t().admin.unverifiedEntries }}</p>
              <p class="bf-time mt-1.5 text-[30px] font-bold text-[#155EEF]">
                {{ unverifiedCount() }}
              </p>
            </div>
          </section>

          <section class="grid gap-4 md:grid-cols-2">
            @for (source of sourceList(); track source.id) {
              <div class="rounded-[14px] border border-[#D8E2EF] bg-white p-5">
                <h2 class="text-[16px] font-bold text-[#102D50]">
                  {{ lang.pick(source.title_en, source.title_ml) }}
                </h2>
                <p class="mt-1 text-xs font-medium text-[#50627A]">
                  {{ lang.pick(source.date_note_en, source.date_note_ml) }}
                </p>

                <div class="mt-3 flex flex-wrap gap-4 text-xs text-[#50627A]">
                  <span>
                    {{ lang.t().admin.totalEntries }}:
                    <strong class="text-[#102D50]">{{ countForSource(source.id) }}</strong>
                  </span>
                  <span>
                    {{ lang.t().admin.unclearEntries }}:
                    <strong class="text-rose-700">{{ unclearForSource(source.id) }}</strong>
                  </span>
                </div>

                @if (supabase.isSuperAdmin()) {
                  <div class="mt-4 border-t border-[#D8E2EF] pt-3">
                    <label class="block text-xs font-semibold text-[#102D50]">
                      {{ lang.t().admin.uploadPosterScan }}
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      (change)="onUploadSource($event, source.id)"
                      class="mt-1.5 block w-full text-xs text-[#50627A] file:mr-3 file:rounded-[8px] file:border-0 file:bg-[#E9F0FF] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#155EEF] hover:file:bg-blue-100"
                    />
                    @if (source.image_storage_path) {
                      <p class="mt-1.5 truncate text-[11px] font-medium text-[#16A34A]">
                        Uploaded: {{ source.image_storage_path }}
                      </p>
                    }
                  </div>
                }
              </div>
            }
          </section>

          @if (uploadStatus()) {
            <div class="rounded-[10px] border border-[#D8E2EF] bg-[#E9F0FF] p-3 text-xs font-medium text-[#102D50]">
              {{ uploadStatus() }}
            </div>
          }

          <div class="flex flex-wrap gap-3">
            <a
              routerLink="/admin/entries"
              class="rounded-[9px] bg-[#102D50] px-4 py-2.5 text-[13px] font-semibold text-white no-underline hover:bg-[#155EEF]"
            >
              {{ lang.t().admin.entriesTitle }}
            </a>
            <a
              routerLink="/admin/buses"
              class="rounded-[9px] border border-[#D8E2EF] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#102D50] no-underline hover:border-[#155EEF] hover:text-[#155EEF]"
            >
              {{ lang.t().admin.busOperatorsTitle }}
            </a>
            <a
              routerLink="/admin/verify"
              class="rounded-[9px] border border-[#D8E2EF] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#102D50] no-underline hover:border-[#155EEF] hover:text-[#155EEF]"
            >
              {{ lang.t().admin.verifyQueueTitle }} ({{ unclearCount() + unverifiedCount() }})
            </a>
          </div>
        }
      </main>
    </ion-content>
  `,
})
export class AdminDashboardPage implements OnInit {
  readonly lang = inject(LanguageService);
  readonly supabase = inject(SupabaseService);

  readonly loading = signal<boolean>(true);
  readonly sources = signal<Record<SourceId, ScheduleSource>>(FIXED_SOURCES);
  readonly schedules = signal<BusSchedule[]>([]);
  readonly uploadStatus = signal<string | null>(null);

  readonly sourceList = computed(() => [this.sources().poster_1, this.sources().poster_2]);
  readonly verifiedCount = computed(
    () => this.schedules().filter((s) => s.verification_status === 'verified').length
  );
  readonly unclearCount = computed(
    () => this.schedules().filter((s) => s.verification_status === 'unclear').length
  );
  readonly unverifiedCount = computed(
    () => this.schedules().filter((s) => s.verification_status === 'unverified').length
  );

  constructor() {
    addIcons({ addOutline });
  }

  async ngOnInit(): Promise<void> {
    await this.loadOverview();
  }

  async loadOverview(): Promise<void> {
    this.loading.set(true);
    try {
      const [sources, schedules] = await Promise.all([
        this.supabase.fetchSources(),
        this.supabase.fetchAllSchedulesForAdmin(),
      ]);
      this.sources.set(sources);
      this.schedules.set(schedules);
    } finally {
      this.loading.set(false);
    }
  }

  countForSource(sourceId: SourceId): number {
    return this.schedules().filter((s) => s.source_id === sourceId).length;
  }

  unclearForSource(sourceId: SourceId): number {
    return this.schedules().filter(
      (s) => s.source_id === sourceId && s.verification_status === 'unclear'
    ).length;
  }

  async onUploadSource(event: Event, sourceId: SourceId): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadStatus.set(null);
    try {
      const path = await this.supabase.uploadSourceImage(sourceId, file);
      this.uploadStatus.set(`Uploaded ${sourceId} image to ${path}`);
      await this.loadOverview();
    } catch (err) {
      this.uploadStatus.set(err instanceof Error ? err.message : 'Upload failed.');
    }
  }
}
