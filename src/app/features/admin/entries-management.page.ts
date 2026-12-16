import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AlertController, IonButton, IonContent, IonSpinner } from '@ionic/angular/standalone';
import {
  BusOperator,
  BusSchedule,
  FIXED_DIRECTIONS,
  RouteDirectionId,
  VerificationStatus,
} from '../../core/models/timetable.models';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { VerificationBadgeComponent } from '../../shared/components/verification-badge.component';
import { AdminSubnavComponent } from './admin-subnav.component';

@Component({
  selector: 'app-entries-management-page',
  standalone: true,
  imports: [
    FormsModule,
    IonContent,
    IonButton,
    IonSpinner,
    PageHeaderComponent,
    AdminSubnavComponent,
    VerificationBadgeComponent,
  ],
  template: `
    <app-page-header [showBack]="true" backHref="/admin/dashboard" />

    <ion-content>
      <app-admin-subnav />

      <main class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <!-- Add / Edit Schedule Form -->
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h1 class="text-lg font-bold text-[#172033]">
              {{ editingSchedule() ? lang.t().admin.editEntryTitle : lang.t().admin.addEntryTitle }}
            </h1>
            @if (editingSchedule()) {
              <button
                type="button"
                (click)="cancelEdit()"
                class="text-xs font-semibold text-[#155EEF] hover:underline"
              >
                {{ lang.t().admin.cancelEdit }}
              </button>
            }
          </div>

          @if (formError()) {
            <div class="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
              {{ formError() }}
            </div>
          }
          @if (formSuccess()) {
            <div class="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-900">
              {{ formSuccess() }}
            </div>
          }

          <form (ngSubmit)="onSaveSchedule()" class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.selectRoute }}
              </label>
              <select
                name="route_direction_id"
                [(ngModel)]="directionId"
                required
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#172033]"
              >
                @for (dir of fixedDirections; track dir.id) {
                  <option [value]="dir.id">
                    {{ lang.pick(dir.direction_label_en, dir.direction_label_ml) }}
                  </option>
                }
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.selectOperator }}
              </label>
              <select
                name="bus_operator_id"
                [(ngModel)]="busOperatorId"
                (ngModelChange)="onOperatorSelected($event)"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#172033]"
              >
                <option value="">{{ lang.t().admin.noOperatorLinked }}</option>
                @for (op of operators(); track op.id) {
                  <option [value]="op.id">
                    {{ lang.pick(op.name_en, op.name_ml) }}
                  </option>
                }
              </select>
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.rawTimeText }} *
              </label>
              <input
                type="text"
                name="raw_time_text"
                [(ngModel)]="rawTimeText"
                required
                placeholder="e.g. 07:15 AM"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.normalizedTime }}
              </label>
              <input
                type="time"
                name="departure_time"
                [(ngModel)]="departureTime"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.busNameEn }}
              </label>
              <input
                type="text"
                name="bus_name_en"
                [(ngModel)]="busNameEn"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.busNameMl }}
              </label>
              <input
                type="text"
                name="bus_name_ml"
                [(ngModel)]="busNameMl"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.rawPosterText }} *
              </label>
              <input
                type="text"
                name="raw_poster_text"
                [(ngModel)]="rawPosterText"
                required
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.posterRowRef }}
              </label>
              <input
                type="text"
                name="poster_row_reference"
                [(ngModel)]="posterRowRef"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.serviceNoteEn }}
              </label>
              <input
                type="text"
                name="service_note_en"
                [(ngModel)]="serviceNoteEn"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.serviceNoteMl }}
              </label>
              <input
                type="text"
                name="service_note_ml"
                [(ngModel)]="serviceNoteMl"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.statusLabel }}
              </label>
              <select
                name="verification_status"
                [(ngModel)]="verificationStatus"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="unverified">{{ lang.t().verification.unverified }}</option>
                <option value="verified">{{ lang.t().verification.verified }}</option>
                <option value="unclear">{{ lang.t().verification.unclear }}</option>
              </select>
            </div>

            @if (verificationStatus === 'unclear') {
              <div>
                <label class="block text-xs font-semibold text-rose-800">
                  {{ lang.t().admin.unclearReasonEn }} *
                </label>
                <input
                  type="text"
                  name="unclear_reason_en"
                  [(ngModel)]="unclearReasonEn"
                  required
                  class="mt-1 w-full rounded-lg border border-rose-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-rose-800">
                  {{ lang.t().admin.unclearReasonMl }} *
                </label>
                <input
                  type="text"
                  name="unclear_reason_ml"
                  [(ngModel)]="unclearReasonMl"
                  required
                  class="mt-1 w-full rounded-lg border border-rose-300 px-3 py-2 text-sm"
                />
              </div>
            }

            <div class="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
              <input
                id="is_active"
                type="checkbox"
                name="is_active"
                [(ngModel)]="isActive"
                class="h-4 w-4 rounded border-slate-300"
              />
              <label for="is_active" class="text-xs font-semibold text-slate-700">
                {{ lang.t().admin.publishEntry }}
              </label>
            </div>

            <div class="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-3">
              <ion-button type="submit" color="primary" [disabled]="saving()">
                {{ editingSchedule() ? lang.t().admin.updateEntry : lang.t().admin.saveEntry }}
              </ion-button>
              @if (editingSchedule()) {
                <ion-button type="button" fill="outline" color="medium" (click)="cancelEdit()">
                  {{ lang.t().admin.cancelEdit }}
                </ion-button>
              }
            </div>
          </form>
        </section>

        <!-- Schedules Table with Edit / Activate-Deactivate / Delete Controls -->
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 class="text-base font-bold text-[#172033]">{{ lang.t().admin.entriesTitle }}</h2>

          @if (loading()) {
            <div class="flex items-center justify-center py-8 text-slate-500">
              <ion-spinner name="crescent" class="mr-2" />
              <span class="text-sm">{{ lang.t().route.loading }}</span>
            </div>
          } @else if (schedules().length === 0) {
            <p class="mt-3 text-sm text-slate-600">{{ lang.t().route.noEntriesBody }}</p>
          } @else {
            <div class="mt-4 overflow-x-auto">
              <table class="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr class="border-b border-slate-200 text-slate-500">
                    <th class="py-2 pr-3">Direction</th>
                    <th class="py-2 pr-3">Time</th>
                    <th class="py-2 pr-3">Bus</th>
                    <th class="py-2 pr-3">Status</th>
                    <th class="py-2 pr-3">Active</th>
                    <th class="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (item of schedules(); track item.id) {
                    <tr class="border-b border-slate-100">
                      <td class="py-2.5 pr-3 text-xs font-medium text-slate-700">
                        {{ directionLabel(item.route_direction_id) }}
                      </td>
                      <td class="bf-time py-2.5 pr-3 font-bold text-[#172033]">
                        {{ item.raw_time_text }}
                      </td>
                      <td class="py-2.5 pr-3 text-[#172033]">
                        {{ lang.pick(item.bus_name_en, item.bus_name_ml) || item.raw_poster_text }}
                      </td>
                      <td class="py-2.5 pr-3">
                        <app-verification-badge [status]="item.verification_status" />
                      </td>
                      <td class="py-2.5 pr-3 text-xs font-semibold">
                        <span
                          class="rounded-full px-2 py-0.5"
                          [class]="
                            item.is_active
                              ? 'bg-green-100 text-green-900'
                              : 'bg-slate-100 text-slate-600'
                          "
                        >
                          {{ item.is_active ? lang.t().admin.activeStatus : lang.t().admin.inactiveStatus }}
                        </span>
                      </td>
                      <td class="py-2.5 text-right">
                        <div class="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            (click)="toggleActive(item)"
                            class="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            {{
                              item.is_active
                                ? lang.t().admin.deactivateAction
                                : lang.t().admin.activateAction
                            }}
                          </button>
                          <button
                            type="button"
                            (click)="startEdit(item)"
                            class="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#155EEF] hover:border-[#155EEF] hover:bg-blue-50"
                          >
                            {{ lang.t().admin.editAction }}
                          </button>
                          @if (supabase.isSuperAdmin()) {
                            <button
                              type="button"
                              (click)="confirmDelete(item)"
                              class="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-50"
                            >
                              {{ lang.t().admin.deleteAction }}
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      </main>
    </ion-content>
  `,
})
export class EntriesManagementPage implements OnInit {
  readonly lang = inject(LanguageService);
  readonly supabase = inject(SupabaseService);
  private readonly alertCtrl = inject(AlertController);

