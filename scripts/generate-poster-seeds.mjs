import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/**
 * Canonical transcription of the two user-uploaded posters:
 * - Poster 1 (01/06/2022): Towards Wandoor (44 rows), Towards Pookkottupadam (43 rows)
 * - Poster 2 (Date Unknown): Wandoor to Palamadam (9 rows), Palamadam to Wandoor (10 rows)
 * Total: 106 schedule rows, 21 unique bus names. Zero invented rows.
 */

const OPERATORS = [
  { name_en: 'BISMILLAH', name_ml: 'ബിസ്മില്ല', raw_poster_name: 'BISMILLAH' },
  { name_en: 'CANARA', name_ml: 'കാനറ', raw_poster_name: 'CANARA' },
  { name_en: 'CVS', name_ml: 'സി.വി.എസ്', raw_poster_name: 'CVS' },
  { name_en: 'ERANIKKAL', name_ml: 'എരണിക്കൽ', raw_poster_name: 'ERANIKKAL' },
  { name_en: 'FATHIMA', name_ml: 'ഫാത്തിമ', raw_poster_name: 'FATHIMA' },
  { name_en: 'GALAXY', name_ml: 'ഗാലക്സി', raw_poster_name: 'GALAXY' },
  { name_en: 'HASEEB', name_ml: 'ഹസീബ്', raw_poster_name: 'HASEEB' },
  { name_en: 'INDIAN', name_ml: 'ഇന്ത്യൻ', raw_poster_name: 'INDIAN' },
  { name_en: 'KOTTAKKUNU', name_ml: 'കോട്ടക്കുന്ന്', raw_poster_name: 'KOTTAKKUNU' },
  { name_en: 'LAILA', name_ml: 'ലൈല', raw_poster_name: 'LAILA' },
  { name_en: 'MAKKAH', name_ml: 'മക്ക', raw_poster_name: 'MAKKAH' },
  { name_en: 'MAN.CO', name_ml: 'മാൻകോ', raw_poster_name: 'MAN.CO' },
  { name_en: 'PKB', name_ml: 'പി.കെ.ബി', raw_poster_name: 'PKB' },
  { name_en: 'PPS', name_ml: 'പി.പി.എസ്', raw_poster_name: 'PPS' },
  { name_en: 'PTA', name_ml: 'പി.ടി.എ', raw_poster_name: 'PTA' },
  { name_en: 'PTN', name_ml: 'പി.ടി.എൻ', raw_poster_name: 'PTN' },
  { name_en: 'ROYAL', name_ml: 'റോയൽ', raw_poster_name: 'ROYAL' },
  { name_en: 'SAFA', name_ml: 'സഫ', raw_poster_name: 'SAFA' },
  { name_en: 'SRAMBIKKAL', name_ml: 'സ്രാമ്പിക്കൽ', raw_poster_name: 'SRAMBIKKAL' },
  { name_en: 'VANIYAMPURAKKAL', name_ml: 'വാണിയംപുരക്കൽ', raw_poster_name: 'VANIYAMPPURAKKAL' },
  { name_en: 'VPB', name_ml: 'വി.പി.ബി', raw_poster_name: 'VPB' },
];

const PLACE_NOTES = {
  'കോഴിക്കോട്': 'Kozhikode',
  'മഞ്ചേരി': 'Manjeri',
  'നിലമ്പൂർ': 'Nilambur',
  'തിരൂർ': 'Tirur',
  'അരീക്കോട്': 'Areekode',
  'പെരിന്തൽമണ്ണ': 'Perinthalmanna',
  'കാഞ്ഞിരം പാടം': 'Kanjirampadam',
  'എടക്കര': 'Edakkara',
  'കരുളായി': 'Karulai',
  'പാട്ടക്കരിമ്പ്': 'Pattakkarimbu',
  'കാരാട്': 'Karad',
  'TK കോളനി': 'TK Colony',
  'അമരമ്പലം': 'Amarambalam',
  'വാണിയമ്പലം': 'Vaniyambalam',
  'ശാരിയിൽ': 'Shariyil',
  'നടുവത്ത്': 'Naduvath',
};

