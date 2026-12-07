export const STORE_KEYS = {
  USERS: 'pulsex_react_users_v1',
  SESSION: 'pulsex_react_session_v1',
  LANG: 'pulsex_react_lang_v1',
  NEWS: 'pulsex_local_news_v1',
  NEWS_CACHE: 'pulsex_news_cache_v1',
  NOTIFS: 'pulsex_notifications_v1',
  INJURIES: 'pulsex_injury_cases_v1'
};

// Safe to be public — points only to your own backend server (never holds any API key)
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:5000';
const NEWS_CACHE_MINUTES = 10;

export const MEDICAL_DEPARTMENTS = [
  'General Medicine',
  'Gynecology & Obstetrics',
  'Pediatrics',
  'Cardiology',
  'Orthopedics',
  'Emergency & Trauma',
  'Dermatology',
  'Neurology',
  'ENT',
  'Ophthalmology',
  'Community & Rural Medicine',
  'General Surgery',
  'Psychiatry'
];

export const INDIAN_HEALTH_CHIPS = [
  // Women-first chips (shown at top for Female, hidden for Male)
  { label: 'Pregnancy / Maternal Care', dept: 'Gynecology & Obstetrics', gender: 'female' },
  { label: 'Period / PCOS Care', dept: 'Gynecology & Obstetrics', gender: 'female' },
  { label: 'Anemia / Low Iron Weakness', dept: 'Gynecology & Obstetrics', gender: 'female' },
  // Common Indian primary health chips
  { label: 'Fever / Viral / Dengue', dept: 'General Medicine', gender: 'all' },
  { label: 'Diabetes / High Sugar', dept: 'General Medicine', gender: 'all' },
  { label: 'High BP / Chest Discomfort', dept: 'Cardiology', gender: 'all' },
  { label: 'Cough / Asthma / Breathing', dept: 'General Medicine', gender: 'all' },
  { label: 'Stomach / Acidity / Diarrhea', dept: 'General Medicine', gender: 'all' },
  { label: 'Joint / Knee / Back Pain', dept: 'Orthopedics', gender: 'all' },
  { label: 'Skin Rash / Allergy', dept: 'Dermatology', gender: 'all' },
  { label: 'Child Fever / Pediatric Care', dept: 'Pediatrics', gender: 'all' },
  { label: 'Headache / Migraine / Dizziness', dept: 'Neurology', gender: 'all' },
  { label: 'Minor Cut / Burn / Bite / Injury', dept: 'Emergency & Trauma', gender: 'all' }
];

export function getHealthChipsForGender(gender) {
  if (gender === 'Male') {
    return INDIAN_HEALTH_CHIPS.filter((c) => c.gender !== 'female');
  }
  if (gender === 'Female') {
    return [
      ...INDIAN_HEALTH_CHIPS.filter((c) => c.gender === 'female'),
      ...INDIAN_HEALTH_CHIPS.filter((c) => c.gender === 'all')
    ];
  }
  return INDIAN_HEALTH_CHIPS;
}

export function detectDepartment(selectedChips = [], writtenText = '') {
  const combined = `${selectedChips.join(' ')} ${writtenText}`.toLowerCase();
  if (/(pregnan|period|pcos|gynec|maternal|delivery|anemia)/.test(combined)) {
    return 'Gynecology & Obstetrics';
  }
  if (/(bp|blood pressure|heart|chest|cardio|palpitation)/.test(combined)) {
    return 'Cardiology';
  }
  if (/(cut|burn|wound|bleed|bite|accident|injury|fracture|trauma|sprain)/.test(combined)) {
    return 'Emergency & Trauma';
  }
  if (/(knee|joint|bone|back pain|ortho|arthritis)/.test(combined)) {
    return 'Orthopedics';
  }
  if (/(child|baby|infant|pediatric|kid)/.test(combined)) {
    return 'Pediatrics';
  }
  if (/(skin|rash|itch|allergy|eczema|fungal)/.test(combined)) {
    return 'Dermatology';
  }
  if (/(headache|migraine|seizure|dizzy|numbness|neuro)/.test(combined)) {
    return 'Neurology';
  }
  if (/(eye|vision|cataract)/.test(combined)) return 'Ophthalmology';
  if (/(ear|nose|throat|sinus|tonsil)/.test(combined)) return 'ENT';
  return 'General Medicine';
}

