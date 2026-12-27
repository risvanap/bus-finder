import { Component, inject } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  busOutline,
  cameraOutline,
  downloadOutline,
  logoWhatsapp,
  printOutline,
  qrCodeOutline,
  timeOutline,
} from 'ionicons/icons';
import { FIXED_DIRECTIONS } from '../../core/models/timetable.models';
import { LanguageService } from '../../core/services/language.service';
import { ViewModeService } from '../../core/services/view-mode.service';
import { WhatsAppShareService } from '../../core/services/whatsapp-share.service';
import { MobileNavComponent } from '../../shared/components/mobile-nav.component';
import { PageFooterComponent } from '../../shared/components/page-footer.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';

@Component({
  selector: 'app-qr-poster-page',
  standalone: true,
  imports: [IonContent, IonIcon, PageHeaderComponent, PageFooterComponent, MobileNavComponent],
  template: `
    <app-page-header [showBack]="true" backHref="/" />

    <ion-content>
      <div class="flex min-h-full flex-col">
        <main
          class="mx-auto w-full max-w-[780px] flex-1 space-y-5 px-4 pt-5 sm:px-8"
          [class]="viewMode.isMobileView() ? 'pb-24' : 'pb-12'"
        >
          <!-- Action Toolbar (Hidden when printing) -->
          <section class="bf-no-print bf-glass-card flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#D5E3E4] p-4">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                BUS FINDER
              </p>
              <h1 class="text-[18px] font-bold text-[#0B3B3C]">
                {{ lang.t().qrPoster.pageTitle }}
              </h1>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                (click)="printPoster()"
                class="inline-flex items-center gap-1.5 rounded-[10px] bg-[#0B3B3C] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#0F5257]"
              >
                <ion-icon name="print-outline" class="text-[16px]" />
                <span>{{ lang.t().qrPoster.printButton }}</span>
              </button>

              <a
                href="assets/images/bus-finder-qr.png"
                download="bus-finder-qr-code.png"
                class="inline-flex items-center gap-1.5 rounded-[10px] border border-[#D5E3E4] bg-white px-4 py-2 text-[12px] font-bold text-[#0B3B3C] no-underline transition hover:border-[#0F766E]"
              >
                <ion-icon name="download-outline" class="text-[16px]" />
                <span>{{ lang.t().qrPoster.downloadButton }}</span>
              </a>

              <button
                type="button"
                (click)="sharePoster()"
                class="inline-flex items-center gap-1.5 rounded-[10px] border border-green-200 bg-green-50 px-4 py-2 text-[12px] font-bold text-[#15803D] transition hover:bg-green-100"
              >
                <ion-icon name="logo-whatsapp" class="text-[16px]" />
                <span>{{ lang.t().qrPoster.shareButton }}</span>
              </button>
            </div>
          </section>

          <!-- Printable A4 Poster Card (Always crisp light print colors) -->
          <article
            class="bf-qr-poster mx-auto overflow-hidden rounded-[22px] border-[3px] border-[#0B3B3C] bg-white text-[#142429] shadow-xl"
            style="max-width: 620px; -webkit-print-color-adjust: exact; print-color-adjust: exact;"
          >
            <!-- Top Poster Banner -->
            <div
              class="bg-cover bg-center px-6 py-7 text-center text-white sm:px-8"
              style="background-image: linear-gradient(125deg, rgba(11, 59, 60, 0.94) 0%, rgba(15, 82, 87, 0.86) 65%, rgba(234, 88, 12, 0.65) 100%), url('assets/images/bus-hero-bg.jpg');"
            >
              <div class="mx-auto inline-flex items-center gap-2.5 rounded-full bg-white/15 px-4 py-1.5 backdrop-blur-xs">
                <img
                  src="assets/images/bus-thumb.jpg"
                  alt="BUS FINDER"
                  class="h-8 w-8 rounded-lg border border-white/40 object-cover"
                />
                <span class="text-[16px] font-extrabold tracking-wide text-white">
                  BUS FINDER
                </span>
              </div>

              <h2 class="mt-4 text-[30px] font-extrabold leading-[1.2] text-white sm:text-[36px]">
                {{ lang.t().qrPoster.headline }}
              </h2>
              <p class="mt-2 text-[15px] font-semibold text-amber-100 sm:text-[16px]">
                {{ lang.t().qrPoster.subheadline }}
              </p>
            </div>

            <!-- QR Code Focus Block -->
            <div class="px-6 py-7 text-center sm:px-8">
              <div class="mx-auto inline-block rounded-[20px] border-[3px] border-[#EA580C] bg-white p-4 shadow-md">
                <img
                  src="assets/images/bus-finder-qr.svg"
                  alt="BUS FINDER QR Code — https://bus-finder-steel.vercel.app"
                  class="mx-auto h-[230px] w-[230px] sm:h-[260px] sm:w-[260px]"
                />
              </div>

              <p class="mt-4 text-[14px] font-bold text-[#0B3B3C]">
                {{ lang.t().qrPoster.scanHint }}
              </p>

              <p class="mt-1 inline-block rounded-full bg-teal-50 px-4 py-1.5 font-mono text-[13px] font-bold text-[#0F766E]">
                bus-finder-steel.vercel.app
              </p>

              <!-- 3-Step Visual Guide -->
              <div class="mt-6 grid grid-cols-3 gap-2.5 rounded-[14px] bg-[#F2F6F7] p-3.5 text-center">
                <div class="flex flex-col items-center gap-1">
                  <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0B3B3C] text-white">
                    <ion-icon name="camera-outline" class="text-[18px]" />
                  </span>
                  <span class="text-[11px] font-bold leading-snug text-[#0B3B3C] sm:text-[12px]">
                    1. {{ lang.t().qrPoster.step1 }}
                  </span>
                </div>
                <div class="flex flex-col items-center gap-1">
                  <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#EA580C] text-white">
                    <ion-icon name="qr-code-outline" class="text-[18px]" />
                  </span>
                  <span class="text-[11px] font-bold leading-snug text-[#0B3B3C] sm:text-[12px]">
                    2. {{ lang.t().qrPoster.step2 }}
                  </span>
                </div>
                <div class="flex flex-col items-center gap-1">
                  <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#16A34A] text-white">
                    <ion-icon name="time-outline" class="text-[18px]" />
                  </span>
                  <span class="text-[11px] font-bold leading-snug text-[#0B3B3C] sm:text-[12px]">
                    3. {{ lang.t().qrPoster.step3 }}
                  </span>
                </div>
              </div>

              <!-- 4 Fixed Routes List -->
              <div class="mt-6 border-t border-[#D5E3E4] pt-5">
                <p class="mb-3 flex items-center justify-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#0F766E]">
                  <ion-icon name="bus-outline" class="text-[16px]" />
                  <span>{{ lang.t().qrPoster.routesTitle }}</span>
                </p>
                <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  @for (dir of directions; track dir.id) {
                    <div class="rounded-[10px] border border-[#D5E3E4] bg-white px-3 py-2 text-[13px] font-bold text-[#0B3B3C]">
                      {{ dir.direction_label_ml }}
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Footer Strip -->
            <div class="bg-[#0B3B3C] px-6 py-3 text-center text-[12px] font-semibold text-teal-50">
              https://bus-finder-steel.vercel.app &nbsp;•&nbsp; Developed by Rishvan A P
            </div>
          </article>
        </main>

        <app-page-footer />
      </div>
    </ion-content>

    <app-mobile-nav />
  `,
})
export class QrPosterPage {
  readonly lang = inject(LanguageService);
  readonly viewMode = inject(ViewModeService);
  private readonly whatsapp = inject(WhatsAppShareService);
  readonly directions = FIXED_DIRECTIONS;

  constructor() {
    addIcons({
      printOutline,
      downloadOutline,
      logoWhatsapp,
      cameraOutline,
      qrCodeOutline,
      timeOutline,
      busOutline,
    });
  }

  printPoster(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  sharePoster(): void {
    this.whatsapp.shareSitePoster(this.lang.language());
  }
}