const POSTER_1_WANDOOR = [
  ['6.20', '06:20:00', 'MAN.CO', 'കോഴിക്കോട്', '6.20 - MAN.CO (കോഴിക്കോട് )'],
  ['7.10', '07:10:00', 'PKB', 'മഞ്ചേരി', '7.10 - PKB (മഞ്ചേരി)'],
  ['7.35', '07:35:00', 'VANIYAMPPURAKKAL', 'നിലമ്പൂർ', '7.35 - VANIYAMPPURAKKAL (നിലമ്പൂർ)'],
  ['7.50', '07:50:00', 'LAILA', 'തിരൂർ', '7.50 - LAILA (തിരൂർ)'],
  ['8.00', '08:00:00', 'ERANIKKAL', 'അരീക്കോട്', '8.00 - ERANIKKAL(അരീക്കോട്)'],
  ['8.15', '08:15:00', 'FATHIMA', 'നിലമ്പൂർ', '8.15 - FATHIMA (നിലമ്പൂർ)'],
  ['8.25', '08:25:00', 'INDIAN', null, '8.25 - INDIAN'],
  ['8.45', '08:45:00', 'BISMILLAH', null, '8.45 - BISMILLAH'],
  ['9.05', '09:05:00', 'PPS', null, '9.05 - PPS'],
  ['9.15', '09:15:00', 'BISMILLAH', null, '9.15 - BISMILLAH'],
  ['9.25', '09:25:00', 'MAN.CO', 'മഞ്ചേരി', '9.25 - MAN.CO (മഞ്ചേരി)'],
  ['9.40', '09:40:00', 'PPS', null, '9.40 - PPS'],
  ['9.50', '09:50:00', 'MAKKAH', 'പെരിന്തൽമണ്ണ', '9.50 - MAKKAH (പെരിന്തൽമണ്ണ)'],
  ['10.10', '10:10:00', 'MAKKAH', 'കാഞ്ഞിരം പാടം', '10.10 - MAKKAH (കാഞ്ഞിരം പാടം)'],
  ['10.20', '10:20:00', 'VPB', null, '10.20 - VPB'],
  ['10.50', '10:50:00', 'CVS', 'നിലമ്പൂർ', '10.50 - CVS (നിലമ്പൂർ)'],
  ['11.15', '11:15:00', 'HASEEB', null, '11.15 - HASEEB'],
  ['11.25', '11:25:00', 'PPS', null, '11.25 - PPS'],
  ['11.30', '11:30:00', 'PTA', null, '11.30 - PTA'],
  ['11.35', '11:35:00', 'INDIAN', null, '11.35 - INDIAN'],
  ['12.35', '12:35:00', 'ROYAL', null, '12.35 - ROYAL'],
  ['12.55', '12:55:00', 'PPS', null, '12.55 - PPS'],
  ['01.20', '13:20:00', 'PPS', null, '01.20 - PPS'],
  ['01.35', '13:35:00', 'INDIAN', null, '01.35 - INDIAN'],
  ['01.40', '13:40:00', 'VPB', null, '01.40 - VPB'],
  ['02.15', '14:15:00', 'LAILA', 'തിരൂർ', '02.15 - LAILA (തിരൂർ)'],
  ['02.35', '14:35:00', 'HASEEB', null, '02.35 - HASEEB'],
  ['03.15', '15:15:00', 'MAN.CO', 'മഞ്ചേരി', '03.15 - MAN.CO (മഞ്ചേരി)'],
  ['03.45', '15:45:00', 'MAKKAH', null, '03.45 - MAKKAH'],
  ['04.10', '16:10:00', 'MAKKAH', 'കാഞ്ഞിരം പാടം', '04.10 - MAKKAH (കാഞ്ഞിരം പാടം)'],
  ['04.35', '16:35:00', 'PKB', 'മഞ്ചേരി', '04.35 - PKB (മഞ്ചേരി)'],
  ['04.40', '16:40:00', 'PPS', null, '04.40 - PPS'],
  ['05.15', '17:15:00', 'PTN', null, '05.15 - PTN'],
  ['05.20', '17:20:00', 'PPS', null, '05.20 - PPS'],
  ['05.40', '17:40:00', 'ERANIKKAL', null, '05.40 - ERANIKKAL'],
  ['05.50', '17:50:00', 'INDIAN', null, '05.50 - INDIAN'],
  ['06.00', '18:00:00', 'HASEEB', 'മഞ്ചേരി', '06.00 - HASEEB (മഞ്ചേരി)'],
  ['06.10', '18:10:00', 'MAKKAH', null, '06.10 - MAKKAH'],
  ['06.15', '18:15:00', 'BISMILLAH', null, '06.15 - BISMILLAH'],
  ['06.25', '18:25:00', 'MAN.CO', null, '06.25 - MAN.CO'],
  ['06.35', '18:35:00', 'GALAXY', 'മഞ്ചേരി', '06.35 - GALAXY (മഞ്ചേരി)'],
  ['06.45', '18:45:00', 'VPB', null, '06.45 - VPB'],
  ['07.00', '19:00:00', 'CANARA', null, '07.00 - CANARA'],
  ['07.25', '19:25:00', 'SAFA', null, '07.25 - SAFA'],
];

