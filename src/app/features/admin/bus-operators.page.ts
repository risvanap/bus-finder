import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AlertController, IonButton, IonContent, IonSpinner } from '@ionic/angular/standalone';
import { BusOperator } from '../../core/models/timetable.models';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { AdminSubnavComponent } from './admin-subnav.component';

@Component({
  selector: 'app-bus-operators-page',
  standalone: true,
  imports: [FormsModule, IonContent, IonButton, IonSpinner, PageHeaderComponent, AdminSubnavComponent],
  template: `
    <app-page-header [showBack]="true" backHref="/admin/dashboard" />

    <ion-content>
      <app-admin-subnav />

      <main class="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
        <!-- Add / Edit Bus Name Form -->
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h1 class="text-lg font-bold text-[#172033]">
              {{
                editingOperator()
                  ? lang.t().admin.editOperatorTitle
                  : lang.t().admin.addOperatorTitle
              }}
            </h1>
            @if (editingOperator()) {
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

          <form (ngSubmit)="onSave()" class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.busNameEn }} *
              </label>
              <input
                type="text"
                name="name_en"
                [(ngModel)]="nameEn"
                required
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.busNameMl }}
              </label>
              <input
                type="text"
                name="name_ml"
                [(ngModel)]="nameMl"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.rawPosterName }} *
              </label>
              <input
                type="text"
                name="raw_poster_name"
                [(ngModel)]="rawPosterName"
                required
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.operatorNotesEn }}
              </label>
              <input
                type="text"
                name="notes_en"
                [(ngModel)]="notesEn"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold text-slate-700">
                {{ lang.t().admin.operatorNotesMl }}
              </label>
              <input
                type="text"
                name="notes_ml"
                [(ngModel)]="notesMl"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div class="flex items-center gap-2 sm:col-span-2">
              <input
                id="op_active"
                type="checkbox"
                name="is_active"
                [(ngModel)]="isActive"
                class="h-4 w-4 rounded border-slate-300"
              />
              <label for="op_active" class="text-xs font-semibold text-slate-700">
                {{ lang.t().admin.activeStatus }}
              </label>
            </div>

            <div class="flex flex-wrap gap-2 sm:col-span-2">
              <ion-button type="submit" color="primary" [disabled]="saving()">
                {{ editingOperator() ? lang.t().admin.updateEntry : lang.t().admin.saveEntry }}
              </ion-button>
              @if (editingOperator()) {
                <ion-button type="button" fill="outline" color="medium" (click)="cancelEdit()">
                  {{ lang.t().admin.cancelEdit }}
                </ion-button>
              }
            </div>
          </form>
        </section>

        <!-- Operators Table -->
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 class="text-base font-bold text-[#172033]">{{ lang.t().admin.busOperatorsTitle }}</h2>

          @if (loading()) {
            <div class="flex items-center justify-center py-8 text-slate-500">
              <ion-spinner name="crescent" class="mr-2" />
              <span class="text-sm">{{ lang.t().route.loading }}</span>
            </div>
          } @else if (operators().length === 0) {
            <p class="mt-3 text-sm text-slate-600">{{ lang.t().admin.noOperators }}</p>
          } @else {
            <div class="mt-4 overflow-x-auto">
              <table class="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr class="border-b border-slate-200 text-slate-500">
                    <th class="py-2 pr-3">Bus Name</th>
                    <th class="py-2 pr-3">Poster Text</th>
                    <th class="py-2 pr-3">Status</th>
                    <th class="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (op of operators(); track op.id) {
                    <tr class="border-b border-slate-100">
                      <td class="py-2.5 pr-3 font-semibold text-[#172033]">
                        {{ lang.pick(op.name_en, op.name_ml) }}
                      </td>
                      <td class="py-2.5 pr-3 text-xs text-slate-600">
                        {{ op.raw_poster_name }}
                      </td>
                      <td class="py-2.5 pr-3 text-xs font-semibold">
                        <span
                          class="rounded-full px-2 py-0.5"
                          [class]="
                            op.is_active
                              ? 'bg-green-100 text-green-900'
                              : 'bg-slate-100 text-slate-600'
                          "
                        >
                          {{ op.is_active ? lang.t().admin.activeStatus : lang.t().admin.inactiveStatus }}
                        </span>
                      </td>
                      <td class="py-2.5 text-right">
                        <div class="inline-flex items-center gap-2">
                          <button
                            type="button"
                            (click)="startEdit(op)"
                            class="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#155EEF] hover:border-[#155EEF] hover:bg-blue-50"
                          >
                            {{ lang.t().admin.editAction }}
                          </button>
                          @if (supabase.isSuperAdmin()) {
                            <button
                              type="button"
                              (click)="confirmDelete(op)"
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
export class BusOperatorsPage implements OnInit {
  readonly lang = inject(LanguageService);
  readonly supabase = inject(SupabaseService);
  private readonly alertCtrl = inject(AlertController);

  readonly loading = signal<boolean>(true);
  readonly saving = signal<boolean>(false);
  readonly formError = signal<string | null>(null);
  readonly formSuccess = signal<string | null>(null);
  readonly operators = signal<BusOperator[]>([]);
  readonly editingOperator = signal<BusOperator | null>(null);

  nameEn = '';
  nameMl = '';
  rawPosterName = '';
  notesEn = '';
  notesMl = '';
  isActive = true;

  async ngOnInit(): Promise<void> {
    await this.loadOperators();
  }

  async loadOperators(): Promise<void> {
    this.loading.set(true);
    try {
      this.operators.set(await this.supabase.fetchBusOperators(false));
    } finally {
      this.loading.set(false);
    }
  }

  startEdit(op: BusOperator): void {
    this.editingOperator.set(op);
    this.formError.set(null);
    this.formSuccess.set(null);
    this.nameEn = op.name_en;
    this.nameMl = op.name_ml ?? '';
    this.rawPosterName = op.raw_poster_name;
    this.notesEn = op.notes_en ?? '';
    this.notesMl = op.notes_ml ?? '';
    this.isActive = op.is_active;
  }

  cancelEdit(): void {
    this.editingOperator.set(null);
    this.resetFields();
  }

  private resetFields(): void {
    this.nameEn = '';
    this.nameMl = '';
    this.rawPosterName = '';
    this.notesEn = '';
    this.notesMl = '';
    this.isActive = true;
  }

  async confirmDelete(op: BusOperator): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: this.lang.t().admin.deleteAction,
      message: `${this.lang.t().admin.confirmDeletePrefix}: "${op.name_en}"?`,
      buttons: [
        { text: this.lang.t().admin.cancelEdit, role: 'cancel' },
        {
          text: this.lang.t().admin.deleteAction,
          role: 'destructive',
          handler: async () => {
            try {
              await this.supabase.deleteBusOperator(op.id);
              if (this.editingOperator()?.id === op.id) {
                this.cancelEdit();
              }
              await this.loadOperators();
            } catch (err) {
              this.formError.set(err instanceof Error ? err.message : 'Delete failed.');
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async onSave(): Promise<void> {
    this.formError.set(null);
    this.formSuccess.set(null);

    if (!this.nameEn.trim() || !this.rawPosterName.trim()) {
      this.formError.set('Bus name (English) and verbatim poster name are required.');
      return;
    }

    const activeEdit = this.editingOperator();
    this.saving.set(true);
    try {
      await this.supabase.saveBusOperator({
        id: activeEdit?.id,
        name_en: this.nameEn,
        name_ml: this.nameMl || null,
        raw_poster_name: this.rawPosterName,
        notes_en: this.notesEn || null,
        notes_ml: this.notesMl || null,
        is_active: this.isActive,
      });
      this.formSuccess.set(activeEdit ? 'Bus operator updated.' : 'Bus operator added.');
      this.editingOperator.set(null);
      this.resetFields();
      await this.loadOperators();
    } catch (err) {
      this.formError.set(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      this.saving.set(false);
    }
  }
}
