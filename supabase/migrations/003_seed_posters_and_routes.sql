-- BUS FINDER: Seed Fixed Source Poster Metadata, Route Groups & 4 Permitted Directions
-- Intentionally contains ZERO invented bus names or bus timings.

INSERT INTO public.schedule_sources (
    id,
    title_en,
    title_ml,
    publication_date,
    is_date_known,
    date_note_en,
    date_note_ml,
    historical_disclaimer_en,
    historical_disclaimer_ml
) VALUES
(
    'poster_1',
    'Source Poster 1 (Wandoor & Pookkottupadam Directions)',
    'ഉറവിട പോസ്റ്റർ 1 (വണ്ടൂർ & പൂക്കോട്ടുംപാടം ദിശകൾ)',
    DATE '2022-06-01',
    TRUE,
    'Published on 01/06/2022',
    'പ്രസിദ്ധീകരിച്ച തീയതി: 01/06/2022',
    'Current timetable sourced from Poster 1 (published on 01/06/2022).',
    '01/06/2022-ൽ പ്രസിദ്ധീകരിച്ച പോസ്റ്റർ 1-ലെ നിലവിലുള്ള സമയക്രമമാണിത്.'
),
(
    'poster_2',
    'Source Poster 2 (Wandoor ↔ Palamadam)',
    'ഉറവിട പോസ്റ്റർ 2 (വണ്ടൂർ ↔ പാലാമഠം)',
    NULL,
    FALSE,
    'Publication date unknown / not stated on source poster',
    'പ്രസിദ്ധീകരിച്ച തീയതി വ്യക്തമല്ല / പോസ്റ്ററിൽ രേഖപ്പെടുത്തിയിട്ടില്ല',
    'Current timetable sourced from Poster 2 (publication date is not stated on the poster).',
    'പോസ്റ്റർ 2-ലെ നിലവിലുള്ള സമയക്രമമാണിത് (പോസ്റ്ററിൽ പ്രസിദ്ധീകരിച്ച തീയതി രേഖപ്പെടുത്തിയിട്ടില്ല).'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.route_groups (
    id,
    source_id,
    title_en,
    title_ml,
    subtitle_en,
    subtitle_ml,
    display_order
) VALUES
(
    'poster_1_group',
    'poster_1',
    'Poster 1 — Dated 01/06/2022',
    'പോസ്റ്റർ 1 — തീയതി: 01/06/2022',
    'Historical publication date: 01/06/2022',
    'പ്രസിദ്ധീകരിച്ച തീയതി: 01/06/2022',
    1
),
(
    'poster_2_group',
    'poster_2',
    'Poster 2 — Publication Date Unknown',
    'പോസ്റ്റർ 2 — തീയതി രേഖപ്പെടുത്തിയിട്ടില്ല',
    'Publication date is not stated on the original poster',
    'യഥാർത്ഥ പോസ്റ്ററിൽ പ്രസിദ്ധീകരിച്ച തീയതി വ്യക്തമല്ല',
    2
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.route_directions (
    id,
    slug,
    route_group_id,
    source_id,
    origin_en,
    origin_ml,
    destination_en,
    destination_ml,
    direction_label_en,
    direction_label_ml,
    display_order
) VALUES
(
    'towards_wandoor',
    'towards-wandoor',
    'poster_1_group',
    'poster_1',
    'Kayattam',
    'കയറ്റം',
    'Wandoor',
    'വണ്ടൂർ',
    'Kayattam to Wandoor',
    'കയറ്റം To വണ്ടൂർ',
    1
),
(
    'towards_pookkottupadam',
    'towards-pookkottupadam',
    'poster_1_group',
    'poster_1',
    'Kayattam',
    'കയറ്റം',
    'Pookkottupadam',
    'പൂക്കോട്ടുംപാടം',
    'Kayattam to Pookkottupadam',
    'കയറ്റം To പൂക്കോട്ടുംപാടം',
    2
),
(
    'wandoor_to_palamadam',
    'wandoor-to-palamadam',
    'poster_2_group',
    'poster_2',
    'Wandoor',
    'വണ്ടൂർ',
    'Palamadam',
    'പാലാമഠം',
    'Wandoor to Palamadam',
    'വണ്ടൂർ → പാലാമഠം',
    3
),
(
    'palamadam_to_wandoor',
    'palamadam-to-wandoor',
    'poster_2_group',
    'poster_2',
    'Palamadam',
    'പാലാമഠം',
    'Wandoor',
    'വണ്ടൂർ',
    'Palamadam to Wandoor',
    'പാലാമഠം → വണ്ടൂർ',
    4
)
ON CONFLICT (id) DO NOTHING;