export function generateHealthId() {
  return `PLX-${Math.floor(1000 + Math.random() * 9000)}`;
}

// Safely upgrade any previously saved user so old accounts never crash
export function normalizeUser(u) {
  if (!u) return null;
  const profile = u.profile || {};
  return {
    ...u,
    gender: u.gender || profile.gender || 'Prefer not to say',
    healthId: u.healthId || profile.healthId || (u.role === 'citizen' ? generateHealthId() : ''),
    profile: {
      ...profile,
      specialty:
        profile.specialty ||
        (u.role === 'doctor' || u.role === 'student' ? 'General Medicine' : undefined),
      healthProblems: Array.isArray(profile.healthProblems) ? profile.healthProblems : [],
      writtenProblem: profile.writtenProblem || '',
      majorEvents: Array.isArray(profile.majorEvents) ? profile.majorEvents : [],
      assignedDepartment:
        profile.assignedDepartment ||
        detectDepartment(
          [...(profile.healthProblems || []), ...(profile.majorEvents || []).map((m) => m.title)],
          profile.writtenProblem || ''
        ),
      doctorRemarks: Array.isArray(profile.doctorRemarks) ? profile.doctorRemarks : []
    }
  };
}

export function getSavedUsers() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEYS.USERS) || '[]');
    const normalized = raw.map(normalizeUser);
    if (!normalized.some((u) => u.healthId === 'PLX-1001')) {
      normalized.push(
        normalizeUser({
          name: 'Ramesh (Demo Citizen)',
          email: 'demo.citizen@pulsex.local',
          password: 'demo',
          role: 'citizen',
          gender: 'Male',
          healthId: 'PLX-1001',
          onboarded: true,
          profile: {
            age: 44,
            height: 168,
            weight: 85,
            bmi: 30.1,
            bmiLabel: 'Obese Range',
            bmiTone: 'danger',
            conditions: ['High BP', 'Diabetes / Sugar'],
            healthProblems: ['High BP / Chest Discomfort', 'Diabetes / High Sugar'],
            writtenProblem: 'Evening headache and mild dizziness when skipping afternoon walk.',
            majorEvents: [
              {
                id: 'maj-1',
                date: '2024-08',
                title: 'Diagnosed Type-2 Diabetes & Hypertension',
                notes: 'Started regular PHC monitoring & low-salt diet'
              }
            ],
            assignedDepartment: 'Cardiology',
            activityLevel: 'Light Walking',
            language: 'en',
            sosName: 'Lakshmi (Family)',
            sosPhone: '9876543210',
            doctorRemarks: [
              {
                by: 'Dr. Rao (Cardiology)',
                note: 'Monitor evening BP for 5 days and reduce salty pickles.',
                time: 'Today'
              }
            ]
          }
        })
      );
      localStorage.setItem(STORE_KEYS.USERS, JSON.stringify(normalized));
    }
    return normalized;
  } catch {
    return [];
  }
}

export function upsertUser(user) {
  const clean = normalizeUser(user);
  const users = getSavedUsers();
  const idx = users.findIndex((u) => u.email === clean.email);
  if (idx >= 0) users[idx] = clean;
  else users.push(clean);
  localStorage.setItem(STORE_KEYS.USERS, JSON.stringify(users));
  return clean;
}

export function findCitizenByHealthId(healthId) {
  const target = String(healthId || '').trim().toUpperCase();
  if (!target) return null;
  return getSavedUsers().find(
    (u) => u.role === 'citizen' && String(u.healthId || '').toUpperCase() === target
  );
}