  readonly fixedDirections = FIXED_DIRECTIONS;
  readonly loading = signal<boolean>(true);
  readonly saving = signal<boolean>(false);
  readonly formError = signal<string | null>(null);
  readonly formSuccess = signal<string | null>(null);
  readonly schedules = signal<BusSchedule[]>([]);
  readonly operators = signal<BusOperator[]>([]);
  readonly editingSchedule = signal<BusSchedule | null>(null);

  directionId: RouteDirectionId = 'towards_wandoor';
  busOperatorId = '';
  rawTimeText = '';
  departureTime = '';
  busNameEn = '';
  busNameMl = '';
  serviceNoteEn = '';
  serviceNoteMl = '';
  rawPosterText = '';
  posterRowRef = '';
  verificationStatus: VerificationStatus = 'unverified';
  unclearReasonEn = '';
  unclearReasonMl = '';
  isActive = true;

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  async loadData(): Promise<void> {
    this.loading.set(true);
    try {
      const [schedules, operators] = await Promise.all([
        this.supabase.fetchAllSchedulesForAdmin(),
        this.supabase.fetchBusOperators(false),
      ]);
      this.schedules.set(schedules);
      this.operators.set(operators);
    } finally {
      this.loading.set(false);
    }
  }

  onOperatorSelected(operatorId: string): void {
    const found = this.operators().find((op) => op.id === operatorId);
    if (!found) return;
    if (!this.busNameEn.trim()) {
      this.busNameEn = found.name_en;
    }
    if (!this.busNameMl.trim() && found.name_ml) {
      this.busNameMl = found.name_ml;
    }
  }

