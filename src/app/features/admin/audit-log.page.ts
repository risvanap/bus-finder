import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { IonContent, IonSpinner } from '@ionic/angular/standalone';
import { ScheduleChangeLog } from '../../core/models/timetable.models';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { AdminSubnavComponent } from './admin-subnav.component';

@Component({
  selector: 'app-audit-log-page',
  standalone: true,
  imports: [DatePipe, IonContent, IonSpinner, PageHeaderComponent, AdminSubnavComponent],
  template: `
    <app-page-header [showBack]="true" backHref="/admin/dashboard" />

    <ion-content>
      <app-admin-subnav />

      <main class="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6">
        <header>
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
            AUDIT HISTORY
          </p>
          <h1 class="mt-0.5 text-[24px] font-bold text-[#0B3B3C]">{{ lang.t().admin.auditLogTitle }}</h1>
        </header>

        @if (loading()) {
          <div class="flex items-center justify-center py-10 text-[#4B6066]">
            <ion-spinner name="crescent" class="mr-2" />
            <span class="text-sm">{{ lang.t().route.loading }}</span>
          </div>
        } @else if (logs().length === 0) {
          <div class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-8 text-center text-sm text-[#4B6066]">
            {{ lang.t().admin.noAuditLogs }}
          </div>
        } @else {
          <div class="space-y-3">
            @for (log of logs(); track log.id) {
              <article class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-4 text-xs">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="rounded-full bg-teal-50 px-2.5 py-0.5 font-bold uppercase text-[#0F766E]">
                    {{ log.action }}
                  </span>
                  <span class="text-[#4B6066]">{{ log.created_at | date: 'medium' }}</span>
                </div>
                <p class="mt-2 font-mono text-[11px] text-[#4B6066]">
                  Schedule ID: {{ log.schedule_id ?? 'deleted' }}
                </p>
                @if (log.comment) {
                  <p class="mt-1 text-[#142429]">{{ log.comment }}</p>
                }
              </article>
            }
          </div>
        }
      </main>
    </ion-content>
  `,
})
export class AuditLogPage implements OnInit {
  readonly lang = inject(LanguageService);
  private readonly supabase = inject(SupabaseService);

  readonly loading = signal<boolean>(true);
  readonly logs = signal<ScheduleChangeLog[]>([]);

  async ngOnInit(): Promise<void> {
    this.loading.set(true);
    try {
      this.logs.set(await this.supabase.fetchChangeLogs());
    } finally {
      this.loading.set(false);
    }
  }
}