// Add a major medical event / surgery / hospitalization and auto-recalculate department
export function addMajorMedicalEvent(user, { date, title, notes = '' }) {
  if (!user || !title?.trim()) return user;
  const existingEvents = Array.isArray(user.profile?.majorEvents) ? user.profile.majorEvents : [];
  const nextEvents = [
    {
      id: `maj-${Date.now()}`,
      date: (date || new Date().toISOString().slice(0, 10)).trim(),
      title: title.trim(),
      notes: notes.trim()
    },
    ...existingEvents
  ];
  const assignedDepartment = detectDepartment(
    [...(user.profile?.healthProblems || []), ...nextEvents.map((e) => e.title)],
    `${user.profile?.writtenProblem || ''} ${notes}`
  );
  return upsertUser({
    ...user,
    profile: {
      ...user.profile,
      majorEvents: nextEvents,
      assignedDepartment
    }
  });
}

// Build live scannable barcode code + complete decoded medical history from basic intake & major updates
export function buildPatientMedicalBarcode(source = {}) {
  const storedRecord = source.healthId ? findCitizenByHealthId(source.healthId) : null;
  const profile = {
    ...(storedRecord?.profile || {}),
    ...(source.profile || {})
  };

  const healthId = String(source.healthId || storedRecord?.healthId || 'PLX-1001').toUpperCase();
  const name = source.name || storedRecord?.name || 'Citizen';
  const gender = source.gender || storedRecord?.gender || profile.gender || '--';
  const age = source.age || profile.age || '--';
  const bmi = source.bmi || profile.bmi || '--';
  const bmiLabel = source.bmiLabel || profile.bmiLabel || '';

  const problems = Array.from(
    new Set([
      ...(Array.isArray(source.conditions) ? source.conditions : []),
      ...(Array.isArray(source.healthProblems) ? source.healthProblems : []),
      ...(Array.isArray(profile.healthProblems) ? profile.healthProblems : [])
    ])
  ).filter((item) => item && item !== 'None');

  const majorEvents = Array.isArray(source.majorEvents)
    ? source.majorEvents
    : Array.isArray(profile.majorEvents)
    ? profile.majorEvents
    : [];

  const doctorRemarks = Array.isArray(source.doctorRemarks)
    ? source.doctorRemarks
    : Array.isArray(profile.doctorRemarks)
    ? profile.doctorRemarks
    : [];

  const injuries = getInjuryCases().filter(
    (inj) => String(inj.citizenHealthId || '').toUpperCase() === healthId
  );

  const writtenNote = (source.writtenProblem || profile.writtenProblem || '').trim();
  const sosInfo = profile.sosPhone ? `${profile.sosName || 'SOS'}: ${profile.sosPhone}` : '';

  const fullHistoryPayload = [
    `ID:${healthId}`,
    `NAME:${name}`,
    `BASIC:${gender}/${age}Y/BMI:${bmi}`,
    `PROBLEMS:${problems.join(';') || 'None'}`,
    `NOTE:${writtenNote || 'None'}`,
    `MAJOR:${majorEvents.map((m) => `${m.date}:${m.title}`).join(';') || 'None'}`,
    `INJURIES:${injuries.map((i) => `${i.id}:${i.injuryType}`).join(';') || 'None'}`,
    `REMARKS:${doctorRemarks.map((r) => r.note).join(';') || 'None'}`,
    `SOS:${sosInfo || '108'}`
  ].join(' | ');

  // Deterministic short hash so any change in basic info, major events, remarks, or injuries updates the barcode immediately
  let hash = 2166136261;
  for (let i = 0; i < fullHistoryPayload.length; i++) {
    hash ^= fullHistoryPayload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const shortSig = (hash >>> 0).toString(16).toUpperCase().padStart(4, '0').slice(0, 4);
  const revCount = problems.length + majorEvents.length + doctorRemarks.length + injuries.length;

  // Compact Code 128 value (keeps bars crisp & readable on phone cameras while changing on every update)
  const barcodeValue = `${healthId}-R${revCount}-${shortSig}`;

  return {
    barcodeValue,
    fullHistoryPayload,
    summary: {
      healthId,
      name,
      basicLine: `${gender} · Age ${age} · BMI ${bmi}${bmiLabel ? ` (${bmiLabel})` : ''}`,
      problemsLine: problems.length ? problems.join(', ') : 'No chronic problems tagged',
      writtenNote,
      majorEvents,
      doctorRemarks,
      injuriesCount: injuries.length,
      sosInfo
    }
  };
}

/* ========================================================= */
/* LOCAL MEDICAL / ACCIDENT NEWS + SECURE BACKEND API        */
/* ========================================================= */
const WEBSITE_NEWS_KEYWORDS = [
  'health', 'medical', 'hospital', 'doctor', 'clinic', 'phc', 'ambulance', '108',
  'accident', 'injury', 'crash', 'trauma', 'emergency', 'blood', 'dengue', 'malaria',
  'fever', 'virus', 'vaccine', 'immunization', 'maternal', 'pregnancy', 'gynec',
  'heart', 'diabetes', 'sugar', 'bp', 'hypertension', 'asthma', 'first aid',
  'disease', 'outbreak', 'camp', 'asha', 'medicine', 'pharma', 'patient', 'who', 'icmr'
];

export function isWebsiteRelatedNews(title = '', desc = '') {
  const hay = `${title} ${desc}`.toLowerCase();
  return WEBSITE_NEWS_KEYWORDS.some((kw) => hay.includes(kw));
}

const DEFAULT_LOCAL_NEWS = [
  {
    id: 'loc-1',
    type: 'Accident / Urgent Help',
    title: 'Two-Wheeler Skid Near Highway Junction — Minor Leg Abrasion',
    area: 'NH-26 Bypass / Main Bus Stand (1.8 km away)',
    need: 'Clean water, sterile gauze, and local transport to PHC',
    postedBy: 'Community Responder',
    time: '12 mins ago',
    helpersCount: 2,
    helpedByMe: false,
    safetyTip: 'Check road traffic safety first. Do not move if neck/spine pain is suspected. Call 108.'
  },
  {
    id: 'loc-2',
    type: 'Local Medical Alert',
    title: 'Free Maternal & Anemia Screening Camp at Primary Health Centre',
    area: 'District PHC Block A',
    need: 'Pregnant women & adolescent girls invited for free Hb & BP check',
    postedBy: 'Dr. Rao (PHC)',
    time: '1 hr ago',
    helpersCount: 5,
    helpedByMe: false,
    safetyTip: 'Carry your pulseX Citizen Health ID (PLX-XXXX) for instant record sync.'
  }
];

export function getLocalNews() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEYS.NEWS) || 'null');
    if (Array.isArray(saved) && saved.length) return saved;
    localStorage.setItem(STORE_KEYS.NEWS, JSON.stringify(DEFAULT_LOCAL_NEWS));
    return DEFAULT_LOCAL_NEWS;
  } catch {
    return DEFAULT_LOCAL_NEWS;
  }
}