const POSTER_1_POOKKOTTUPADAM = [
  ['07.00', '07:00:00', 'VPB', 'എടക്കര', '07.00 - VPB (എടക്കര)'],
  ['07.20', '07:20:00', 'ERANIKKAL', null, '07.20 - ERANIKKAL'],
  ['07.45', '07:45:00', 'PPS', 'കരുളായി', '07.45 - PPS (കരുളായി)'],
  ['08.10', '08:10:00', 'MAKKAH', 'പാട്ടക്കരിമ്പ്', '08.10 - MAKKAH (പാട്ടക്കരിമ്പ്)'],
  ['08.30', '08:30:00', 'MAN.CO', null, '08.30 - MAN.CO'],
  ['08.45', '08:45:00', 'HASEEB', 'എടക്കര', '08.45 - HASEEB (എടക്കര)'],
  ['09.00', '09:00:00', 'BISMILLAH', 'കാരാട്', '09.00 - BISMILLAH (കാരാട്)'],
  ['09.05', '09:05:00', 'INDIAN', 'കരുളായി', '09.05 - INDIAN (കരുളായി)'],
  ['09.30', '09:30:00', 'MAKKAH', null, '09.30 - MAKKAH'],
  ['10.00', '10:00:00', 'PPS', 'കരുളായി', '10.00 - PPS (കരുളായി)'],
  ['10.20', '10:20:00', 'PPS', 'എടക്കര', '10.20 - PPS (എടക്കര)'],
  ['10.25', '10:25:00', 'CVS', null, '10.25 - CVS'],
  ['11.15', '11:15:00', 'PTA', 'കാരാട്', '11.15 - PTA (കാരാട്)'],
  ['11.20', '11:20:00', 'VPB', 'എടക്കര', '11.20 - VPB (എടക്കര)'],
  ['11.50', '11:50:00', 'ROYAL', null, '11.50 - ROYAL'],
  ['12.00', '12:00:00', 'INDIAN', 'കരുളായി', '12.00 - INDIAN (കരുളായി)'],
  ['12.15', '12:15:00', 'HASEEB', 'എടക്കര', '12.15 - HASEEB (എടക്കര)'],
  ['12.45', '12:45:00', 'PPS', null, '12.45 - PPS'],
  ['01.10', '13:10:00', 'FATHIMA', 'കരുളായി', '01.10 - FATHIMA (കരുളായി)'],
  ['01.25', '13:25:00', 'MAN.CO', 'TK കോളനി', '01.25 - MAN.CO (TK കോളനി)'],
  ['01.40', '13:40:00', 'PPS', 'എടക്കര', '01.40 - PPS (എടക്കര)'],
  ['02.00', '14:00:00', 'LAILA', 'അമരമ്പലം', '02.00 - LAILA (അമരമ്പലം)'],
  ['02.30', '14:30:00', 'INDIAN', 'എടക്കര', '02.30 - INDIAN (എടക്കര)'],
  ['03.00', '15:00:00', 'PKB', null, '03.00 - PKB'],
  ['03.10', '15:10:00', 'HASEEB', 'എടക്കര', '03.10 - HASEEB (എടക്കര)'],
  ['03.30', '15:30:00', 'MAKKAH', null, '03.30 - MAKKAH'],
  ['03.45', '15:45:00', 'VPB', 'എടക്കര', '03.45 - VPB (എടക്കര)'],
  ['04.15', '16:15:00', 'BISMILLAH', null, '04.15 - BISMILLAH'],
  ['04.25', '16:25:00', 'MAKKAH', 'പാട്ടക്കരിമ്പ്', '04.25 - MAKKAH (പാട്ടക്കരിമ്പ്)'],
  ['04.45', '16:45:00', 'PPS', null, '04.45 - PPS'],
  ['05.00', '17:00:00', 'PTN', 'അമരമ്പലം', '05.00 - PTN (അമരമ്പലം)'],
  ['05.20', '17:20:00', 'PPS', 'എടക്കര', '05.20 - PPS (എടക്കര)'],
  ['05.25', '17:25:00', 'ERANIKKAL', 'അമരമ്പലം', '05.25 - ERANIKKAL(അമരമ്പലം)'],
  ['05.50', '17:50:00', 'MAN.CO', null, '05.50 - MAN.CO'],
  ['06.00', '18:00:00', 'BISMILLAH', 'കാരാട്', '06.00 - BISMILLAH (കാരാട്)'],
  ['06.10', '18:10:00', 'FATHIMA', null, '06.10 - FATHIMA'],
  ['06.25', '18:25:00', 'GALAXY', null, '06.25 - GALAXY'],
  ['06.40', '18:40:00', 'SAFA', null, '06.40 - SAFA'],
  ['07.00', '19:00:00', 'INDIAN', 'കരുളായി', '07.00 - INDIAN (കരുളായി)'],
  ['07.20', '19:20:00', 'PKB', null, '07.20 - PKB'],
  ['07.35', '19:35:00', 'VANIYAMPPURAKKAL', null, '07.35 - VANIYAMPPURAKKAL'],
  ['07.40', '19:40:00', 'MAN.CO', null, '07.40 - MAN.CO'],
  ['08.30', '20:30:00', 'LAILA', null, '08.30 - LAILA'],
];

