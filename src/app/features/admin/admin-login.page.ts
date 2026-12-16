import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonIcon, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, arrowForwardOutline, lockClosedOutline } from 'ionicons/icons';
import { LanguageService } from '../../core/services/language.service';
import { SupabaseService } from '../../core/services/supabase.service';

@Component({
  selector: 'app-admin-login-page',
  standalone: true,
  imports: [FormsModule, RouterLink, IonContent, IonIcon, IonSpinner],
  template: `
    <ion-content>
      <div class="min-h-full">
        <header
          class="w-full bg-cover bg-center px-6 py-7 text-white"
          style="background-image: linear-gradient(110deg, rgba(11, 59, 60, 0.93) 0%, rgba(15, 82, 87, 0.85) 100%), url('assets/images/bus-hero-bg.jpg');"
        >
          <div class="mx-auto max-w-md">
            <div class="flex items-center gap-[10px]">
              <img
                src="assets/images/bus-thumb.jpg"
                alt="BUS FINDER"
                class="h-[39px] w-[39px] rounded-[11px] border border-white/30 object-cover"
              />
              <div class="flex flex-col leading-[1.35]">
                <span class="text-[15px] font-bold">{{ lang.t().appName }}</span>
                <span class="text-[9px] font-semibold uppercase tracking-wider text-amber-200">
                  ADMIN WORKSPACE
                </span>
              </div>
            </div>
            <h1 class="mt-4 text-[26px] font-bold tracking-[-0.02em] text-white">
              {{ lang.t().admin.loginTitle }}
            </h1>
            <p class="mt-1 text-[13px] text-teal-100">
              {{ lang.t().admin.loginSubtitle }}
            </p>
          </div>
        </header>

        <main class="mx-auto max-w-md px-5 py-8">
          <div class="bf-glass-card rounded-[16px] border border-[#D5E3E4] p-6">
            <span class="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-orange-50 text-[#EA580C]">
              <ion-icon name="lock-closed-outline" class="text-[20px]" />
            </span>

            <h2 class="mt-4 text-[24px] font-bold text-[#0B3B3C]">
              {{ lang.t().admin.signIn }}
            </h2>

            @if (!supabase.isConfigured) {
              <div class="mt-3 rounded-[10px] border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                {{ lang.t().admin.supabaseMissing }}
              </div>
            }

            @if (errorMessage()) {
              <div class="mt-3 rounded-[10px] border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900">
                {{ errorMessage() }}
              </div>
            }

            <form (ngSubmit)="onSubmit()" class="mt-5 space-y-4">
              <div>
                <label for="admin-email" class="mb-1.5 block text-[12px] font-semibold text-[#0B3B3C]">
                  {{ lang.t().admin.emailLabel }}
                </label>
                <input
                  id="admin-email"
                  type="email"
                  name="email"
                  [(ngModel)]="email"
                  required
                  autocomplete="email"
                  placeholder="admin@example.com"
                  class="w-full rounded-[9px] border border-[#D5E3E4] bg-white px-3.5 py-2.5 text-[14px] text-[#142429] outline-none transition focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label for="admin-password" class="mb-1.5 block text-[12px] font-semibold text-[#0B3B3C]">
                  {{ lang.t().admin.passwordLabel }}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  name="password"
                  [(ngModel)]="password"
                  required
                  autocomplete="current-password"
                  placeholder="••••••••"
                  class="w-full rounded-[9px] border border-[#D5E3E4] bg-white px-3.5 py-2.5 text-[14px] text-[#142429] outline-none transition focus:border-[#0F766E]"
                />
              </div>

              <button
                type="submit"
                [disabled]="submitting() || !supabase.isConfigured"
                class="flex w-full items-center justify-center gap-2 rounded-[9px] bg-[#EA580C] px-4 py-3 text-[13px] font-semibold text-white transition hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                @if (submitting()) {
                  <ion-spinner name="crescent" class="h-4 w-4" />
                  <span>{{ lang.t().admin.signingIn }}</span>
                } @else {
                  <ion-icon name="arrow-forward-outline" class="text-[16px]" />
                  <span>{{ lang.t().admin.signIn }}</span>
                }
              </button>
            </form>
          </div>

          <a
            routerLink="/"
            class="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0F766E] no-underline hover:underline"
          >
            <ion-icon name="arrow-back-outline" class="text-[16px]" />
            <span>Back to {{ lang.t().appName }}</span>
          </a>
        </main>
      </div>
    </ion-content>
  `,
})
export class AdminLoginPage implements OnInit {
  readonly lang = inject(LanguageService);
  readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  readonly submitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    addIcons({ lockClosedOutline, arrowForwardOutline, arrowBackOutline });
  }

  async ngOnInit(): Promise<void> {
    await this.supabase.waitForAuthReady();
    if (this.supabase.isActiveAdmin()) {
      await this.router.navigateByUrl('/admin/dashboard');
    }
  }

  async onSubmit(): Promise<void> {
    if (!this.email.trim() || !this.password) return;
    this.submitting.set(true);
    this.errorMessage.set(null);

    const { error } = await this.supabase.signIn(this.email.trim(), this.password);
    this.submitting.set(false);

    if (error) {
      this.errorMessage.set(error);
      return;
    }

    if (!this.supabase.isActiveAdmin()) {
      this.errorMessage.set(this.lang.t().admin.unauthorizedAdmin);
      return;
    }

    await this.router.navigateByUrl('/admin/dashboard');
  }
}