export function addLocalNewsItem(item) {
  const list = getLocalNews();
  const next = [{ ...item, id: `loc-${Date.now()}`, helpersCount: 0, helpedByMe: false }, ...list];
  localStorage.setItem(STORE_KEYS.NEWS, JSON.stringify(next));
  return next;
}

export function respondToLocalNews(newsId) {
  const next = getLocalNews().map((n) =>
    n.id === newsId && !n.helpedByMe
      ? { ...n, helpersCount: (n.helpersCount || 0) + 1, helpedByMe: true }
      : n
  );
  localStorage.setItem(STORE_KEYS.NEWS, JSON.stringify(next));
  return next;
}

async function fetchWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchLiveMedicalNews(forceRefresh = false) {
  if (!forceRefresh) {
    try {
      const cached = JSON.parse(localStorage.getItem(STORE_KEYS.NEWS_CACHE) || 'null');
      if (
        cached &&
        Date.now() - cached.savedAt < NEWS_CACHE_MINUTES * 60 * 1000 &&
        Array.isArray(cached.items) &&
        cached.items.length > 0
      ) {
        return cached;
      }
    } catch {
      // ignore corrupted cache
    }
  }

  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  try {
    const backendEndpoint = `${BACKEND_URL}/api/news${forceRefresh ? '?refresh=1' : ''}`;
    const res = await fetchWithTimeout(backendEndpoint, 5000);
    if (res.ok) {
      const data = await res.json();
      if (data.live && Array.isArray(data.items) && data.items.length > 0) {
        const payload = {
          live: true,
          sourceLabel: data.sourceLabel || 'pulseX Backend API',
          updatedAt: data.updatedAt || nowTime,
          savedAt: Date.now(),
          items: data.items
        };
        try {
          localStorage.setItem(STORE_KEYS.NEWS_CACHE, JSON.stringify(payload));
        } catch {
          // ignore
        }
        return payload;
      }
    }
  } catch {
    // fallback to RSS
  }

  const collected = [];
  const feeds = [
    'https://health.economictimes.indiatimes.com/rss/topstories',
    'https://news.google.com/rss/search?q=India+medical+health+hospital+OR+road+accident+ambulance&hl=en-IN&gl=IN&ceid=IN:en'
  ];

  for (const rssUrl of feeds) {
    try {
      const url = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
      const res = await fetchWithTimeout(url, 6000);
      if (!res.ok) continue;
      const data = await res.json();
      if (data.status === 'ok' && Array.isArray(data.items)) {
        data.items.forEach((it) => {
          const cleanDesc = String(it.description || '').replace(/<[^>]+>/g, '').trim();
          if (isWebsiteRelatedNews(it.title, cleanDesc)) {
            collected.push({
              id: it.guid || it.link || `${it.title}-${it.pubDate}`,
              title: it.title,
              description: cleanDesc.slice(0, 150),
              link: it.link,
              source: data.feed?.title || 'Indian Health Feed',
              pubDate: it.pubDate || '',
              category: /(accident|crash|ambulance|trauma|emergency|injury)/i.test(
                `${it.title} ${cleanDesc}`
              )
                ? 'Emergency / Accident'
                : 'Medical & Public Health'
            });
          }
        });
      }
    } catch {
      // continue
    }
  }

  const seen = new Set();
  const uniqueSorted = collected
    .filter((item) => {
      if (seen.has(item.title)) return false;
      seen.add(item.title);
      return true;
    })
    .sort((a, b) => new Date(b.pubDate || 0) - new Date(a.pubDate || 0))
    .slice(0, 10);

  if (uniqueSorted.length > 0) {
    const payload = {
      live: true,
      sourceLabel: 'Live RSS Filtered',
      updatedAt: nowTime,
      savedAt: Date.now(),
      items: uniqueSorted
    };
    try {
      localStorage.setItem(STORE_KEYS.NEWS_CACHE, JSON.stringify(payload));
    } catch {
      // ignore
    }
    return payload;
  }

  return {
    live: false,
    sourceLabel: 'Offline Backup',
    updatedAt: nowTime,
    savedAt: Date.now(),
    items: [
      {
        id: 'fb-1',
        title: 'Seasonal Viral Fever & Dengue Prevention Advisory Across Indian Districts',
        description:
          'Health officers urge citizens to avoid stagnant water and seek early PHC testing for persistent high fever.',
        link: '',
        source: 'pulseX Offline Health Bulletin',
        pubDate: 'Offline Backup',
        category: 'Medical & Public Health'
      },
      {
        id: 'fb-2',
        title: 'Golden-Hour Highway Accident Response: 108 Ambulance & Bystander First-Aid Tips',
        description:
          'Early bleeding control and keeping airway clear before 108 arrives significantly improves survival.',
        link: '',
        source: 'pulseX Offline Safety Feed',
        pubDate: 'Offline Backup',
        category: 'Emergency / Accident'
      }
    ]
  };
}

