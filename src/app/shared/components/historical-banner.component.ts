import { Component, Input, inject } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { informationCircleOutline } from 'ionicons/icons';
import { ScheduleSource } from '../../core/models/timetable.models';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-historical-banner',
  standalone: true,
  imports: [IonIcon],
  template: `
    <div
      role="note"
      class="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-[#102D50] shadow-xs"
    >
      <div class="flex items-start gap-3">
        <span
          class="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-[#155EEF]"
          aria-hidden="true"
        >
          <ion-icon name="information-circle-outline" class="text-xl" />
        </span>
        <div class="min-w-0 flex-1 space-y-1">
          @if (source) {
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-bold">
                {{ lang.pick(source.title_en, source.title_ml) }}
              </span>
              <span
                class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                [class]="
                  source.is_date_known
                    ? 'bg-blue-100 text-[#102D50]'
                    : 'bg-slate-200 text-slate-800'
                "
              >
                {{ lang.pick(source.date_note_en, source.date_note_ml) }}
              </span>
            </div>
            <p class="text-xs leading-relaxed text-slate-700 sm:text-sm">
              {{ lang.pick(source.historical_disclaimer_en, source.historical_disclaimer_ml) }}
            </p>
          } @else {
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-bold">{{ lang.t().disclaimer.globalTitle }}</span>
              <span class="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-900">
                {{ lang.t().disclaimer.notCurrentlyValid }}
              </span>
            </div>
            <p class="text-xs leading-relaxed text-slate-700 sm:text-sm">
              {{ lang.t().disclaimer.globalBody }}
            </p>
          }
        </div>
      </div>
    </div>
  `,
})
export class HistoricalBannerComponent {
  readonly lang = inject(LanguageService);

  @Input() source: ScheduleSource | null = null;

  constructor() {
    addIcons({ informationCircleOutline });
  }
}
