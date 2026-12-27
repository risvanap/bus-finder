import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  checkmarkCircleOutline,
  gitBranchOutline,
  languageOutline,
  logoWhatsapp,
  qrCodeOutline,
} from 'ionicons/icons';
import { LanguageService } from '../../core/services/language.service';
import { ViewModeService } from '../../core/services/view-mode.service';
import { WhatsAppShareService } from '../../core/services/whatsapp-share.service';
import { MobileNavComponent } from '../../shared/components/mobile-nav.component';
import { PageFooterComponent } from '../../shared/components/page-footer.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [RouterLink, IonContent, IonIcon, PageHeaderComponent, PageFooterComponent, MobileNavComponent],
  template: `
    <app-page-header [showBack]="true" backHref="/" />

    <ion-content>
      <div class="flex min-h-full flex-col">
        <main
          class="mx-auto w-full max-w-[960px] flex-1 space-y-5 px-4 pt-5 sm:px-8"
          [class]="viewMode.isMobileView() ? 'pb-24' : 'pb-12'"
        >
          <!-- Hero Banner with Bus Photo Background -->
          <section
            class="rounded-[18px] bg-cover bg-center px-6 py-8 text-white shadow-md sm:px-8"
            style="background-image: linear-gradient(115deg, rgba(11, 59, 60, 0.92) 0%, rgba(15, 82, 87, 0.80) 60%, rgba(234, 88, 12, 0.45) 100%), url('assets/images/bus-hero-bg.jpg');"
          >
            <span class="inline-flex items-center rounded-full bg-[#EA580C] px-3 py-1 text-[11px] font-bold text-white">
              {{ lang.t().appName }}
            </span>
            <h1 class="mt-3 text-[28px] font-bold tracking-[-0.02em] text-white sm:text-[34px]">
              {{ lang.t().about.pageTitle }}
            </h1>
            <p class="mt-1.5 text-[14px] text-teal-50">
              {{ lang.t().about.scopeBody }}
            </p>
          </section>

          <div class="grid gap-4" [class]="viewMode.isDesktopView() ? 'grid-cols-2' : 'grid-cols-1'">
            <article class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-5">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-teal-50 text-[#0F766E]">
                <ion-icon name="git-branch-outline" class="text-[20px]" />
              </span>
              <h2 class="mt-3 text-[18px] font-bold text-[#0B3B3C]">
                {{ lang.t().about.rulesTitle }}
              </h2>
              <ul class="mt-3 space-y-2">
                @for (rule of lang.t().about.rules; track rule) {
                  <li class="flex items-start gap-2 text-[13px] text-[#4B6066]">
                    <ion-icon name="checkmark-circle-outline" class="mt-0.5 shrink-0 text-base text-[#16A34A]" />
                    <span>{{ rule }}</span>
                  </li>
                }
              </ul>
            </article>

            <article class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-5">
              <span class="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-indigo-50 text-[#4338CA]">
                <ion-icon name="language-outline" class="text-[20px]" />
              </span>
              <h2 class="mt-3 text-[18px] font-bold text-[#0B3B3C]">
                {{ lang.t().about.malayalamSupportTitle }}
              </h2>
              <p class="mt-2 text-[13px] leading-relaxed text-[#4B6066]">
                {{ lang.t().about.malayalamSupportBody }}
              </p>
            </article>

            <!-- WhatsApp Timing Feedback Card -->
            <article class="bf-glass-card flex flex-col justify-between gap-3 rounded-[16px] border border-[#D5E3E4] p-5">
              <div>
                <span class="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-orange-50 text-[#EA580C]">
                  <ion-icon name="logo-whatsapp" class="text-[20px]" />
                </span>
                <h2 class="mt-3 text-[18px] font-bold text-[#0B3B3C]">
                  {{ lang.t().feedback.aboutCardTitle }}
                </h2>
                <p class="mt-2 text-[13px] leading-relaxed text-[#4B6066]">
                  {{ lang.t().feedback.aboutCardBody }}
                </p>
              </div>
              <button
                type="button"
                (click)="reportChange()"
                class="inline-flex w-fit items-center gap-1.5 rounded-[10px] bg-[#EA580C] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#C2410C]"
              >
                <ion-icon name="logo-whatsapp" class="text-[16px]" />
                <span>{{ lang.t().feedback.reportTimingChange }}</span>
              </button>
            </article>

            <!-- Bus Stop QR Code Poster Card -->
            <article class="bf-glass-card flex flex-col justify-between gap-3 rounded-[16px] border border-[#D5E3E4] p-5">
              <div>
                <span class="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-teal-50 text-[#0F766E]">
                  <ion-icon name="qr-code-outline" class="text-[20px]" />
                </span>
                <h2 class="mt-3 text-[18px] font-bold text-[#0B3B3C]">
                  {{ lang.t().qrPoster.pageTitle }}
                </h2>
                <p class="mt-2 text-[13px] leading-relaxed text-[#4B6066]">
                  {{ lang.t().qrPoster.subheadline }}
                </p>
              </div>
              <a
                routerLink="/qr-poster"
                class="inline-flex w-fit items-center gap-1.5 rounded-[10px] bg-[#0B3B3C] px-4 py-2 text-[12px] font-bold text-white no-underline transition hover:bg-[#0F5257]"
              >
                <ion-icon name="qr-code-outline" class="text-[16px]" />
                <span>{{ lang.t().qrPoster.linkLabel }}</span>
              </a>
            </article>
          </div>

          <section class="bf-glass-card flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[#D5E3E4] px-5 py-3.5 text-[13px]">
            <span class="font-medium text-[#4B6066]">
              {{ lang.language() === 'ml' ? 'ഡെവലപ്പർ' : 'Developed by' }}
            </span>
            <span class="font-bold text-[#0B3B3C]">Rishvan A P</span>
          </section>
        </main>

        <app-page-footer />
      </div>
    </ion-content>

    <app-mobile-nav />
  `,
})
export class AboutPage {
  readonly lang = inject(LanguageService);
  readonly viewMode = inject(ViewModeService);
  private readonly whatsapp = inject(WhatsAppShareService);

  constructor() {
    addIcons({
      gitBranchOutline,
      checkmarkCircleOutline,
      languageOutline,
      logoWhatsapp,
      qrCodeOutline,
    });
  }

  reportChange(): void {
    this.whatsapp.reportTimingChange(null, null, this.lang.language());
  }
}