/* ========================================================= */
/* PERSONAL NOTIFICATIONS                                    */
/* ========================================================= */
const DEFAULT_NOTIFS = [
  {
    id: 'nt-1',
    targetRole: 'all',
    targetEmail: null,
    title: 'Welcome to pulseX',
    message: 'Your multilingual health & learning workspace is active. Check News for nearby medical alerts.',
    time: 'Just now',
    read: false
  },
  {
    id: 'nt-2',
    targetRole: 'doctor',
    targetEmail: null,
    title: 'Student Case Waiting Review',
    message: 'CASE-104 (Cardiology / High BP) is ready in your approval queue.',
    time: '15 mins ago',
    read: false
  },
  {
    id: 'nt-3',
    targetRole: 'student',
    targetEmail: null,
    title: 'Real Citizen Injury Case Available',
    message: 'A real anonymized minor injury case is open in Emergency & Trauma for educational analysis.',
    time: '20 mins ago',
    read: false
  }
];

export function getNotificationsForUser(user) {
  try {
    let all = JSON.parse(localStorage.getItem(STORE_KEYS.NOTIFS) || 'null');
    if (!Array.isArray(all)) {
      all = DEFAULT_NOTIFS;
      localStorage.setItem(STORE_KEYS.NOTIFS, JSON.stringify(all));
    }
    if (!user) return [];
    return all.filter(
      (n) =>
        n.targetEmail === user.email ||
        (!n.targetEmail && (n.targetRole === 'all' || n.targetRole === user.role))
    );
  } catch {
    return [];
  }
}

