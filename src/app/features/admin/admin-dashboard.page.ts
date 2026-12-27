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

    <ion-content>
      <app-admin-subnav />

      <main class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <header class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
              TIMETABLE MANAGEMENT
            </p>
            <h1 class="mt-0.5 text-[28px] font-bold tracking-[-0.02em] text-[#0B3B3C]">
              {{ lang.t().admin.dashboardTitle }}
            </h1>
          </div>

          <a
            routerLink="/admin/entries"
            class="inline-flex items-center gap-1.5 rounded-[10px] bg-[#EA580C] px-4 py-2.5 text-[13px] font-bold text-white no-underline transition hover:bg-[#C2410C]"
          >
            <ion-icon name="add-outline" class="text-base" />
            <span>{{ lang.t().admin.addEntryTitle }}</span>
          </a>
        </header>

        @if (loading()) {
          <div class="flex items-center justify-center py-10 text-[#4B6066]">
            <ion-spinner name="crescent" class="mr-2" />
            <span class="text-sm">{{ lang.t().route.loading }}</span>
          </div>
        } @else {
          <!-- Unified Teal/Orange Metric Cards -->
          <section class="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-5">
              <p class="text-xs font-semibold text-[#4B6066]">{{ lang.t().admin.totalEntries }}</p>
              <p class="bf-time mt-1.5 text-[30px] font-extrabold text-[#0B3B3C]">
                {{ schedules().length }}
              </p>
            </div>
            <div class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-5">
              <p class="text-xs font-semibold text-[#4B6066]">{{ lang.t().admin.verifiedEntries }}</p>
              <p class="bf-time mt-1.5 text-[30px] font-extrabold text-[#16A34A]">
                {{ verifiedCount() }}
              </p>
            </div>
            <div class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-5">
              <p class="text-xs font-semibold text-[#4B6066]">{{ lang.t().admin.unclearEntries }}</p>
              <p class="bf-time mt-1.5 text-[30px] font-extrabold text-rose-700">
                {{ unclearCount() }}
              </p>
            </div>
            <div class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-5">
              <p class="text-xs font-semibold text-[#4B6066]">{{ lang.t().admin.unverifiedEntries }}</p>
              <p class="bf-time mt-1.5 text-[30px] font-extrabold text-[#0F766E]">
                {{ unverifiedCount() }}
              </p>
            </div>
          </section>

          <section class="grid gap-4 md:grid-cols-2">
            @for (source of sourceList(); track source.id) {
              <div class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-5">
                <h2 class="text-[16px] font-bold text-[#0B3B3C]">
                  {{ lang.pick(source.title_en, source.title_ml) }}
                </h2>
                <p class="mt-1 text-xs font-medium text-[#4B6066]">
                  {{ lang.pick(source.date_note_en, source.date_note_ml) }}
                </p>

                <div class="mt-3 flex flex-wrap gap-4 text-xs text-[#4B6066]">
                  <span>
                    {{ lang.t().admin.totalEntries }}:
                    <strong class="text-[#0B3B3C]">{{ countForSource(source.id) }}</strong>
                  </span>
                  <span>
                    {{ lang.t().admin.unclearEntries }}:
                    <strong class="text-rose-700">{{ unclearForSource(source.id) }}</strong>
                  </span>
                </div>

                @if (supabase.isSuperAdmin()) {
                  <div class="mt-4 border-t border-[#D5E3E4] pt-3">
                    <label class="block text-xs font-semibold text-[#0B3B3C]">
                      {{ lang.t().admin.uploadPosterScan }}
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      (change)="onUploadSource($event, source.id)"
                      class="mt-1.5 block w-full text-xs text-[#4B6066] file:mr-3 file:rounded-[8px] file:border-0 file:bg-teal-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#0F766E] hover:file:bg-teal-100"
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
            <div class="rounded-[10px] border border-teal-200 bg-teal-50 p-3 text-xs font-medium text-[#0B3B3C]">
              {{ uploadStatus() }}
            </div>
          }

          <div class="flex flex-wrap gap-3">
            <a
              routerLink="/admin/entries"
              class="rounded-[10px] bg-[#0B3B3C] px-4 py-2.5 text-[13px] font-bold text-white no-underline transition hover:bg-[#0F5257]"
            >
              {{ lang.t().admin.entriesTitle }}
            </a>
            <a
              routerLink="/admin/buses"
              class="rounded-[10px] border border-[#D5E3E4] bg-white px-4 py-2.5 text-[13px] font-bold text-[#0B3B3C] no-underline transition hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              {{ lang.t().admin.busOperatorsTitle }}
            </a>
            <a
              routerLink="/admin/verify"
              class="rounded-[10px] border border-[#D5E3E4] bg-white px-4 py-2.5 text-[13px] font-bold text-[#0B3B3C] no-underline transition hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              {{ lang.t().admin.verifyQueueTitle }} ({{ unclearCount() + unverifiedCount() }})
            </a>
            <a
              routerLink="/qr-poster"
              class="rounded-[10px] border border-orange-200 bg-orange-50 px-4 py-2.5 text-[13px] font-bold text-[#C2410C] no-underline transition hover:bg-orange-100"
            >
              {{ lang.t().qrPoster.linkLabel }}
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
