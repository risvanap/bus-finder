import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/services/language.service';
import { ViewModeService } from '../../core/services/view-mode.service';

@Component({
  selector: 'app-page-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (viewMode.isDesktopView()) {
      <footer class="border-t border-[#D5E3E4] bg-white/95 backdrop-blur-md">
        <div class="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-5 lg:px-[72px]">
          <div class="flex items-center gap-[10px]">
            <img
              src="assets/images/bus-thumb.jpg"
              alt="BUS FINDER"
              class="h-[36px] w-[36px] rounded-[10px] border border-[#D5E3E4] object-cover"
            />
            <div class="flex flex-col leading-[1.35]">
              <span class="text-[15px] font-bold text-[#0B3B3C]">{{ lang.t().appName }}</span>
              <span class="text-[8px] font-semibold uppercase tracking-wider text-[#0F766E]">
                {{ lang.t().appTagline }}
              </span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-4">
            <a
              routerLink="/qr-poster"
              class="text-[12px] font-semibold text-[#0F766E] no-underline hover:underline"
            >
              {{ lang.t().qrPoster.linkLabel }}
            </a>
            <p class="text-[12px] font-medium text-[#4B6066]">
              {{ lang.language() === 'ml' ? 'ഡെവലപ്പർ: ' : 'Developed by ' }}
              <span class="font-bold text-[#0B3B3C]">Rishvan A P</span>
            </p>
          </div>
        </div>
      </footer>
    } @else {
      <footer class="border-t border-[#D5E3E4] bg-white/95 px-4 pb-20 pt-3.5 text-center backdrop-blur-md">
        <div class="flex flex-col items-center gap-1">
          <a
            routerLink="/qr-poster"
            class="text-[11px] font-semibold text-[#0F766E] no-underline hover:underline"
          >
            {{ lang.t().qrPoster.linkLabel }}
          </a>
          <p class="text-[11px] font-medium text-[#4B6066]">
            {{ lang.language() === 'ml' ? 'ഡെവലപ്പർ: ' : 'Developed by ' }}
            <span class="font-bold text-[#0B3B3C]">Rishvan A P</span>
          </p>
        </div>
      </footer>
    }
  `,
})
export class PageFooterComponent {
  readonly lang = inject(LanguageService);
  readonly viewMode = inject(ViewModeService);
}
