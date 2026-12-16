import { Injectable, computed, signal } from '@angular/core';
import { SupabaseClient, User, createClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import { POSTER_OPERATORS_SEED, POSTER_SCHEDULES_SEED } from '../data/poster-schedules.seed';
import {
  AdminUser,
  BusOperator,
  BusSchedule,
  FIXED_DIRECTIONS,
  FIXED_ROUTE_GROUPS,
  FIXED_SOURCES,
  RouteDirection,
  RouteDirectionId,
  RouteGroup,
  ScheduleAuditAction,
  ScheduleChangeLog,
  ScheduleSource,
  SourceId,
  VerificationStatus,
} from '../models/timetable.models';

export interface ScheduleInput {
  id?: string;
  source_id: SourceId;
  route_direction_id: RouteDirectionId;
  bus_operator_id: string | null;
  departure_time: string | null;
  raw_time_text: string;
  bus_name_en: string | null;
  bus_name_ml: string | null;
  service_note_en: string | null;
  service_note_ml: string | null;
  raw_poster_text: string;
  poster_row_reference: string | null;
  verification_status: VerificationStatus;
  unclear_reason_en: string | null;
  unclear_reason_ml: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface BusOperatorInput {
  id?: string;
  name_en: string;
  name_ml: string | null;
  raw_poster_name: string;
  notes_en: string | null;
  notes_ml: string | null;
  is_active: boolean;
}

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly isConfigured = Boolean(environment.supabaseUrl && environment.supabaseAnonKey);
  private readonly client: SupabaseClient | null = this.isConfigured
    ? createClient(environment.supabaseUrl, environment.supabaseAnonKey)
    : null;

  readonly user = signal<User | null>(null);
  readonly adminUser = signal<AdminUser | null>(null);
  readonly authReady = signal<boolean>(!this.isConfigured);
  readonly isActiveAdmin = computed(() => Boolean(this.adminUser()?.is_active));
  readonly isSuperAdmin = computed(
    () => Boolean(this.adminUser()?.is_active && this.adminUser()?.role === 'super_admin')
  );

  private authInitPromise: Promise<void>;

  constructor() {
    this.authInitPromise = this.initAuth();
  }

  async waitForAuthReady(): Promise<void> {
    await this.authInitPromise;
  }

  private async initAuth(): Promise<void> {
    if (!this.client) {
      this.authReady.set(true);
      return;
    }

    try {
      const { data } = await this.client.auth.getSession();
      this.user.set(data.session?.user ?? null);
      if (data.session?.user) {
        await this.loadAdminUser(data.session.user.id);
      }

      this.client.auth.onAuthStateChange((_event, session) => {
        this.user.set(session?.user ?? null);
        if (session?.user) {
          void this.loadAdminUser(session.user.id);
        } else {
          this.adminUser.set(null);
        }
      });
    } finally {
      this.authReady.set(true);
    }
  }

  private async loadAdminUser(userId: string): Promise<void> {
    if (!this.client) return;
    const { data, error } = await this.client
      .from('admin_users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) {
      this.adminUser.set(null);
      return;
    }
    this.adminUser.set(data as AdminUser);
  }

  async signIn(email: string, password: string): Promise<{ error: string | null }> {
    if (!this.client) {
      return { error: 'Supabase is not configured.' };
    }
    const { data, error } = await this.client.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: error.message };
    }
    this.user.set(data.user);
    if (data.user) {
      await this.loadAdminUser(data.user.id);
    }
    return { error: null };
  }

  async signOut(): Promise<void> {
    if (!this.client) return;
    await this.client.auth.signOut();
    this.user.set(null);
    this.adminUser.set(null);
  }

  async fetchSources(): Promise<Record<SourceId, ScheduleSource>> {
    if (!this.client) {
      return FIXED_SOURCES;
    }
    const { data, error } = await this.client.from('schedule_sources').select('*');
    if (error || !data || data.length === 0) {
      return FIXED_SOURCES;
    }
    const map: Record<SourceId, ScheduleSource> = { ...FIXED_SOURCES };
    for (const row of data as ScheduleSource[]) {
      if (row.id === 'poster_1' || row.id === 'poster_2') {
        map[row.id] = row;
      }
    }
    return map;
  }

  async fetchRouteGroups(): Promise<readonly RouteGroup[]> {
    if (!this.client) {
      return FIXED_ROUTE_GROUPS;
    }
    const { data, error } = await this.client
      .from('route_groups')
      .select('*')
      .order('display_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return FIXED_ROUTE_GROUPS;
    }
    return data as RouteGroup[];
  }

  async fetchDirections(): Promise<readonly RouteDirection[]> {
    if (!this.client) {
      return FIXED_DIRECTIONS;
    }
    const { data, error } = await this.client
      .from('route_directions')
      .select('*')
      .order('display_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return FIXED_DIRECTIONS;
    }
    return data as RouteDirection[];
  }

  async fetchActiveSchedules(directionId?: RouteDirectionId): Promise<BusSchedule[]> {
    if (!this.client) {
      return directionId
        ? POSTER_SCHEDULES_SEED.filter((s) => s.route_direction_id === directionId && s.is_active)
        : POSTER_SCHEDULES_SEED.filter((s) => s.is_active);
    }
    let query = this.client
      .from('bus_schedules')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('departure_time', { ascending: true, nullsFirst: false });

    if (directionId) {
      query = query.eq('route_direction_id', directionId);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(error.message);
    }
    return (data ?? []) as BusSchedule[];
  }

  async fetchAllSchedulesForAdmin(): Promise<BusSchedule[]> {
    if (!this.client) {
      return [];
    }
    const { data, error } = await this.client
      .from('bus_schedules')
      .select('*')
      .order('route_direction_id', { ascending: true })
      .order('sort_order', { ascending: true })
      .order('departure_time', { ascending: true, nullsFirst: false });

    if (error) {
      throw new Error(error.message);
    }
    return (data ?? []) as BusSchedule[];
  }

  async saveSchedule(
    input: ScheduleInput,
    previousSchedule?: BusSchedule,
    comment?: string
  ): Promise<BusSchedule> {
    if (!this.client) {
      throw new Error('Supabase is not configured.');
    }
    const currentUser = this.user();
    if (!currentUser) {
      throw new Error('Admin session required.');
    }

    const payload = {
      source_id: input.source_id,
      route_direction_id: input.route_direction_id,
      bus_operator_id: input.bus_operator_id || null,
      departure_time: input.departure_time || null,
      raw_time_text: input.raw_time_text.trim(),
      bus_name_en: input.bus_name_en?.trim() || null,
      bus_name_ml: input.bus_name_ml?.trim() || null,
      service_note_en: input.service_note_en?.trim() || null,
      service_note_ml: input.service_note_ml?.trim() || null,
      raw_poster_text: input.raw_poster_text.trim(),
      poster_row_reference: input.poster_row_reference?.trim() || null,
      verification_status: input.verification_status,
      unclear_reason_en:
        input.verification_status === 'unclear' ? input.unclear_reason_en?.trim() || null : null,
      unclear_reason_ml:
        input.verification_status === 'unclear' ? input.unclear_reason_ml?.trim() || null : null,
      is_active: input.is_active,
      sort_order: input.sort_order,
      verified_by: input.verification_status === 'verified' ? currentUser.id : null,
      verified_at: input.verification_status === 'verified' ? new Date().toISOString() : null,
    };

    const query = input.id
      ? this.client.from('bus_schedules').update(payload).eq('id', input.id).select().single()
      : this.client.from('bus_schedules').insert(payload).select().single();

    const { data, error } = await query;
    if (error || !data) {
      throw new Error(error?.message || 'Failed to save schedule.');
    }

    const saved = data as BusSchedule;
    const action: ScheduleAuditAction = !input.id
      ? 'created'
      : saved.verification_status === 'verified' &&
          previousSchedule?.verification_status !== 'verified'
        ? 'verified'
        : saved.verification_status === 'unclear' &&
            previousSchedule?.verification_status !== 'unclear'
          ? 'flagged_unclear'
          : 'updated';

    await this.appendChangeLog(
      saved.id,
      action,
      previousSchedule ? (previousSchedule as unknown as Record<string, unknown>) : null,
      saved as unknown as Record<string, unknown>,
      comment ?? null
    );

    return saved;
  }

  async toggleScheduleActive(schedule: BusSchedule, nextActive: boolean): Promise<BusSchedule> {
    if (!this.client) {
      throw new Error('Supabase is not configured.');
    }
    const { data, error } = await this.client
      .from('bus_schedules')
      .update({ is_active: nextActive })
      .eq('id', schedule.id)
      .select()
      .single();

    if (error || !data) {
      throw new Error(error?.message || 'Failed to update schedule active state.');
    }

    const updated = data as BusSchedule;
    await this.appendChangeLog(
      updated.id,
      nextActive ? 'activated' : 'deactivated',
      schedule as unknown as Record<string, unknown>,
      updated as unknown as Record<string, unknown>,
      null
    );
    return updated;
  }

  async deleteSchedule(schedule: BusSchedule): Promise<void> {
    if (!this.client) {
      throw new Error('Supabase is not configured.');
    }
    if (!this.isSuperAdmin()) {
      throw new Error('Super Admin role is required to delete bus schedules.');
    }

    await this.appendChangeLog(
      schedule.id,
      'deleted',
      schedule as unknown as Record<string, unknown>,
      { deleted_id: schedule.id },
      'Deleted by Super Admin'
    );

    const { error } = await this.client.from('bus_schedules').delete().eq('id', schedule.id);
    if (error) {
      throw new Error(error.message);
    }
  }

  async fetchBusOperators(onlyActive = false): Promise<BusOperator[]> {
    if (!this.client) {
      return onlyActive
        ? POSTER_OPERATORS_SEED.filter((op) => op.is_active)
        : [...POSTER_OPERATORS_SEED];
    }
    let query = this.client
      .from('bus_operators')
      .select('*')
      .order('name_en', { ascending: true });

    if (onlyActive) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(error.message);
    }
    return (data ?? []) as BusOperator[];
  }

  async saveBusOperator(input: BusOperatorInput): Promise<BusOperator> {
    if (!this.client) {
      throw new Error('Supabase is not configured.');
    }
    const payload = {
      name_en: input.name_en.trim(),
      name_ml: input.name_ml?.trim() || null,
      raw_poster_name: input.raw_poster_name.trim(),
      notes_en: input.notes_en?.trim() || null,
      notes_ml: input.notes_ml?.trim() || null,
      is_active: input.is_active,
      updated_at: new Date().toISOString(),
    };

    const query = input.id
      ? this.client.from('bus_operators').update(payload).eq('id', input.id).select().single()
      : this.client.from('bus_operators').insert(payload).select().single();

    const { data, error } = await query;
    if (error || !data) {
      throw new Error(error?.message || 'Failed to save bus operator.');
    }
    return data as BusOperator;
  }

  async deleteBusOperator(operatorId: string): Promise<void> {
    if (!this.client) {
      throw new Error('Supabase is not configured.');
    }
    if (!this.isSuperAdmin()) {
      throw new Error('Super Admin role is required to delete bus names.');
    }
    const { error } = await this.client.from('bus_operators').delete().eq('id', operatorId);
    if (error) {
      throw new Error(error.message);
    }
  }

  private async appendChangeLog(
    scheduleId: string | null,
    action: ScheduleAuditAction,
    previousData: Record<string, unknown> | null,
    newData: Record<string, unknown>,
    comment: string | null
  ): Promise<void> {
    if (!this.client || !this.user()) return;
    await this.client.from('schedule_change_logs').insert({
      schedule_id: scheduleId,
      admin_id: this.user()!.id,
      action,
      previous_data: previousData,
      new_data: newData,
      comment,
    });
  }

  async fetchChangeLogs(): Promise<ScheduleChangeLog[]> {
    if (!this.client) return [];
    const { data, error } = await this.client
      .from('schedule_change_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      throw new Error(error.message);
    }
    return (data ?? []) as ScheduleChangeLog[];
  }

  async uploadSourceImage(sourceId: SourceId, file: File): Promise<string> {
    if (!this.client) {
      throw new Error('Supabase is not configured.');
    }
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${sourceId}/${sourceId}-${Date.now()}.${ext}`;
    const { error: uploadError } = await this.client.storage
      .from('poster-archives')
      .upload(path, file, { upsert: true });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { error: updateError } = await this.client
      .from('schedule_sources')
      .update({ image_storage_path: path })
      .eq('id', sourceId);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return path;
  }

  async getSourceSignedUrl(storagePath: string | null): Promise<string | null> {
    if (!this.client || !storagePath) return null;
    const { data, error } = await this.client.storage
      .from('poster-archives')
      .createSignedUrl(storagePath, 3600);
    if (error || !data?.signedUrl) {
      return null;
    }
    return data.signedUrl;
  }
}
