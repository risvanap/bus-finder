import { Component, Input, inject } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, helpCircleOutline, warningOutline } from 'ionicons/icons';
import { VerificationStatus } from '../../core/models/timetable.models';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-verification-badge',
  standalone: true,
  imports: [IonIcon],
  template: `
    @switch (status) {
      @case ('verified') {
        <span
          class="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-900"
        >
          <ion-icon name="checkmark-circle-outline" class="text-sm text-[#16A34A]" />
          {{ lang.t().verification.verified }}
        </span>
      }
      @case ('unclear') {
        <span
          class="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-900"
        >
          <ion-icon name="warning-outline" class="text-sm text-rose-700" />
          {{ lang.t().verification.unclear }}
        </span>
      }
      @default {
        <span
          class="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
        >
          <ion-icon name="help-circle-outline" class="text-sm text-slate-500" />
          {{ lang.t().verification.unverified }}
        </span>
      }
    }
  `,
})
export class VerificationBadgeComponent {
  readonly lang = inject(LanguageService);

  @Input({ required: true }) status!: VerificationStatus;

  constructor() {
    addIcons({ checkmarkCircleOutline, warningOutline, helpCircleOutline });
  }
}
