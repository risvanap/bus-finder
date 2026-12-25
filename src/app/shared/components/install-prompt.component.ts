import { Component, inject, signal } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline, downloadOutline, phonePortraitOutline, shareOutline } from 'ionicons/icons';
import { LanguageService } from '../../core/services/language.service';
import { PwaInstallService } from '../../core/services/pwa-install.service';

@Component({
  selector: 'app-install-prompt',
  standalone: true,
  imports: [IonIcon],
  template: `
    @if (pwa.canPromptInstall()) {
      <section class="bf-no-print w-full px-4 pt-3 sm:px-8 lg:px-[72px]">
        <div class="mx-auto max-w-[1296px] overflow-hidden rounded-[14px] border border-[#0F766E]/35 bg-white/95 shadow-sm">
          <div class="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <div class="flex min-w-0 items-center gap-2.5">
              <img
                src="assets/images/bus-thumb.jpg"
                alt=""
                class="h-9 w-9 shrink-0 rounded-[9px] border border-[#D5E3E4] object-cover"
              />
              <div class="min-w-0">
                <p class="truncate text-[13px] font-bold text-[#0B3B3C]">
                  {{ lang.language() === 'ml' ? 'ആപ്പ് ആയി ഇൻസ്റ്റാൾ ചെയ്യുക' : 'Install BUS FINDER App' }}
                </p>
                <p class="truncate text-[11px] text-[#4B6066]">
                  {{
                    lang.language() === 'ml'
                      ? 'ഹോം സ്ക്രീനിൽ ചേർത്ത് വേഗത്തിൽ സമയം നോക്കാം.'
                      : 'Add to your home screen for quick offline access.'
                  }}
                </p>
              </div>
            </div>

            <div class="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                (click)="onInstall()"
                class="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#0B5D57]"
              >
                <ion-icon
                  [name]="pwa.hasNativePrompt() ? 'download-outline' : pwa.isIos() ? 'share-outline' : 'phone-portrait-outline'"
                  class="text-[14px]"
                />
                <span>{{ lang.language() === 'ml' ? 'ഇൻസ്റ്റാൾ' : 'Install' }}</span>
              </button>
              <button
                type="button"
                (click)="pwa.dismiss()"
                [attr.aria-label]="lang.language() === 'ml' ? 'അടയ്ക്കുക' : 'Dismiss'"
                class="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <ion-icon name="close-outline" class="text-[18px]" />
              </button>
            </div>
          </div>

          @if (showGuide()) {
            <div class="border-t border-[#E6EFF0] bg-teal-50/70 px-4 py-3 text-[12px] text-[#0B3B3C]">
              @if (pwa.isIos()) {
                <p class="font-bold">
                  {{ lang.language() === 'ml' ? 'iPhone / iPad-ൽ ഇൻസ്റ്റാൾ ചെയ്യാൻ:' : 'To install on iPhone / iPad:' }}
                </p>
                <p class="mt-1 text-[#4B6066]">
                  {{
                    lang.language() === 'ml'
                      ? '1. താഴെയുള്ള Share ബട്ടൺ അമർത്തുക → 2. "Add to Home Screen" തിരഞ്ഞെടുക്കുക → 3. "Add" അമർത്തുക.'
                      : '1. Tap the Share button → 2. Choose "Add to Home Screen" → 3. Tap "Add".'
                  }}
                </p>
              } @else if (pwa.isAndroid()) {
                <p class="font-bold">
                  {{ lang.language() === 'ml' ? 'Android ഫോണിൽ ഇൻസ്റ്റാൾ ചെയ്യാൻ:' : 'To install on Android:' }}
                </p>
                <p class="mt-1 text-[#4B6066]">
                  {{
                    lang.language() === 'ml'
                      ? '1. Chrome മെനു (⋮) തുറക്കുക → 2. "Install app" അല്ലെങ്കിൽ "Add to Home screen" തിരഞ്ഞെടുക്കുക → 3. "Install" അമർത്തുക.'
                      : '1. Open the Chrome menu (⋮) → 2. Tap "Install app" or "Add to Home screen" → 3. Confirm "Install".'
                  }}
                </p>
              } @else {
                <p class="font-bold">
                  {{ lang.language() === 'ml' ? 'കമ്പ്യൂട്ടറിൽ (Chrome / Edge) ഇൻസ്റ്റാൾ ചെയ്യാൻ:' : 'To install on PC (Chrome / Edge):' }}
                </p>
                <p class="mt-1 text-[#4B6066]">
                  {{
                    lang.language() === 'ml'
                      ? 'ബ്രൗസർ അഡ്രസ് ബാറിന്റെ വലതുവശത്തുള്ള Install (⊕) ഐക്കൺ ക്ലിക്ക് ചെയ്യുക, അല്ലെങ്കിൽ മെനു (⋮) → "Install BUS FINDER" തിരഞ്ഞെടുക്കുക.'
                      : 'Click the Install icon (⊕) in the address bar, or open menu (⋮) → "Install BUS FINDER".'
                  }}
                </p>
              }
            </div>
          }
        </div>
      </section>
    }
  `,
})
export class InstallPromptComponent {
  readonly pwa = inject(PwaInstallService);
  readonly lang = inject(LanguageService);
  readonly showGuide = signal(false);

  constructor() {
    addIcons({ downloadOutline, closeOutline, shareOutline, phonePortraitOutline });
  }

  async onInstall(): Promise<void> {
    if (this.pwa.hasNativePrompt()) {
      const outcome = await this.pwa.promptInstall();
      if (outcome !== 'accepted') {
        this.showGuide.set(true);
      }
    } else {
      this.showGuide.update((v) => !v);
    }
  }
}
