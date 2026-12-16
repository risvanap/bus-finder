import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowForwardOutline, logOutOutline } from 'ionicons/icons';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';

@Component({
  selector: 'app-admin-subnav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IonIcon],
  template: `
    <div class="border-b border-[#D8E2EF] bg-white">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <nav class="flex flex-wrap items-center gap-1.5" aria-label="Admin sections">
          <a
            routerLink="/admin/dashboard"
            routerLinkActive="bg-[#E9F0FF] text-[#155EEF]"
            class="rounded-[9px] px-3 py-1.5 text-xs font-semibold text-[#50627A] no-underline transition hover:bg-slate-100 sm:text-sm"
          >
            {{ lang.t().admin.dashboardTitle }}
          </a>
          <a
            routerLink="/admin/entries"
            routerLinkActive="bg-[#E9F0FF] text-[#155EEF]"
            class="rounded-[9px] px-3 py-1.5 text-xs font-semibold text-[#50627A] no-underline transition hover:bg-slate-100 sm:text-sm"
          >
            {{ lang.t().admin.entriesTitle }}
          </a>
          <a
            routerLink="/admin/buses"
            routerLinkActive="bg-[#E9F0FF] text-[#155EEF]"
            class="rounded-[9px] px-3 py-1.5 text-xs font-semibold text-[#50627A] no-underline transition hover:bg-slate-100 sm:text-sm"
          >
            {{ lang.t().admin.busOperatorsTitle }}
          </a>
          <a
            routerLink="/admin/verify"
            routerLinkActive="bg-[#E9F0FF] text-[#155EEF]"
            class="rounded-[9px] px-3 py-1.5 text-xs font-semibold text-[#50627A] no-underline transition hover:bg-slate-100 sm:text-sm"
          >
            {{ lang.t().admin.verifyQueueTitle }}
          </a>
          <a
            routerLink="/admin/audit-log"
            routerLinkActive="bg-[#E9F0FF] text-[#155EEF]"
            class="rounded-[9px] px-3 py-1.5 text-xs font-semibold text-[#50627A] no-underline transition hover:bg-slate-100 sm:text-sm"
          >
            {{ lang.t().admin.auditLogTitle }}
          </a>
        </nav>

        <div class="flex items-center gap-2.5">
          <a
            routerLink="/"
            class="hidden items-center gap-1 rounded-[9px] border border-[#D8E2EF] px-3 py-1.5 text-xs font-semibold text-[#102D50] no-underline hover:border-[#155EEF] sm:inline-flex"
          >
            <span>Public site</span>
            <ion-icon name="arrow-forward-outline" class="text-sm" />
          </a>
          <button
            type="button"
            (click)="logout()"
            class="inline-flex items-center gap-1.5 rounded-[9px] border border-[#D8E2EF] bg-white px-3 py-1.5 text-xs font-semibold text-[#102D50] transition hover:border-rose-300 hover:text-rose-800"
          >
            <ion-icon name="log-out-outline" class="text-sm" />
            {{ lang.t().admin.signOut }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class AdminSubnavComponent {
  readonly lang = inject(LanguageService);
  readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);

  constructor() {
    addIcons({ logOutOutline, arrowForwardOutline });
  }

  async logout(): Promise<void> {
    await this.supabase.signOut();
    await this.router.navigateByUrl('/admin/login');
  }
}
