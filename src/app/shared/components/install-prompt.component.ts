import { Component, inject, signal } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline, downloadOutline, shareOutline } from 'ionicons/icons';
import { LanguageService } from '../../core/services/language.service';
import { PwaInstallService } from '../../core/services/pwa-install.service';

@Component({
  selector: 'app-install-prompt',
  standalone: true,
  imports: [IonIcon],
  template: `
    @if (pwa.canPromptInstall()) {
      <section class="bf-no-print w-full px-4 pt-3 sm:px-8 lg:px-[72px]">
        <div class="mx-auto flex max-w-[1296px] items-center justify-between gap-3 rounded-[14px] border border-[#0F766E]/30 bg-white/95 px-3.5 py-2.5 shadow-sm">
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
              @if (showIosHint()) {
                <p class="text-[11px] font-medium text-[#4B6066]">
                  {{
                    lang.language() === 'ml'
                      ? 'Share ബട്ടൺ അമർത്തി "Add to Home Screen" തിരഞ്ഞെടുക്കുക.'
                      : 'Tap Share and choose "Add to Home Screen".'
                  }}
                </p>
              } @else {
                <p class="truncate text-[11px] text-[#4B6066]">
                  {{
                    lang.language() === 'ml'
                      ? 'ഹോം സ്ക്രീനിൽ ചേർത്ത് വേഗത്തിൽ സമയം നോക്കാം.'
                      : 'Add to your home screen for quick offline access.'
                  }}
                </p>
              }
            </div>
          </div>

          <div class="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              (click)="onInstall()"
              class="inline-flex items-center gap-1 rounded-full bg-[#0F766E] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#0B5D57]"
            >
              <ion-icon [name]="pwa.hasNativePrompt() ? 'download-outline' : 'share-outline'" class="text-[14px]" />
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
      </section>
    }
  `,
})
export class InstallPromptComponent {
  readonly pwa = inject(PwaInstallService);
  readonly lang = inject(LanguageService);
  readonly showIosHint = signal(false);

  constructor() {
    addIcons({ downloadOutline, closeOutline, shareOutline });
  }

  async onInstall(): Promise<void> {
    if (this.pwa.hasNativePrompt()) {
      await this.pwa.promptInstall();
    } else {
      this.showIosHint.set(true);
    }
  }
}
