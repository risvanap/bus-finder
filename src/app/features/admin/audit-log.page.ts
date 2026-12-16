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
        <h1 class="text-xl font-bold text-[#172033]">{{ lang.t().admin.auditLogTitle }}</h1>

        @if (loading()) {
          <div class="flex items-center justify-center py-10 text-slate-500">
            <ion-spinner name="crescent" class="mr-2" />
            <span class="text-sm">{{ lang.t().route.loading }}</span>
          </div>
        } @else if (logs().length === 0) {
          <div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            {{ lang.t().admin.noAuditLogs }}
          </div>
        } @else {
          <div class="space-y-3">
            @for (log of logs(); track log.id) {
              <article class="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs text-xs">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold uppercase text-[#102D50]">
                    {{ log.action }}
                  </span>
                  <span class="text-slate-500">{{ log.created_at | date: 'medium' }}</span>
                </div>
                <p class="mt-2 font-mono text-[11px] text-slate-600">
                  Schedule ID: {{ log.schedule_id ?? 'deleted' }}
                </p>
                @if (log.comment) {
                  <p class="mt-1 text-slate-700">{{ log.comment }}</p>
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
