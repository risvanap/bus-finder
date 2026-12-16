export type SourceId = 'poster_1' | 'poster_2';

export type RouteGroupId = 'poster_1_group' | 'poster_2_group';

export type RouteDirectionId =
  | 'towards_wandoor'
  | 'towards_pookkottupadam'
  | 'wandoor_to_palamadam'
  | 'palamadam_to_wandoor';

export type RouteSlug =
  | 'towards-wandoor'
  | 'towards-pookkottupadam'
  | 'wandoor-to-palamadam'
  | 'palamadam-to-wandoor';

export type VerificationStatus = 'verified' | 'unclear' | 'unverified';

export type AdminRole = 'verifier' | 'super_admin';

export type ScheduleAuditAction =
  | 'created'
  | 'updated'
  | 'verified'
  | 'flagged_unclear'
  | 'activated'
  | 'deactivated'
  | 'deleted';

export interface ScheduleSource {
  id: SourceId;
  title_en: string;
  title_ml: string;
  publication_date: string | null;
  is_date_known: boolean;
  date_note_en: string;
  date_note_ml: string;
  historical_disclaimer_en: string;
  historical_disclaimer_ml: string;
  image_storage_path: string | null;
}

export interface RouteGroup {
  id: RouteGroupId;
  source_id: SourceId;
  title_en: string;
  title_ml: string;
  subtitle_en: string;
  subtitle_ml: string;
  display_order: number;
}

export interface RouteDirection {
  id: RouteDirectionId;
  slug: RouteSlug;
  route_group_id: RouteGroupId;
  source_id: SourceId;
  origin_en: string | null;
  origin_ml: string | null;
  destination_en: string;
  destination_ml: string;
  direction_label_en: string;
  direction_label_ml: string;
  display_order: number;
}