  startEdit(item: BusSchedule): void {
    this.editingSchedule.set(item);
    this.formError.set(null);
    this.formSuccess.set(null);
    this.directionId = item.route_direction_id;
    this.busOperatorId = item.bus_operator_id ?? '';
    this.rawTimeText = item.raw_time_text;
    this.departureTime = item.departure_time ? item.departure_time.slice(0, 5) : '';
    this.busNameEn = item.bus_name_en ?? '';
    this.busNameMl = item.bus_name_ml ?? '';
    this.serviceNoteEn = item.service_note_en ?? '';
    this.serviceNoteMl = item.service_note_ml ?? '';
    this.rawPosterText = item.raw_poster_text;
    this.posterRowRef = item.poster_row_reference ?? '';
    this.verificationStatus = item.verification_status;
    this.unclearReasonEn = item.unclear_reason_en ?? '';
    this.unclearReasonMl = item.unclear_reason_ml ?? '';
    this.isActive = item.is_active;
  }

  cancelEdit(): void {
    this.editingSchedule.set(null);
    this.resetFormFields();
  }

  private resetFormFields(): void {
    this.busOperatorId = '';
    this.rawTimeText = '';
    this.departureTime = '';
    this.busNameEn = '';
    this.busNameMl = '';
    this.serviceNoteEn = '';
    this.serviceNoteMl = '';
    this.rawPosterText = '';
    this.posterRowRef = '';
    this.verificationStatus = 'unverified';
    this.unclearReasonEn = '';
    this.unclearReasonMl = '';
    this.isActive = true;
  }

  async toggleActive(item: BusSchedule): Promise<void> {
    this.formError.set(null);
    try {
      await this.supabase.toggleScheduleActive(item, !item.is_active);
      await this.loadData();
    } catch (err) {
      this.formError.set(err instanceof Error ? err.message : 'Status update failed.');
    }
  }

  async confirmDelete(item: BusSchedule): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: this.lang.t().admin.deleteAction,
      message: `${this.lang.t().admin.confirmDeletePrefix}: "${item.raw_time_text} — ${item.raw_poster_text}"?`,
      buttons: [
        { text: this.lang.t().admin.cancelEdit, role: 'cancel' },
        {
          text: this.lang.t().admin.deleteAction,
          role: 'destructive',
          handler: async () => {
            try {
              await this.supabase.deleteSchedule(item);
              if (this.editingSchedule()?.id === item.id) {
                this.cancelEdit();
              }
              await this.loadData();
            } catch (err) {
              this.formError.set(err instanceof Error ? err.message : 'Delete failed.');
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async onSaveSchedule(): Promise<void> {
    this.formError.set(null);
    this.formSuccess.set(null);

    if (!this.rawTimeText.trim() || !this.rawPosterText.trim()) {
      this.formError.set('Printed time and verbatim poster text are required.');
      return;
    }

    if (!this.departureTime && this.verificationStatus !== 'unclear') {
      this.formError.set('If 24h normalized time is omitted (illegible), status must be Unclear.');
      return;
    }

    if (
      this.verificationStatus === 'unclear' &&
      (!this.unclearReasonEn.trim() || !this.unclearReasonMl.trim())
    ) {
      this.formError.set('Both English and Malayalam unclear reasons are required.');
      return;
    }

    const matchedDir = FIXED_DIRECTIONS.find((d) => d.id === this.directionId);
    if (!matchedDir) {
      this.formError.set('Invalid direction selection.');
      return;
    }

    const activeEdit = this.editingSchedule();
    this.saving.set(true);
    try {
      await this.supabase.saveSchedule(
        {
          id: activeEdit?.id,
          source_id: matchedDir.source_id,
          route_direction_id: matchedDir.id,
          bus_operator_id: this.busOperatorId || null,
          departure_time: this.departureTime ? `${this.departureTime}:00` : null,
          raw_time_text: this.rawTimeText,
          bus_name_en: this.busNameEn || null,
          bus_name_ml: this.busNameMl || null,
          service_note_en: this.serviceNoteEn || null,
          service_note_ml: this.serviceNoteMl || null,
          raw_poster_text: this.rawPosterText,
          poster_row_reference: this.posterRowRef || null,
          verification_status: this.verificationStatus,
          unclear_reason_en: this.unclearReasonEn || null,
          unclear_reason_ml: this.unclearReasonMl || null,
          is_active: this.isActive,
          sort_order: activeEdit ? activeEdit.sort_order : this.schedules().length + 1,
        },
        activeEdit ?? undefined
      );

      this.formSuccess.set(
        activeEdit ? 'Bus schedule updated and logged.' : 'Bus schedule saved and logged.'
      );
      this.editingSchedule.set(null);
      this.resetFormFields();
      await this.loadData();
    } catch (err) {
      this.formError.set(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      this.saving.set(false);
    }
  }

  directionLabel(directionId: string): string {
    const dir = FIXED_DIRECTIONS.find((d) => d.id === directionId);
    return dir ? this.lang.pick(dir.direction_label_en, dir.direction_label_ml) : directionId;
  }
}
