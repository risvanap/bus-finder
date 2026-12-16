import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { documentTextOutline, warningOutline } from 'ionicons/icons';
import {
  BusSchedule,
  FIXED_DIRECTIONS,
  FIXED_SOURCES,
  ScheduleSource,
  SourceId,
} from '../../core/models/timetable.models';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { MobileNavComponent } from '../../shared/components/mobile-nav.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { VerificationBadgeComponent } from '../../shared/components/verification-badge.component';

@Component({
  selector: 'app-posters-archive-page',
  standalone: true,
  imports: [
    RouterLink,
    IonContent,
    IonIcon,
    PageHeaderComponent,
    VerificationBadgeComponent,
    MobileNavComponent,
  ],
  template: `
    <app-page-header [showBack]="true" backHref="/" />

    <ion-content>
      <main class="mx-auto max-w-4xl space-y-6 px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        <header>
          <h1 class="text-2xl font-bold text-[#172033]">{{ lang.t().posters.pageTitle }}</h1>
          <p class="mt-1 text-sm text-slate-600">{{ lang.t().posters.pageSubtitle }}</p>
        </header>

        <div class="grid gap-4 md:grid-cols-2">
          @for (source of sourceList(); track source.id) {
            <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div class="flex items-start gap-3">
                <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#102D50]">
                  <ion-icon name="document-text-outline" class="text-xl" />
                </span>
                <div>
                  <h2 class="text-base font-bold text-[#172033]">
                    {{ lang.pick(source.title_en, source.title_ml) }}
                  </h2>
                  <p class="mt-1 text-xs font-semibold text-slate-700">
                    {{ lang.t().posters.publicationDateLabel }}:
                    <span [class]="source.is_date_known ? 'text-amber-900' : 'text-rose-800'">
                      {{ lang.pick(source.date_note_en, source.date_note_ml) }}
                    </span>
                  </p>
                </div>
              </div>

              <p class="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                {{ lang.pick(source.historical_disclaimer_en, source.historical_disclaimer_ml) }}
              </p>

              <div class="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img
                  [src]="source.id === 'poster_1' ? 'posters/poster-1.jpg' : 'posters/poster-2.jpg'"
                  [alt]="lang.pick(source.title_en, source.title_ml)"
                  class="max-h-80 w-full object-contain"
                  loading="lazy"
                />
              </div>

              <div class="mt-4">
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {{ lang.t().posters.directionsCovered }}
                </p>
                <ul class="mt-2 space-y-1.5">
                  @for (dir of directionsForSource(source.id); track dir.id) {
                    <li>
                      <a
                        [routerLink]="['/routes', dir.slug]"
                        class="text-sm font-semibold text-[#155EEF] underline-offset-2 hover:underline"
                      >
                        {{ lang.pick(dir.direction_label_en, dir.direction_label_ml) }}
                      </a>
                    </li>
                  }
                </ul>
              </div>
            </article>
          }
        </div>

        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div class="flex items-center gap-2">
            <ion-icon name="warning-outline" class="text-lg text-rose-700" />
            <h2 class="text-base font-bold text-[#172033]">{{ lang.t().posters.flaggedItemsTitle }}</h2>
          </div>

          @if (unclearSchedules().length === 0) {
            <p class="mt-3 text-sm text-slate-600">{{ lang.t().posters.noFlaggedItems }}</p>
          } @else {
            <div class="mt-4 space-y-3">
              @for (item of unclearSchedules(); track item.id) {
                <div class="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 text-sm">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="bf-time font-bold text-[#172033]">
                      {{ item.raw_time_text }} — {{ item.raw_poster_text }}
                    </span>
                    <app-verification-badge [status]="item.verification_status" />
                  </div>
                  <p class="mt-1.5 text-xs text-rose-900">
                    {{ lang.pick(item.unclear_reason_en, item.unclear_reason_ml) }}
                  </p>
                </div>
              }
            </div>
          }
        </section>
      </main>
    </ion-content>

    <app-mobile-nav />
  `,
})
export class PostersArchivePage implements OnInit {
  readonly lang = inject(LanguageService);
  private readonly supabase = inject(SupabaseService);

  readonly sources = signal<Record<SourceId, ScheduleSource>>(FIXED_SOURCES);
  readonly schedules = signal<BusSchedule[]>([]);

  readonly sourceList = computed(() => [this.sources().poster_1, this.sources().poster_2]);
  readonly unclearSchedules = computed(() =>
    this.schedules().filter((s) => s.verification_status === 'unclear')
  );

  constructor() {
    addIcons({ documentTextOutline, warningOutline });
  }

  async ngOnInit(): Promise<void> {
    try {
      const [sources, schedules] = await Promise.all([
        this.supabase.fetchSources(),
        this.supabase.fetchActiveSchedules(),
      ]);
      this.sources.set(sources);
      this.schedules.set(schedules);
    } catch {
      // Retain default metadata
    }
  }

  directionsForSource(sourceId: SourceId) {
    return FIXED_DIRECTIONS.filter((d) => d.source_id === sourceId);
  }
}