export interface BusOperator {
  id: string;
  name_en: string;
  name_ml: string | null;
  raw_poster_name: string;
  notes_en: string | null;
  notes_ml: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusSchedule {
  id: string;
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
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
}

export interface ScheduleChangeLog {
  id: string;
  schedule_id: string | null;
  admin_id: string;
  action: ScheduleAuditAction;
  previous_data: Record<string, unknown> | null;
  new_data: Record<string, unknown>;
  comment: string | null;
  created_at: string;
}

/**
 * Immutable source poster metadata mirroring Poster 1 (01/06/2022) and Poster 2 (unknown date).
 * Contains ZERO invented bus names or timings.
 */
export const FIXED_SOURCES: Record<SourceId, ScheduleSource> = {
  poster_1: {
    id: 'poster_1',
    title_en: 'Source Poster 1 (Wandoor & Pookkottupadam Directions)',
    title_ml: 'ഉറവിട പോസ്റ്റർ 1 (വണ്ടൂർ & പൂക്കോട്ടുംപാടം ദിശകൾ)',
    publication_date: '2022-06-01',
    is_date_known: true,
    date_note_en: 'Published on 01/06/2022',
    date_note_ml: 'പ്രസിദ്ധീകരിച്ച തീയതി: 01/06/2022',
    historical_disclaimer_en:
      'Current timetable sourced from Poster 1 (published on 01/06/2022).',
    historical_disclaimer_ml:
      '01/06/2022-ൽ പ്രസിദ്ധീകരിച്ച പോസ്റ്റർ 1-ലെ നിലവിലുള്ള സമയക്രമമാണിത്.',
    image_storage_path: null,
  },
  poster_2: {
    id: 'poster_2',
    title_en: 'Source Poster 2 (Wandoor ↔ Palamadam)',
    title_ml: 'ഉറവിട പോസ്റ്റർ 2 (വണ്ടൂർ ↔ പാലാമഠം)',
    publication_date: null,
    is_date_known: false,
    date_note_en: 'Publication date unknown / not stated on source poster',
    date_note_ml: 'പ്രസിദ്ധീകരിച്ച തീയതി വ്യക്തമല്ല / പോസ്റ്ററിൽ രേഖപ്പെടുത്തിയിട്ടില്ല',
    historical_disclaimer_en:
      'Current timetable sourced from Poster 2 (publication date is not stated on the poster).',
    historical_disclaimer_ml:
      'പോസ്റ്റർ 2-ലെ നിലവിലുള്ള സമയക്രമമാണിത് (പോസ്റ്ററിൽ പ്രസിദ്ധീകരിച്ച തീയതി രേഖപ്പെടുത്തിയിട്ടില്ല).',
    image_storage_path: null,
  },
};

export const FIXED_ROUTE_GROUPS: readonly RouteGroup[] = [
  {
    id: 'poster_1_group',
    source_id: 'poster_1',
    title_en: 'Poster 1 — Dated 01/06/2022',
    title_ml: 'പോസ്റ്റർ 1 — തീയതി: 01/06/2022',
    subtitle_en: 'Historical publication date: 01/06/2022',
    subtitle_ml: 'പ്രസിദ്ധീകരിച്ച തീയതി: 01/06/2022',
    display_order: 1,
  },
  {
    id: 'poster_2_group',
    source_id: 'poster_2',
    title_en: 'Poster 2 — Publication Date Unknown',
    title_ml: 'പോസ്റ്റർ 2 — തീയതി രേഖപ്പെടുത്തിയിട്ടില്ല',
    subtitle_en: 'Publication date is not stated on the original poster',
    subtitle_ml: 'യഥാർത്ഥ പോസ്റ്ററിൽ പ്രസിദ്ധീകരിച്ച തീയതി വ്യക്തമല്ല',
    display_order: 2,
  },
] as const;

export const FIXED_DIRECTIONS: readonly RouteDirection[] = [
  {
    id: 'towards_wandoor',
    slug: 'towards-wandoor',
    route_group_id: 'poster_1_group',
    source_id: 'poster_1',
    origin_en: 'Kayattam',
    origin_ml: 'കയറ്റം',
    destination_en: 'Wandoor',
    destination_ml: 'വണ്ടൂർ',
    direction_label_en: 'Kayattam to Wandoor',
    direction_label_ml: 'കയറ്റം To വണ്ടൂർ',
    display_order: 1,
  },
  {
    id: 'towards_pookkottupadam',
    slug: 'towards-pookkottupadam',
    route_group_id: 'poster_1_group',
    source_id: 'poster_1',
    origin_en: 'Kayattam',
    origin_ml: 'കയറ്റം',
    destination_en: 'Pookkottupadam',
    destination_ml: 'പൂക്കോട്ടുംപാടം',
    direction_label_en: 'Kayattam to Pookkottupadam',
    direction_label_ml: 'കയറ്റം To പൂക്കോട്ടുംപാടം',
    display_order: 2,
  },
  {
    id: 'wandoor_to_palamadam',
    slug: 'wandoor-to-palamadam',
    route_group_id: 'poster_2_group',
    source_id: 'poster_2',
    origin_en: 'Wandoor',
    origin_ml: 'വണ്ടൂർ',
    destination_en: 'Palamadam',
    destination_ml: 'പാലാമഠം',
    direction_label_en: 'Wandoor to Palamadam',
    direction_label_ml: 'വണ്ടൂർ → പാലാമഠം',
    display_order: 3,
  },
  {
    id: 'palamadam_to_wandoor',
    slug: 'palamadam-to-wandoor',
    route_group_id: 'poster_2_group',
    source_id: 'poster_2',
    origin_en: 'Palamadam',
    origin_ml: 'പാലാമഠം',
    destination_en: 'Wandoor',
    destination_ml: 'വണ്ടൂർ',
    direction_label_en: 'Palamadam to Wandoor',
    direction_label_ml: 'പാലാമഠം → വണ്ടൂർ',
    display_order: 4,
  },
] as const;