const POSTER_2_WANDOOR_TO_PALAMADAM = [
  ['8:40', '08:40:00', 'BISMILLAH', 'വാണിയമ്പലം', 'BISMILLAH - 8:40 (വാണിയമ്പലം)'],
  ['8:50', '08:50:00', 'BISMILLAH', 'ശാരിയിൽ', 'BISMILLAH - 8:50 (ശാരിയിൽ)'],
  ['10:55', '10:55:00', 'PTA', 'വാണിയമ്പലം', 'PTA - 10:55 (വാണിയമ്പലം)'],
  ['12:00', '12:00:00', 'KOTTAKKUNU', 'ശാരിയിൽ', 'KOTTAKKUNU - 12:00 (ശാരിയിൽ)'],
  ['2:15', '14:15:00', 'SRAMBIKKAL', 'നടുവത്ത്', 'SRAMBIKKAL - 2:15 (നടുവത്ത് )'],
  ['2:55', '14:55:00', 'BISMILLAH', 'ശാരിയിൽ', 'BISMILLAH - 2:55 (ശാരിയിൽ)'],
  ['4:45', '16:45:00', 'BISMILLAH', 'ശാരിയിൽ', 'BISMILLAH - 4:45 (ശാരിയിൽ)'],
  ['5:40', '17:40:00', 'BISMILLAH', 'വാണിയമ്പലം', 'BISMILLAH - 5:40 (വാണിയമ്പലം)'],
  ['6:30', '18:30:00', 'BISMILLAH', 'ശാരിയിൽ', 'BISMILLAH - 6:30 (ശാരിയിൽ)'],
];

