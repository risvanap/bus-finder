-- BUS FINDER: Seed Fixed Source Poster Metadata, Locations & 4 Documented Routes
-- NOTE: Intentionally contains ZERO invented bus names or timings.
-- Timetable entries must only be inserted after manual transcription of Poster 1 & Poster 2.

INSERT INTO public.posters (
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
    'Source Poster 1 (Wandoor & Pookkottumpadam Directions)',
    'ഉറവിട പോസ്റ്റർ 1 (വണ്ടൂർ & പൂക്കോട്ടുപാടം ദിശകൾ)',
    DATE '2022-06-01',
    TRUE,
    'Published on 01/06/2022',
    'പ്രസിദ്ധീകരിച്ച തീയതി: 01/06/2022',
    'Historical timetable published on 01/06/2022. Do not assume these timings are currently operating; verify locally before travel.',
    '01/06/2022-ൽ പ്രസിദ്ധീകരിച്ച പഴയ സമയക്രമമാണിത്. ഈ സമയങ്ങൾ ഇപ്പോഴും നിലവിലുണ്ടെന്ന് കരുതരുത്; യാത്രയ്ക്ക് മുമ്പ് നേരിട്ട് ഉറപ്പുവരുത്തുക.'
),
(
    'poster_2',
    'Source Poster 2 (Wandoor ↔ Palamadam)',
    'ഉറവിട പോസ്റ്റർ 2 (വണ്ടൂർ ↔ പാലമടം)',
    NULL,
    FALSE,
    'Publication date unknown / not stated on source poster',
    'പ്രസിദ്ധീകരിച്ച തീയതി വ്യക്തമല്ല / പോസ്റ്ററിൽ രേഖപ്പെടുത്തിയിട്ടില്ല',
    'Source poster does not state a publication date. Treat as historical reference only and verify current bus availability locally.',
    'ഈ പോസ്റ്ററിൽ പ്രസിദ്ധീകരിച്ച തീയതി രേഖപ്പെടുത്തിയിട്ടില്ല. ഇതൊരു ചരിത്രപരമായ റഫറൻസായി മാത്രം കാണുക; നിലവിലെ സർവീസുകൾ നേരിട്ട് ഉറപ്പുവരുത്തുക.'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.locations (id, name_en, name_ml) VALUES
    ('wandoor', 'Wandoor', 'വണ്ടൂർ'),
    ('pookkottumpadam', 'Pookkottumpadam', 'പൂക്കോട്ടുപാടം'),
    ('palamadam', 'Palamadam', 'പാലമടം')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.routes (
    id,
    slug,
    poster_id,
    origin_location_id,
    destination_location_id,
    direction_label_en,
    direction_label_ml,
    display_order
) VALUES
    (
        'poster1_towards_wandoor',
        'towards-wandoor',
        'poster_1',
        NULL,
        'wandoor',
        'Buses towards Wandoor',
        'വണ്ടൂർ ഭാഗത്തേക്കുള്ള ബസുകൾ',
        1
    ),
    (
        'poster1_towards_pookkottumpadam',
        'towards-pookkottumpadam',
        'poster_1',
        NULL,
        'pookkottumpadam',
        'Buses towards Pookkottumpadam',
        'പൂക്കോട്ടുപാടം ഭാഗത്തേക്കുള്ള ബസുകൾ',
        2
    ),
    (
        'poster2_wandoor_to_palamadam',
        'wandoor-to-palamadam',
        'poster_2',
        'wandoor',
        'palamadam',
        'Wandoor to Palamadam',
        'വണ്ടൂർ → പാലമടം',
        3
    ),
    (
        'poster2_palamadam_to_wandoor',
        'palamadam-to-wandoor',
        'poster_2',
        'palamadam',
        'wandoor',
        'Palamadam to Wandoor',
        'പാലമടം → വണ്ടൂർ',
        4
    )
ON CONFLICT (id) DO NOTHING;
