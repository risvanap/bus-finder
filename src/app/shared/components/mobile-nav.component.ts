import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  busOutline,
  homeOutline,
  informationCircleOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { LanguageService } from '../../core/services/language.service';
import { ViewModeService } from '../../core/services/view-mode.service';

@Component({
  selector: 'app-mobile-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IonIcon],
  template: `
    @if (viewMode.isMobileView()) {
      <nav
        aria-label="Mobile navigation"
        class="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 gap-1 border-t border-[#D5E3E4] bg-white/95 px-3 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md"
      >
        <a
          routerLink="/"
          routerLinkActive="bg-teal-50 text-[#0F766E]"
          [routerLinkActiveOptions]="{ exact: true }"
          class="flex min-h-[48px] flex-col items-center justify-center gap-[3px] rounded-[10px] py-1.5 text-[10px] font-semibold text-[#4B6066] no-underline"
        >
          <ion-icon name="home-outline" class="text-[19px]" />
          <span>{{ lang.t().nav.home }}</span>
        </a>
        <a
          routerLink="/routes/towards-wandoor"
          routerLinkActive="bg-orange-50 text-[#EA580C]"
          class="flex min-h-[48px] flex-col items-center justify-center gap-[3px] rounded-[10px] py-1.5 text-[10px] font-semibold text-[#4B6066] no-underline"
        >
          <ion-icon name="bus-outline" class="text-[19px]" />
          <span>{{ lang.t().nav.timetables }}</span>
        </a>
        <a
          routerLink="/about"
          routerLinkActive="bg-indigo-50 text-[#4338CA]"
          class="flex min-h-[48px] flex-col items-center justify-center gap-[3px] rounded-[10px] py-1.5 text-[10px] font-semibold text-[#4B6066] no-underline"
        >
          <ion-icon name="information-circle-outline" class="text-[19px]" />
          <span>{{ lang.t().nav.about }}</span>
        </a>
        <a
          routerLink="/admin/login"
          routerLinkActive="bg-emerald-50 text-[#047857]"
          class="flex min-h-[48px] flex-col items-center justify-center gap-[3px] rounded-[10px] py-1.5 text-[10px] font-semibold text-[#4B6066] no-underline"
        >
          <ion-icon name="shield-checkmark-outline" class="text-[19px]" />
          <span>{{ lang.t().nav.admin }}</span>
        </a>
      </nav>
    }
  `,
})
export class MobileNavComponent {
  readonly lang = inject(LanguageService);
  readonly viewMode = inject(ViewModeService);

  constructor() {
    addIcons({
      homeOutline,
      busOutline,
      informationCircleOutline,
      shieldCheckmarkOutline,
    });
  }
}