const POSTER_2_PALAMADAM_TO_WANDOOR = [
  ['7:00', '07:00:00', 'KOTTAKKUNU', 'ശാരിയിൽ', 'KOTTAKKUNU - 7:00 (ശാരിയിൽ)'],
  ['8:15', '08:15:00', 'BISMILLAH', 'ശാരിയിൽ', 'BISMILLAH - 8:15 (ശാരിയിൽ)'],
  ['9:15', '09:15:00', 'BISMILLAH', 'വാണിയമ്പലം', 'BISMILLAH - 9:15 (വാണിയമ്പലം)'],
  ['10:10', '10:10:00', 'BISMILLAH', 'ശാരിയിൽ', 'BISMILLAH - 10:10 (ശാരിയിൽ)'],
  ['11:30', '11:30:00', 'PTA', 'നടുവത്ത്', 'PTA - 11:30 (നടുവത്ത്)'],
  ['1:00', '13:00:00', 'KOTTAKKUNU', 'ശാരിയിൽ', 'KOTTAKKUNU - 1:00 (ശാരിയിൽ)'],
  ['3:10', '15:10:00', 'SRAMBIKKAL', 'നടുവത്ത്', 'SRAMBIKKAL - 3:10 (നടുവത്ത് )'],
  ['4:00', '16:00:00', 'BISMILLAH', 'ശാരിയിൽ', 'BISMILLAH - 4:00 (ശാരിയിൽ)'],
  ['5:30', '17:30:00', 'BISMILLAH', 'ശാരിയിൽ', 'BISMILLAH - 5:30 (ശാരിയിൽ)'],
  ['6:15', '18:15:00', 'BISMILLAH', 'വാണിയമ്പലം', 'BISMILLAH - 6:15 (വാണിയമ്പലം)'],
];

const opMap = new Map(OPERATORS.map((op, i) => [
  op.raw_poster_name,
  {
    ...op,
    id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
  },
]));

function buildScheduleRows(rows, sourceId, directionId, refPrefix, isViaPoster) {
  return rows.map(([rawTime, isoTime, busName, noteMl, rawText], idx) => {
    const op = opMap.get(busName);
    if (!op) throw new Error(`Unknown operator: ${busName}`);
    const noteEn = noteMl
      ? `${isViaPoster ? 'Via' : 'Printed note'}: ${PLACE_NOTES[noteMl] || noteMl} (${noteMl})`
      : null;
    const noteMlFull = noteMl
      ? `${isViaPoster ? 'വഴി' : 'കുറിപ്പ്'}: ${noteMl}`
      : null;

    return {
      source_id: sourceId,
      route_direction_id: directionId,
      bus_operator_id: op.id,
      departure_time: isoTime,
      raw_time_text: rawTime,
      bus_name_en: op.name_en,
      bus_name_ml: op.name_ml,
      service_note_en: noteEn,
      service_note_ml: noteMlFull,
      raw_poster_text: rawText,
      poster_row_reference: `${refPrefix} #${idx + 1}`,
      verification_status: 'verified',
      unclear_reason_en: null,
      unclear_reason_ml: null,
      is_active: true,
      sort_order: idx + 1,
    };
  });
}

const allSchedules = [
  ...buildScheduleRows(POSTER_1_WANDOOR, 'poster_1', 'towards_wandoor', 'Poster 1 Left', false),
  ...buildScheduleRows(POSTER_1_POOKKOTTUPADAM, 'poster_1', 'towards_pookkottupadam', 'Poster 1 Right', false),
  ...buildScheduleRows(POSTER_2_WANDOOR_TO_PALAMADAM, 'poster_2', 'wandoor_to_palamadam', 'Poster 2 Top', true),
  ...buildScheduleRows(POSTER_2_PALAMADAM_TO_WANDOOR, 'poster_2', 'palamadam_to_wandoor', 'Poster 2 Bottom', true),
];

