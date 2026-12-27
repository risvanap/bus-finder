export type AppLanguage = 'en' | 'ml';

export interface AppTranslation {
  appName: string;
  appTagline: string;
  nav: {
    home: string;
    timetables: string;
    posters: string;
    about: string;
    admin: string;
    adminSignIn: string;
    backToHome: string;
    footerNote: string;
  };
  lang: {
    toggleLabel: string;
    english: string;
    malayalam: string;
  };
  viewMode: {
    mobile: string;
    pc: string;
    switchLabel: string;
  };
  nextBus: {
    sectionTitle: string;
    sectionSubtitle: string;
    badgeLabel: string;
    tomorrowBadge: string;
  };
  favorites: {
    sectionTitle: string;
    routesLabel: string;
    busesLabel: string;
    pinRoute: string;
    unpinRoute: string;
    pinBus: string;
    unpinBus: string;
  };
  busTrips: {
    viewAllTrips: string;
    pageSubtitle: string;
    totalTrips: string;
    noTripsTitle: string;
    noTripsBody: string;
  };
  routeActions: {
    shareRouteWhatsApp: string;
    printPdf: string;
  };
  feedback: {
    reportTimingChange: string;
    reportShort: string;
    aboutCardTitle: string;
    aboutCardBody: string;
  };
  qrPoster: {
    linkLabel: string;
    pageTitle: string;
    headline: string;
    subheadline: string;
    scanHint: string;
    printButton: string;
    downloadButton: string;
    shareButton: string;
    step1: string;
    step2: string;
    step3: string;
    routesTitle: string;
  };
  disclaimer: {
    globalTitle: string;
    globalBody: string;
    poster1Badge: string;
    poster2Badge: string;
    notCurrentlyValid: string;
    strictSourceBadge: string;
  };
  home: {
    heroEyebrow: string;
    welcomeMalayalam: string;
    heroTitle: string;
    heroSubtitle: string;
    heroSearchPlaceholder: string;
    searchButton: string;
    heroSearchResultsTitle: string;
    heroSearchEmpty: string;
    clearSearch: string;
    browseEyebrow: string;
    chooseRouteTitle: string;
    browseSubtitle: string;
    group1Eyebrow: string;
    group1Title: string;
    group2Eyebrow: string;
    group2Title: string;
    poster1GroupTitle: string;
    poster1GroupMeta: string;
    poster2GroupTitle: string;
    poster2GroupMeta: string;
    viewTimetable: string;
    unconfiguredNoticeTitle: string;
    unconfiguredNoticeBody: string;
    entriesCountLabel: string;
    unclearCountLabel: string;
  };
  route: {
    searchPlaceholder: string;
    allPeriods: string;
    morning: string;
    afternoon: string;
    evening: string;
    night: string;
    unclearOnly: string;
    showUnclearToggle: string;
    resetFilters: string;
    departureTime: string;
    busName: string;
    directionLabel: string;
    sourceLabel: string;
    posterText: string;
    notes: string;
    details: string;
    shareWhatsApp: string;
    close: string;
    noEntriesTitle: string;
    noEntriesBody: string;
    noFilteredMatches: string;
    loading: string;
    loadError: string;
    retry: string;
    historicalRefTag: string;
  };
  verification: {
    verified: string;
    unclear: string;
    unverified: string;
    unclearWarningPrefix: string;
    rowReference: string;
  };
  posters: {
    pageTitle: string;
    pageSubtitle: string;
    publicationDateLabel: string;
    unknownDateValue: string;
    directionsCovered: string;
    flaggedItemsTitle: string;
    noFlaggedItems: string;
    noPosterImageUploaded: string;
  };
  about: {
    pageTitle: string;
    scopeTitle: string;
    scopeBody: string;
    rulesTitle: string;
    rules: readonly string[];
    malayalamSupportTitle: string;
    malayalamSupportBody: string;
  };
  admin: {
    loginTitle: string;
    loginSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    signIn: string;
    signOut: string;
    signingIn: string;
    supabaseMissing: string;
    unauthorizedAdmin: string;
    dashboardTitle: string;
    verifyQueueTitle: string;
    entriesTitle: string;
    busOperatorsTitle: string;
    auditLogTitle: string;
    totalEntries: string;
    verifiedEntries: string;
    unclearEntries: string;
    unverifiedEntries: string;
    addEntryTitle: string;
    editEntryTitle: string;
    selectRoute: string;
    selectOperator: string;
    noOperatorLinked: string;
    rawTimeText: string;
    normalizedTime: string;
    busNameEn: string;
    busNameMl: string;
    rawPosterName: string;
    operatorNotesEn: string;
    operatorNotesMl: string;
    addOperatorTitle: string;
    editOperatorTitle: string;
    serviceNoteEn: string;
    serviceNoteMl: string;
    rawPosterText: string;
    posterRowRef: string;
    statusLabel: string;
    unclearReasonEn: string;
    unclearReasonMl: string;
    publishEntry: string;
    activeStatus: string;
    inactiveStatus: string;
    activateAction: string;
    deactivateAction: string;
    saveEntry: string;
    updateEntry: string;
    cancelEdit: string;
    editAction: string;
    deleteAction: string;
    confirmDeletePrefix: string;
    markVerified: string;
    flagUnclear: string;
    posterReferenceViewer: string;
    uploadPosterScan: string;
    noQueueItems: string;
    noOperators: string;
    noAuditLogs: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, AppTranslation> = {
  en: {
    appName: 'BUS FINDER',
    appTagline: 'LOCAL TIMETABLES',
    nav: {
      home: 'Home',
      timetables: 'Timetables',
      posters: 'Source Posters',
      about: 'About',
      admin: 'Admin',
      adminSignIn: 'Admin sign in',
      backToHome: 'All Routes',
      footerNote: 'BUS FINDER · Local Bus Timetables',
    },
    lang: {
      toggleLabel: 'Language',
      english: 'English',
      malayalam: 'മലയാളം',
    },
    viewMode: {
      mobile: 'Mobile',
      pc: 'PC',
      switchLabel: 'Switch layout between Mobile View and PC View',
    },
    nextBus: {
      sectionTitle: 'Next Bus Departures',
      sectionSubtitle: 'Based on your device clock',
      badgeLabel: 'NEXT BUS',
      tomorrowBadge: 'TOMORROW',
    },
    favorites: {
      sectionTitle: 'Favorites',
      routesLabel: 'Pinned Routes',
      busesLabel: 'Pinned Buses',
      pinRoute: 'Save route to favorites',
      unpinRoute: 'Remove route from favorites',
      pinBus: 'Save bus to favorites',
      unpinBus: 'Remove bus from favorites',
    },
    busTrips: {
      viewAllTrips: 'View all trips for this bus',
      pageSubtitle: 'All scheduled departures across the four directions',
      totalTrips: 'trips',
      noTripsTitle: 'No trips found',
      noTripsBody: 'No scheduled departures matched this bus name.',
    },
    routeActions: {
      shareRouteWhatsApp: 'Share list on WhatsApp',
      printPdf: 'Print / PDF',
    },
    feedback: {
      reportTimingChange: 'Time changed? Report it',
      reportShort: 'Time changed?',
      aboutCardTitle: 'Report a Timing Change',
      aboutCardBody:
        'Noticed a bus running at a different time? Send a quick WhatsApp message to help keep the timetable updated.',
    },
    qrPoster: {
      linkLabel: 'QR Code Poster',
      pageTitle: 'Bus Stop QR Poster',
      headline: 'Bus Timings on Your Phone!',
      subheadline: 'Scan this QR code to check the next bus instantly',
      scanHint: 'Point your phone camera at the QR code',
      printButton: 'Print / Save PDF',
      downloadButton: 'Download QR (PNG)',
      shareButton: 'Share on WhatsApp',
      step1: 'Open Camera',
      step2: 'Scan QR Code',
      step3: 'View Timings',
      routesTitle: 'Available Directions',
    },
    disclaimer: {
      globalTitle: 'Current Local Bus Timetable',
      globalBody:
        'Showing the current local bus timings from Poster 1 (published 01/06/2022) and Poster 2 (publication date not printed on poster).',
      poster1Badge: 'Poster 1 • 01/06/2022',
      poster2Badge: 'Poster 2 • Date Unknown',
      notCurrentlyValid: 'Active Timetable',
      strictSourceBadge: 'Source-Restricted Archive',
    },
    home: {
      heroEyebrow: 'LOCAL BUS TIMETABLES',
      welcomeMalayalam: 'ബസ് ഫൈൻഡറിലേക്ക് സ്വാഗതം',
      heroTitle: 'Find your bus. Know when it leaves.',
      heroSubtitle:
        'Search by bus name or browse one of four local bus directions.',
      heroSearchPlaceholder: 'Search by bus name or time',
      searchButton: 'Search',
      heroSearchResultsTitle: 'Matching Buses',
      heroSearchEmpty: 'No buses matched your search.',
      clearSearch: 'Clear',
      browseEyebrow: '01 / BROWSE BY DIRECTION',
      chooseRouteTitle: 'Choose a timetable',
      browseSubtitle: 'Select a direction to see its departure times.',
      group1Eyebrow: 'TIMETABLE 01',
      group1Title: 'Kayattam → Wandoor / Pookkottupadam',
      group2Eyebrow: 'TIMETABLE 02',
      group2Title: 'Wandoor / Palamadam',
      poster1GroupTitle: 'Poster 1 — Dated 01/06/2022',
      poster1GroupMeta: 'Historical publication date: 01/06/2022',
      poster2GroupTitle: 'Poster 2 — Publication Date Unknown',
      poster2GroupMeta: 'Publication date is not stated on the original poster',
      viewTimetable: 'View Timetable',
      unconfiguredNoticeTitle: 'Local Poster Archive Mode (Supabase Not Connected)',
      unconfiguredNoticeBody:
        'Showing all 106 transcribed schedules directly from Poster 1 and Poster 2. Connect your Supabase project to enable live Admin editing and verification logs.',
      entriesCountLabel: 'Buses',
      unclearCountLabel: 'Flagged Unclear',
    },
    route: {
      searchPlaceholder: 'Search bus name or poster text...',
      allPeriods: 'All',
      morning: 'Morning',
      afternoon: 'Afternoon',
      evening: 'Evening',
      night: 'Night',
      unclearOnly: 'Unclear Only',
      showUnclearToggle: 'Show flagged unclear entries',
      resetFilters: 'Reset Filters',
      departureTime: 'Printed Departure Time',
      busName: 'Bus Name',
      directionLabel: 'Journey Direction',
      sourceLabel: 'Source Poster & Date',
      posterText: 'Verbatim Poster Text',
      notes: 'Poster Notes',
      details: 'Bus Schedule Details',
      shareWhatsApp: 'Share via WhatsApp',
      close: 'Close',
      noEntriesTitle: 'Awaiting Verified Poster Transcription',
      noEntriesBody:
        'No timetable entries have been transcribed for this direction yet. Per project policy, placeholder or invented bus timings are never shown.',
      noFilteredMatches: 'No transcribed entries match your current search or filter.',
      loading: 'Loading timetable...',
      loadError: 'Unable to fetch bus schedules from Supabase.',
      retry: 'Retry',
      historicalRefTag: 'Active Poster Schedule',
    },
    verification: {
      verified: 'Verified from Poster',
      unclear: 'Unclear — Needs Manual Verification',
      unverified: 'Pending Verification',
      unclearWarningPrefix: 'Verification Note:',
      rowReference: 'Poster Ref:',
    },
    posters: {
      pageTitle: 'Source Posters & Data Transparency',
      pageSubtitle:
        'Provenance, publication date disclosures, and items flagged for manual verification.',
      publicationDateLabel: 'Publication Date',
      unknownDateValue: 'Unknown / Not stated on poster',
      directionsCovered: 'Documented Directions',
      flaggedItemsTitle: 'Entries Flagged as Unclear',
      noFlaggedItems: 'No entries are currently flagged as unclear.',
      noPosterImageUploaded: 'Original poster scan not yet uploaded to storage.',
    },
    about: {
      pageTitle: 'About BUS FINDER & Data Rules',
      scopeTitle: 'Strict Scope',
      scopeBody:
        'BUS FINDER provides local bus timings for Kayattam to Wandoor, Kayattam to Pookkottupadam, Wandoor to Palamadam, and Palamadam to Wandoor.',
      rulesTitle: 'Features',
      rules: [
        'Quick search by bus name, time, or place note.',
        'Morning, afternoon, evening, and night time filters.',
        'Direct WhatsApp sharing for any bus timing.',
        'Full English and Malayalam language support.',
      ],
      malayalamSupportTitle: 'Bilingual Support',
      malayalamSupportBody:
        'Use the English / മലയാളം switcher in the top navigation bar at any time to switch interface labels, direction names, WhatsApp share text, and warnings.',
    },
    admin: {
      loginTitle: 'Admin Verification Console',
      loginSubtitle:
        'Sign in with an authorized Supabase Admin account to transcribe, edit, or verify poster entries.',
      emailLabel: 'Admin Email',
      passwordLabel: 'Password',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      signingIn: 'Signing in...',
      supabaseMissing: 'Supabase URL and Anon Key are not configured in build environment variables.',
      unauthorizedAdmin:
        'Your account is authenticated but not registered as an active admin in admin_users.',
      dashboardTitle: 'Overview',
      verifyQueueTitle: 'Verification Queue',
      entriesTitle: 'Manage Schedules',
      busOperatorsTitle: 'Manage Bus Names',
      auditLogTitle: 'Change History',
      totalEntries: 'Total Rows',
      verifiedEntries: 'Verified',
      unclearEntries: 'Unclear',
      unverifiedEntries: 'Unverified',
      addEntryTitle: 'Add Bus Schedule',
      editEntryTitle: 'Edit Bus Schedule',
      selectRoute: 'Documented Direction (Fixed)',
      selectOperator: 'Linked Bus Operator (Optional)',
      noOperatorLinked: '— Enter manually / none linked —',
      rawTimeText: 'Printed Time (Exact from Poster)',
      normalizedTime: '24h Time (Optional if illegible)',
      busNameEn: 'Bus Name (English)',
      busNameMl: 'Bus Name (Malayalam)',
      rawPosterName: 'Verbatim Poster Bus Name',
      operatorNotesEn: 'Operator Notes (English)',
      operatorNotesMl: 'Operator Notes (Malayalam)',
      addOperatorTitle: 'Add Bus Name',
      editOperatorTitle: 'Edit Bus Name',
      serviceNoteEn: 'Poster Note (English, if printed)',
      serviceNoteMl: 'Poster Note (Malayalam, if printed)',
      rawPosterText: 'Verbatim Poster Text',
      posterRowRef: 'Poster Row / Column Ref',
      statusLabel: 'Verification Status',
      unclearReasonEn: 'Unclear Reason (English — required if unclear)',
      unclearReasonMl: 'Unclear Reason (Malayalam — required if unclear)',
      publishEntry: 'Active (Visible on Public View)',
      activeStatus: 'Active',
      inactiveStatus: 'Inactive',
      activateAction: 'Activate',
      deactivateAction: 'Deactivate',
      saveEntry: 'Save Schedule',
      updateEntry: 'Update Schedule',
      cancelEdit: 'Cancel Edit',
      editAction: 'Edit',
      deleteAction: 'Delete',
      confirmDeletePrefix: 'Delete item',
      markVerified: 'Mark Verified',
      flagUnclear: 'Flag Unclear',
      posterReferenceViewer: 'Source Poster Reference',
      uploadPosterScan: 'Upload Poster Scan (Super Admin)',
      noQueueItems: 'No unverified or unclear entries in the queue.',
      noOperators: 'No bus names have been registered yet.',
      noAuditLogs: 'No schedule change history records yet.',
    },
  },
  ml: {
    appName: 'ബസ് ഫൈൻഡർ',
    appTagline: 'പ്രാദേശിക ബസ് സമയക്രമം',
    nav: {
      home: 'ഹോം',
      timetables: 'സമയക്രമം',
      posters: 'ഉറവിട പോസ്റ്ററുകൾ',
      about: 'വിവരങ്ങൾ',
      admin: 'അഡ്മിൻ',
      adminSignIn: 'അഡ്മിൻ ലോഗിൻ',
      backToHome: 'എല്ലാ റൂട്ടുകളും',
      footerNote: 'ബസ് ഫൈൻഡർ · പ്രാദേശിക ബസ് സമയക്രമം',
    },
    lang: {
      toggleLabel: 'ഭാഷ',
      english: 'English',
      malayalam: 'മലയാളം',
    },
    viewMode: {
      mobile: 'മൊബൈൽ',
      pc: 'പിസി',
      switchLabel: 'മൊബൈൽ വ്യൂവും പിസി വ്യൂവും മാറ്റുക',
    },
    nextBus: {
      sectionTitle: 'ഇനി വരുന്ന ബസ്സുകൾ',
      sectionSubtitle: 'നിങ്ങളുടെ ഫോണിലെ/പിസിയിലെ ഇപ്പോഴത്തെ സമയപ്രകാരം',
      badgeLabel: 'അടുത്ത ബസ്',
      tomorrowBadge: 'നാളെ ആദ്യ ബസ്',
    },
    favorites: {
      sectionTitle: 'പ്രിയപ്പെട്ടവ',
      routesLabel: 'പിൻ ചെയ്ത റൂട്ടുകൾ',
      busesLabel: 'പിൻ ചെയ്ത ബസുകൾ',
      pinRoute: 'പ്രിയപ്പെട്ട റൂട്ടിൽ ചേർക്കുക',
      unpinRoute: 'പ്രിയപ്പെട്ട റൂട്ടിൽ നിന്ന് ഒഴിവാക്കുക',
      pinBus: 'പ്രിയപ്പെട്ട ബസ്സിൽ ചേർക്കുക',
      unpinBus: 'പ്രിയപ്പെട്ട ബസ്സിൽ നിന്ന് ഒഴിവാക്കുക',
    },
    busTrips: {
      viewAllTrips: 'ഈ ബസിന്റെ എല്ലാ ട്രിപ്പുകളും കാണുക',
      pageSubtitle: 'നാല് ദിശകളിലുമുള്ള ഈ ബസിന്റെ മുഴുവൻ സമയക്രമം',
      totalTrips: 'ട്രിപ്പുകൾ',
      noTripsTitle: 'ട്രിപ്പുകൾ കണ്ടെത്തിയില്ല',
      noTripsBody: 'ഈ ബസിന്റെ പേരുമായി പൊരുത്തപ്പെടുന്ന സമയക്രമം ലഭ്യമല്ല.',
    },
    routeActions: {
      shareRouteWhatsApp: 'ലിസ്റ്റ് WhatsApp-ൽ ഷെയർ',
      printPdf: 'പ്രിന്റ് / PDF',
    },
    feedback: {
      reportTimingChange: 'സമയം മാറിയോ? അറിയിക്കുക',
      reportShort: 'സമയം മാറിയോ?',
      aboutCardTitle: 'സമയം മാറിയോ? അറിയിക്കുക',
      aboutCardBody:
        'ഏതെങ്കിലും ബസിന്റെ സമയം മാറിയിട്ടുണ്ടെങ്കിൽ ഒറ്റ ക്ലിക്കിൽ WhatsApp-ൽ അറിയിക്കാം — സമയക്രമം കൃത്യമായി അപ്‌ഡേറ്റ് ചെയ്യാൻ ഇത് സഹായിക്കും.',
    },
    qrPoster: {
      linkLabel: 'QR Code പോസ്റ്റർ',
      pageTitle: 'ബസ് സ്റ്റോപ്പ് QR പോസ്റ്റർ',
      headline: 'ബസ് സമയങ്ങൾ ഇനി ഫോണിൽ!',
      subheadline: 'ക്യു.ആർ കോഡ് സ്കാൻ ചെയ്യൂ — അടുത്ത ബസ് എപ്പോഴെന്ന് അറിയാം',
      scanHint: 'ഫോൺ ക്യാമറ ഈ QR കോഡിലേക്ക് കാണിക്കൂ',
      printButton: 'പ്രിന്റ് / PDF സേവ്',
      downloadButton: 'QR ഡൗൺലോഡ് (PNG)',
      shareButton: 'WhatsApp-ൽ ഷെയർ',
      step1: 'ക്യാമറ തുറക്കുക',
      step2: 'QR സ്കാൻ ചെയ്യുക',
      step3: 'സമയം കാണുക',
      routesTitle: 'ലഭ്യമായ റൂട്ടുകൾ',
    },
    disclaimer: {
      globalTitle: 'നിലവിലുള്ള പ്രാദേശിക ബസ് സമയക്രമം',
      globalBody:
        'പോസ്റ്റർ 1 (പ്രസിദ്ധീകരിച്ച തീയതി: 01/06/2022), പോസ്റ്റർ 2 (തീയതി രേഖപ്പെടുത്തിയിട്ടില്ല) എന്നിവയിലുള്ള നിലവിലുള്ള ബസ് സമയക്രമമാണിത്.',
      poster1Badge: 'പോസ്റ്റർ 1 • 01/06/2022',
      poster2Badge: 'പോസ്റ്റർ 2 • തീയതി അജ്ഞാതം',
      notCurrentlyValid: 'നിലവിലുള്ള സമയക്രമം',
      strictSourceBadge: 'ഉറവിട-നിയന്ത്രിത ശേഖരം',
    },
    home: {
      heroEyebrow: 'പ്രാദേശിക ബസ് സമയക്രമം',
      welcomeMalayalam: 'ബസ് ഫൈൻഡറിലേക്ക് സ്വാഗതം',
      heroTitle: 'ബസ് സമയം എളുപ്പത്തിൽ പരിശോധിക്കാം',
      heroSubtitle:
        'ബസിന്റെ പേര് തിരയുക, അല്ലെങ്കിൽ നാല് ദിശകളിൽ ഒന്ന് തിരഞ്ഞെടുക്കുക.',
      heroSearchPlaceholder: 'ബസിന്റെ പേരോ സമയമോ തിരയുക',
      searchButton: 'തിരയുക',
      heroSearchResultsTitle: 'കണ്ടെത്തിയ ബസുകൾ',
      heroSearchEmpty: 'നിങ്ങളുടെ തിരയലുമായി പൊരുത്തപ്പെടുന്ന ബസുകൾ കണ്ടെത്തിയില്ല.',
      clearSearch: 'മായ്ക്കുക',
      browseEyebrow: '01 / ദിശ തിരഞ്ഞെടുക്കുക',
      chooseRouteTitle: 'സമയക്രമം തിരഞ്ഞെടുക്കുക',
      browseSubtitle: 'പുറപ്പെടുന്ന സമയം കാണാൻ ദിശ തിരഞ്ഞെടുക്കുക.',
      group1Eyebrow: 'ടൈംടേബിൾ 01',
      group1Title: 'കയറ്റം To വണ്ടൂർ / പൂക്കോട്ടുംപാടം',
      group2Eyebrow: 'ടൈംടേബിൾ 02',
      group2Title: 'വണ്ടൂർ / പാലാമഠം',
      poster1GroupTitle: 'പോസ്റ്റർ 1 — തീയതി: 01/06/2022',
      poster1GroupMeta: 'പ്രസിദ്ധീകരിച്ച തീയതി: 01/06/2022',
      poster2GroupTitle: 'പോസ്റ്റർ 2 — തീയതി രേഖപ്പെടുത്തിയിട്ടില്ല',
      poster2GroupMeta: 'യഥാർത്ഥ പോസ്റ്ററിൽ പ്രസിദ്ധീകരിച്ച തീയതി വ്യക്തമല്ല',
      viewTimetable: 'സമയക്രമം കാണുക',
      unconfiguredNoticeTitle: 'ലോക്കൽ പോസ്റ്റർ ശേഖര മോഡ് (Supabase ബന്ധിപ്പിച്ചിട്ടില്ല)',
      unconfiguredNoticeBody:
        'പോസ്റ്റർ 1, പോസ്റ്റർ 2 എന്നിവയിൽ നിന്ന് പകർത്തിയ 106 ബസ് സമയങ്ങളും ഇപ്പോൾ കാണാം. ലൈവ് അഡ്മിൻ തിരുത്തലുകൾക്കായി Supabase പ്രൊജക്റ്റ് ബന്ധിപ്പിക്കുക.',
      entriesCountLabel: 'ബസുകൾ',
      unclearCountLabel: 'അവ്യക്തം',
    },
    route: {
      searchPlaceholder: 'ബസിന്റെ പേര് അല്ലെങ്കിൽ പോസ്റ്റർ വാചകം തിരയുക...',
      allPeriods: 'എല്ലാം',
      morning: 'രാവിലെ',
      afternoon: 'ഉച്ചയ്ക്ക്',
      evening: 'വൈകുന്നേരം',
      night: 'രാത്രി',
      unclearOnly: 'അവ്യക്തമായവ മാത്രം',
      showUnclearToggle: 'പരിശോധന ആവശ്യമുള്ള അവ്യക്ത രേഖകൾ കാണിക്കുക',
      resetFilters: 'ഫിൽട്ടറുകൾ നീക്കം ചെയ്യുക',
      departureTime: 'പോസ്റ്ററിലെ സമയം',
      busName: 'ബസിന്റെ പേര്',
      directionLabel: 'യാത്രാ ദിശ',
      sourceLabel: 'ഉറവിട പോസ്റ്ററും തീയതിയും',
      posterText: 'പോസ്റ്ററിലെ യഥാർത്ഥ വാചകം',
      notes: 'കുറിപ്പുകൾ',
      details: 'ബസ് സമയ വിവരങ്ങൾ',
      shareWhatsApp: 'WhatsApp വഴി പങ്കിടുക',
      close: 'അടയ്ക്കുക',
      noEntriesTitle: 'പോസ്റ്റർ വിവരങ്ങൾ ചേർക്കാനുണ്ട്',
      noEntriesBody:
        'ഈ ദിശയിലേക്കുള്ള ബസ് വിവരങ്ങൾ ഇതുവരെ രേഖപ്പെടുത്തിയിട്ടില്ല. നയമനുസരിച്ച് സാങ്കൽപ്പിക ബസ് പേരുകളോ സമയങ്ങളോ കാണിക്കുന്നതല്ല.',
      noFilteredMatches: 'നിലവിലെ തിരയലിന് അനുയോജ്യമായ വിവരങ്ങളൊന്നും കണ്ടെത്തിയില്ല.',
      loading: 'സമയക്രമം ലോഡ് ചെയ്യുന്നു...',
      loadError: 'Supabase-ൽ നിന്ന് വിവരങ്ങൾ ലഭ്യമാക്കാൻ കഴിഞ്ഞില്ല.',
      retry: 'വീണ്ടും ശ്രമിക്കുക',
      historicalRefTag: 'പോസ്റ്റർ സമയക്രമം',
    },
    verification: {
      verified: 'പോസ്റ്ററിൽ നിന്ന് ഉറപ്പിച്ചത്',
      unclear: 'അവ്യക്തം — നേരിട്ട് പരിശോധിക്കണം',
      unverified: 'പരിശോധന കാത്തിരിക്കുന്നു',
      unclearWarningPrefix: 'പരിശോധനാ കുറിപ്പ്:',
      rowReference: 'പോസ്റ്റർ സൂചന:',
    },
    posters: {
      pageTitle: 'ഉറവിട പോസ്റ്ററുകളും വിവര സുതാര്യതയും',
      pageSubtitle: 'പോസ്റ്ററുകളുടെ തീയതി വിവരങ്ങളും പരിശോധനയ്ക്കായി അടയാളപ്പെടുത്തിയ ഭാഗങ്ങളും.',
      publicationDateLabel: 'പ്രസിദ്ധീകരിച്ച തീയതി',
      unknownDateValue: 'അജ്ഞാതം / പോസ്റ്ററിൽ രേഖപ്പെടുത്തിയിട്ടില്ല',
      directionsCovered: 'രേഖപ്പെടുത്തിയ ദിശകൾ',
      flaggedItemsTitle: 'അവ്യക്തമായി അടയാളപ്പെടുത്തിയവ',
      noFlaggedItems: 'നിലവിൽ അവ്യക്തമായി അടയാളപ്പെടുത്തിയ രേഖകളൊന്നുമില്ല.',
      noPosterImageUploaded: 'യഥാർത്ഥ പോസ്റ്റർ ചിത്രം ഇതുവരെ അപ്‌ലോഡ് ചെയ്തിട്ടില്ല.',
    },
    about: {
      pageTitle: 'ബസ് ഫൈൻഡറിനെക്കുറിച്ചും ഡാറ്റാ നിയമങ്ങളും',
      scopeTitle: 'കൃത്യമായ പരിധി',
      scopeBody:
        'കയറ്റം To വണ്ടൂർ, കയറ്റം To പൂക്കോട്ടുംപാടം, വണ്ടൂർ → പാലാമഠം, പാലാമഠം → വണ്ടൂർ എന്നീ റൂട്ടുകളിലെ പ്രാദേശിക ബസ് സമയക്രമമാണ് ബസ് ഫൈൻഡറിൽ ലഭ്യമാകുന്നത്.',
      rulesTitle: 'പ്രധാന സൗകര്യങ്ങൾ',
      rules: [
        'ബസിന്റെ പേര്, സമയം, അല്ലെങ്കിൽ വഴി ഉപയോഗിച്ച് വേഗത്തിൽ തിരയാം.',
        'രാവിലെ, ഉച്ചയ്ക്ക്, വൈകുന്നേരം, രാത്രി എന്നിങ്ങനെ സമയം വേർതിരിച്ച് കാണാം.',
        'ഏത് ബസ് സമയവും ഒറ്റ ക്ലിക്കിൽ WhatsApp-ലേക്ക് പങ്കിടാം.',
        'മലയാളത്തിലും ഇംഗ്ലീഷിലും എളുപ്പത്തിൽ ഉപയോഗിക്കാം.',
      ],
      malayalamSupportTitle: 'ദ്വിഭാഷാ സൗകര്യം',
      malayalamSupportBody:
        'മുകളിലുള്ള English / മലയാളം ബട്ടൺ ഉപയോഗിച്ച് എപ്പോൾ വേണമെങ്കിലും ഭാഷ മാറ്റാവുന്നതാണ്.',
    },
    admin: {
      loginTitle: 'അഡ്മിൻ പരിശോധനാ കൺസോൾ',
      loginSubtitle:
        'പോസ്റ്റർ വിവരങ്ങൾ ചേർക്കാനോ തിരുത്താനോ പരിശോധിക്കാനോ അംഗീകൃത Supabase അക്കൗണ്ട് ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക.',
      emailLabel: 'അഡ്മിൻ ഇമെയിൽ',
      passwordLabel: 'പാസ്‌വേഡ്',
      signIn: 'ലോഗിൻ ചെയ്യുക',
      signOut: 'ലോഗൗട്ട്',
      signingIn: 'ലോഗിൻ ചെയ്യുന്നു...',
      supabaseMissing: 'ബിൽഡ് എൻവയോൺമെന്റിൽ Supabase URL ഉം Anon Key ഉം സജ്ജീകരിച്ചിട്ടില്ല.',
      unauthorizedAdmin: 'ഈ അക്കൗണ്ടിന് admin_users-ൽ സജീവ അഡ്മിൻ അനുമതിയില്ല.',
      dashboardTitle: 'സംഗ്രഹം',
      verifyQueueTitle: 'പരിശോധനാ ക്യൂ',
      entriesTitle: 'സമയക്രമം നിയന്ത്രിക്കുക',
      busOperatorsTitle: 'ബസ് പേരുകൾ',
      auditLogTitle: 'മാറ്റങ്ങളുടെ രേഖ',
      totalEntries: 'ആകെ രേഖകൾ',
      verifiedEntries: 'ഉറപ്പിച്ചത്',
      unclearEntries: 'അവ്യക്തം',
      unverifiedEntries: 'പരിശോധിക്കാനുള്ളത്',
      addEntryTitle: 'സമയക്രമം ചേർക്കുക',
      editEntryTitle: 'സമയക്രമം തിരുത്തുക',
      selectRoute: 'റൂട്ട് തിരഞ്ഞെടുക്കുക (നിശ്ചിതം)',
      selectOperator: 'ബസ് പേര് തിരഞ്ഞെടുക്കുക (ഐച്ഛികം)',
      noOperatorLinked: '— നേരിട്ട് ടൈപ്പ് ചെയ്യുക —',
      rawTimeText: 'പോസ്റ്ററിലെ സമയം (അതേപടി)',
      normalizedTime: '24 മണിക്കൂർ സമയം (വ്യക്തമാണെങ്കിൽ)',
      busNameEn: 'ബസിന്റെ പേര് (English)',
      busNameMl: 'ബസിന്റെ പേര് (മലയാളം)',
      rawPosterName: 'പോസ്റ്ററിലെ യഥാർത്ഥ ബസ് പേര്',
      operatorNotesEn: 'കുറിപ്പ് (English)',
      operatorNotesMl: 'കുറിപ്പ് (മലയാളം)',
      addOperatorTitle: 'ബസ് പേര് ചേർക്കുക',
      editOperatorTitle: 'ബസ് പേര് തിരുത്തുക',
      serviceNoteEn: 'കുറിപ്പ് (English, പോസ്റ്ററിൽ ഉണ്ടെങ്കിൽ)',
      serviceNoteMl: 'കുറിപ്പ് (മലയാളം, പോസ്റ്ററിൽ ഉണ്ടെങ്കിൽ)',
      rawPosterText: 'പോസ്റ്ററിലെ യഥാർത്ഥ വാചകം',
      posterRowRef: 'പോസ്റ്റർ വരി / നിര സൂചന',
      statusLabel: 'പരിശോധനാ നില',
      unclearReasonEn: 'അവ്യക്തതയ്ക്കുള്ള കാരണം (English)',
      unclearReasonMl: 'അവ്യക്തതയ്ക്കുള്ള കാരണം (മലയാളം)',
      publishEntry: 'സജീവം (പൊതുജനങ്ങൾക്ക് കാണിക്കുക)',
      activeStatus: 'സജീവം',
      inactiveStatus: 'നിഷ്ക്രിയം',
      activateAction: 'സജീവമാക്കുക',
      deactivateAction: 'നിഷ്ക്രിയമാക്കുക',
      saveEntry: 'സേവ് ചെയ്യുക',
      updateEntry: 'പുതുക്കുക',
      cancelEdit: 'തിരുത്തൽ റദ്ദാക്കുക',
      editAction: 'തിരുത്തുക',
      deleteAction: 'നീക്കം ചെയ്യുക',
      confirmDeletePrefix: 'ഈ രേഖ നീക്കം ചെയ്യണോ',
      markVerified: 'ഉറപ്പാക്കിയതായി അടയാളപ്പെടുത്തുക',
      flagUnclear: 'അവ്യക്തമായി അടയാളപ്പെടുത്തുക',
      posterReferenceViewer: 'ഉറവിട പോസ്റ്റർ ചിത്രം',
      uploadPosterScan: 'പോസ്റ്റർ ചിത്രം അപ്‌ലോഡ് ചെയ്യുക',
      noQueueItems: 'പരിശോധിക്കാനുള്ള അവ്യക്ത രേഖകളൊന്നും ഇല്ല.',
      noOperators: 'ബസ് പേരുകൾ ഇതുവരെ ചേർത്തിട്ടില്ല.',
      noAuditLogs: 'മാറ്റങ്ങളുടെ രേഖകൾ ഇതുവരെയില്ല.',
    },
  },
};