export function pushNotification({ targetRole = 'all', targetEmail = null, title, message }) {
  try {
    const all = JSON.parse(localStorage.getItem(STORE_KEYS.NOTIFS) || '[]');
    const next = [
      {
        id: `nt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        targetRole,
        targetEmail,
        title,
        message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false
      },
      ...all
    ].slice(0, 40);
    localStorage.setItem(STORE_KEYS.NOTIFS, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function markUserNotificationsRead(user) {
  try {
    const all = JSON.parse(localStorage.getItem(STORE_KEYS.NOTIFS) || '[]');
    const updated = all.map((n) =>
      n.targetEmail === user.email || (!n.targetEmail && (n.targetRole === 'all' || n.targetRole === user.role))
        ? { ...n, read: true }
        : n
    );
    localStorage.setItem(STORE_KEYS.NOTIFS, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

/* ========================================================= */
/* REAL MINOR INJURY UPLOADS (CITIZEN -> AI -> STU -> DOC)   */
/* ========================================================= */
const DEFAULT_INJURY_CASES = [
  {
    id: 'INJ-201',
    citizenHealthId: 'PLX-1001',
    citizenAge: 44,
    citizenGender: 'Male',
    injuryType: 'Minor Scrape / Abrasion',
    department: 'Emergency & Trauma',
    description: 'Scraped forearm on gravel path while cycling; slight oozing, cleaned with tap water.',
    imageDataUrl: '',
    aiFirstAid:
      'AI First-Aid Check: Rinse gently with clean running water for 2–3 mins, pat dry with clean cloth, and cover lightly. Watch for red flags: spreading redness, pus, warmth, fever, or missed tetanus shot.',
    createdAt: 'Today',
    studentAnalyses: [
      {
        id: 'sa-1',
        studentName: 'Ananya R. (MBBS Final Year)',
        studentDept: 'Emergency & Trauma',
        observation:
          'Superficial abrasion without deep laceration. Would verify tetanus booster history and inspect for embedded gravel.',
        status: 'Approved by Doctor'
      }
    ],
    doctorReview: 'Verified clean superficial abrasion. Keep dry; follow up if redness spreads.'
  }
];

export function generateInjuryAiTriage(injuryType, description = '') {
  const combined = `${injuryType} ${description}`.toLowerCase();
  if (combined.includes('burn')) {
    return 'AI First-Aid Check: Cool the burn under gentle running tap water (not ice) for 10–15 minutes. Do NOT apply toothpaste, butter, or oil. Seek a doctor immediately if blistered widely, on face/hands, or white/charred.';
  }
  if (combined.includes('bite') || combined.includes('dog') || combined.includes('snake')) {
    return 'AI First-Aid Check (Urgent): Wash bite thoroughly with soap and running water for 15 mins (for animal bite). For any snake/scorpion bite, keep limb still and call 108 immediately — do NOT cut or suck wound.';
  }
  if (combined.includes('sprain') || combined.includes('swell') || combined.includes('twist')) {
    return 'AI First-Aid Check: Rest the joint, apply a cold cloth/ice wrapped in towel for 15 mins, and elevate gently. Visit a doctor for X-ray if unable to bear weight or severe deformity.';
  }
  if (combined.includes('rash') || combined.includes('allergy') || combined.includes('skin')) {
    return 'AI First-Aid Check: Keep skin cool and avoid scratching or unverified steroid creams. Call 108 immediately if rash comes with lip/face swelling or breathing trouble.';
  }
  return 'AI First-Aid Check: Rinse gently under clean running water, apply gentle pressure with a clean cloth if bleeding, and keep covered. Visit a PHC doctor if deep, dirty, bleeding does not stop, or tetanus booster is overdue.';
}

export function getInjuryCases() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEYS.INJURIES) || 'null');
    if (Array.isArray(saved) && saved.length) return saved;
    localStorage.setItem(STORE_KEYS.INJURIES, JSON.stringify(DEFAULT_INJURY_CASES));
    return DEFAULT_INJURY_CASES;
  } catch {
    return DEFAULT_INJURY_CASES;
  }
}

export function addInjuryCase(newCase) {
  const list = getInjuryCases();
  const next = [newCase, ...list].slice(0, 20);
  try {
    localStorage.setItem(STORE_KEYS.INJURIES, JSON.stringify(next));
  } catch {
    const lite = [{ ...newCase, imageDataUrl: '' }, ...list].slice(0, 20);
    localStorage.setItem(STORE_KEYS.INJURIES, JSON.stringify(lite));
    return lite;
  }
  return next;
}

export function addStudentInjuryAnalysis(injuryId, analysis) {
  const next = getInjuryCases().map((item) =>
    item.id === injuryId
      ? {
          ...item,
          studentAnalyses: [
            { ...analysis, id: `sa-${Date.now()}`, status: 'Pending Doctor Review' },
            ...(item.studentAnalyses || [])
          ]
        }
      : item
  );
  localStorage.setItem(STORE_KEYS.INJURIES, JSON.stringify(next));
  return next;
}

export function approveInjuryReview(injuryId, doctorRemark, analysisId) {
  const next = getInjuryCases().map((item) => {
    if (item.id !== injuryId) return item;
    return {
      ...item,
      doctorReview: doctorRemark || item.doctorReview || 'Reviewed & approved by supervising doctor.',
      studentAnalyses: (item.studentAnalyses || []).map((sa) =>
        !analysisId || sa.id === analysisId ? { ...sa, status: 'Approved by Doctor' } : sa
      )
    };
  });
  localStorage.setItem(STORE_KEYS.INJURIES, JSON.stringify(next));
  return next;
}

export function compressImageFile(file) {
  return new Promise((resolve) => {
    if (!file) return resolve('');
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 460;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.65));
      };
      img.onerror = () => resolve('');
      img.src = e.target.result;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}