const tsOperators = Array.from(opMap.values()).map((op) => ({
  id: op.id,
  name_en: op.name_en,
  name_ml: op.name_ml,
  raw_poster_name: op.raw_poster_name,
  notes_en: null,
  notes_ml: null,
  is_active: true,
  created_at: '2026-12-16T00:00:00Z',
  updated_at: '2026-12-16T00:00:00Z',
}));

const tsSchedules = allSchedules.map((s, idx) => ({
  id: `10000000-0000-4000-8000-${String(idx + 1).padStart(12, '0')}`,
  ...s,
  verified_by: null,
  verified_at: null,
  created_at: '2026-12-16T00:00:00Z',
  updated_at: '2026-12-16T00:00:00Z',
}));

const tsContent = `// Auto-generated verbatim transcription from Poster 1 (01/06/2022) and Poster 2.
// Total: ${tsOperators.length} bus operators, ${tsSchedules.length} bus schedules.
import { BusOperator, BusSchedule } from '../models/timetable.models';

export const POSTER_OPERATORS_SEED: readonly BusOperator[] = ${JSON.stringify(tsOperators, null, 2)} as const;

export const POSTER_SCHEDULES_SEED: readonly BusSchedule[] = ${JSON.stringify(tsSchedules, null, 2)} as const;
`;

const tsPath = resolve('src/app/core/data/poster-schedules.seed.ts');
mkdirSync(dirname(tsPath), { recursive: true });
writeFileSync(tsPath, tsContent, 'utf8');

function sqlStr(val) {
  if (val === null || val === undefined) return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
}

const sqlLines = [
  '-- BUS FINDER: Verbatim Seed Data from User-Supplied Poster 1 (01/06/2022) and Poster 2',
  `-- Operators: ${tsOperators.length} | Schedules: ${tsSchedules.length}`,
  '',
  'INSERT INTO public.bus_operators (id, name_en, name_ml, raw_poster_name, is_active) VALUES',
  tsOperators
    .map(
      (op, idx) =>
        `  (${sqlStr(op.id)}, ${sqlStr(op.name_en)}, ${sqlStr(op.name_ml)}, ${sqlStr(op.raw_poster_name)}, TRUE)${idx === tsOperators.length - 1 ? '' : ','}`
    )
    .join('\n'),
  'ON CONFLICT (id) DO NOTHING;',
  '',
  'INSERT INTO public.bus_schedules (',
  '  id, source_id, route_direction_id, bus_operator_id, departure_time, raw_time_text,',
  '  bus_name_en, bus_name_ml, service_note_en, service_note_ml, raw_poster_text,',
  '  poster_row_reference, verification_status, is_active, sort_order',
  ') VALUES',
  tsSchedules
    .map(
      (s, idx) =>
        `  (${sqlStr(s.id)}, ${sqlStr(s.source_id)}, ${sqlStr(s.route_direction_id)}, ${sqlStr(s.bus_operator_id)}, ${sqlStr(s.departure_time)}, ${sqlStr(s.raw_time_text)}, ${sqlStr(s.bus_name_en)}, ${sqlStr(s.bus_name_ml)}, ${sqlStr(s.service_note_en)}, ${sqlStr(s.service_note_ml)}, ${sqlStr(s.raw_poster_text)}, ${sqlStr(s.poster_row_reference)}, ${sqlStr(s.verification_status)}, TRUE, ${s.sort_order})${idx === tsSchedules.length - 1 ? '' : ','}`
    )
    .join('\n'),
  'ON CONFLICT (id) DO NOTHING;',
  '',
];

writeFileSync(resolve('supabase/migrations/004_seed_poster_data.sql'), sqlLines.join('\n'), 'utf8');
console.log(`Generated ${tsOperators.length} operators and ${tsSchedules.length} schedules.`);
