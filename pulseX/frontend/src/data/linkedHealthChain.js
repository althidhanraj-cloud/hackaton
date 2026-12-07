import { findCitizenByHealthId, getInjuryCases } from './aarogyaStore';

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:5000';

// SEPARATED STORAGE BUCKETS — Never mixed into one object
export const BUCKETS = {
  VITALS: 'pulsex_bucket_vitals_v1',
  CONDITIONS: 'pulsex_bucket_conditions_v1',
  REPORTS: 'pulsex_bucket_reports_v1',
  REMINDERS: 'pulsex_bucket_reminders_v1',
  FAMILY: 'pulsex_bucket_family_v1',
  ICU: 'pulsex_bucket_icu_v1',
  ADDICTION_PRIVATE: 'pulsex_bucket_addiction_private_v1',
  CONSULTS: 'pulsex_bucket_consults_v1',
  SUPPORT: 'pulsex_bucket_support_v1',
  FEEDBACK: 'pulsex_bucket_feedback_v1',
  SYNC_QUEUE: 'pulsex_sync_queue_v1',
  DEMO_OFFLINE: 'pulsex_demo_offline_v1'
};

function safeReadMap(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function safeWriteMap(key, mapObj) {
  try {
    localStorage.setItem(key, JSON.stringify(mapObj));
    return true;
  } catch {
    return false;
  }
}

/* ========================================================= */
/* OFFLINE / ONLINE STATUS & AUTOMATIC SYNC QUEUE            */
/* ========================================================= */
export function isDemoOfflineEnabled() {
  return localStorage.getItem(BUCKETS.DEMO_OFFLINE) === '1';
}

export function setDemoOfflineEnabled(enabled) {
  localStorage.setItem(BUCKETS.DEMO_OFFLINE, enabled ? '1' : '0');
  window.dispatchEvent(new Event('pulsex-network-change'));
}

export function isAppOnline() {
  if (isDemoOfflineEnabled()) return false;
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

export function getSyncQueue() {
  try {
    const q = JSON.parse(localStorage.getItem(BUCKETS.SYNC_QUEUE) || '[]');
    return Array.isArray(q) ? q : [];
  } catch {
    return [];
  }
}

function enqueueForSync(bucket, healthId, payload) {
  const queue = getSyncQueue();
  const recordId =
    payload.id || `${bucket}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const next = [
    ...queue,
    {
      recordId,
      bucket,
      healthId: healthId || 'PLX-1001',
      payload,
      queuedAt: new Date().toISOString()
    }
  ].slice(-100);
  try {
    localStorage.setItem(BUCKETS.SYNC_QUEUE, JSON.stringify(next));
    window.dispatchEvent(new Event('pulsex-sync-change'));
  } catch {
    // ignore storage limits
  }
}

export async function syncOfflineQueueNow() {
  const queue = getSyncQueue();
  if (!queue.length) return { ok: true, synced: 0, remaining: 0 };
  if (!isAppOnline()) return { ok: false, synced: 0, remaining: queue.length };

  try {
    const res = await fetch(`${BACKEND_URL}/api/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: queue })
    });
    if (!res.ok) return { ok: false, synced: 0, remaining: queue.length };
    const data = await res.json();
    const syncedSet = new Set(data.syncedIds || []);
    const remaining = queue.filter((item) => !syncedSet.has(item.recordId));
    localStorage.setItem(BUCKETS.SYNC_QUEUE, JSON.stringify(remaining));
    window.dispatchEvent(new Event('pulsex-sync-change'));
    return { ok: true, synced: syncedSet.size, remaining: remaining.length };
  } catch {
    return { ok: false, synced: 0, remaining: queue.length };
  }
}

/* ========================================================= */
/* BUCKET READ / WRITE (STRICTLY ISOLATED BY HEALTH ID)      */
/* ========================================================= */
export function getBucketRecords(bucketKey, healthId) {
  if (!healthId) return [];
  const all = safeReadMap(bucketKey);
  const list = all[String(healthId).toUpperCase()] || all[healthId];
  return Array.isArray(list) ? list : [];
}

export function addBucketRecord(bucketKey, healthId, record) {
  const keyId = String(healthId || 'PLX-1001').toUpperCase();
  const all = safeReadMap(bucketKey);
  const entry = {
    ...record,
    id: record.id || `rec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    createdAt:
      record.createdAt ||
      new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
  };
  all[keyId] = [entry, ...(Array.isArray(all[keyId]) ? all[keyId] : [])].slice(0, 50);
  safeWriteMap(bucketKey, all);
  enqueueForSync(bucketKey, keyId, entry);
  return all[keyId];
}

export function updateBucketRecords(bucketKey, healthId, updaterFn) {
  const keyId = String(healthId || 'PLX-1001').toUpperCase();
  const all = safeReadMap(bucketKey);
  const current = Array.isArray(all[keyId]) ? all[keyId] : [];
  const next = updaterFn(current);
  all[keyId] = Array.isArray(next) ? next : current;
  safeWriteMap(bucketKey, all);
  return all[keyId];
}

/* ========================================================= */
/* MY FAMILY (SEPARATE HEALTH ID PER FAMILY MEMBER)          */
/* ========================================================= */
export function getFamilyProfiles(primaryUser) {
  if (!primaryUser) return [];
  const selfProfile = {
    healthId: String(primaryUser.healthId || 'PLX-1001').toUpperCase(),
    name: primaryUser.name,
    relation: 'Self',
    age: primaryUser.profile?.age || 35,
    gender: primaryUser.gender || 'Unspecified',
    bloodGroup: primaryUser.profile?.bloodGroup || 'O+',
    conditions: primaryUser.profile?.conditions || primaryUser.profile?.healthProblems || [],
    allergies: primaryUser.profile?.allergies || [],
    isSelf: true
  };
  const extras = getBucketRecords(BUCKETS.FAMILY, primaryUser.email);
  return [selfProfile, ...extras];
}

export function addFamilyMember(ownerEmail, memberData) {
  const newMember = {
    healthId: `PLX-${Math.floor(2000 + Math.random() * 7999)}`,
    name: memberData.name.trim(),
    relation: memberData.relation || 'Family',
    age: Number(memberData.age) || 30,
    gender: memberData.gender || 'Female',
    bloodGroup: memberData.bloodGroup || 'Unknown',
    conditions: memberData.conditions || [],
    allergies: memberData.allergies || [],
    isSelf: false
  };
  addBucketRecord(BUCKETS.FAMILY, ownerEmail, newMember);
  return newMember;
}

/* ========================================================= */
/* SINGLE READ-ONLY LINKED PATIENT SAFETY SNAPSHOT           */
/* ========================================================= */
export function getLinkedPatientSnapshot(
  healthId,
  fallbackUser = null,
  activeFamilyObj = null
) {
  const targetId = String(healthId || fallbackUser?.healthId || 'PLX-1001').toUpperCase();
  const citizenRecord =
    findCitizenByHealthId(targetId) ||
    (String(fallbackUser?.healthId || '').toUpperCase() === targetId
      ? fallbackUser
      : null);
  const vitals = getBucketRecords(BUCKETS.VITALS, targetId);
  const reports = getBucketRecords(BUCKETS.REPORTS, targetId);
  const reminders = getBucketRecords(BUCKETS.REMINDERS, targetId);
  const customConds = getBucketRecords(BUCKETS.CONDITIONS, targetId);
  const injuries = getInjuryCases().filter(
    (i) => String(i.citizenHealthId || '').toUpperCase() === targetId
  );

  const baseConditions =
    activeFamilyObj && !activeFamilyObj.isSelf
      ? activeFamilyObj.conditions || []
      : citizenRecord?.profile?.conditions || citizenRecord?.profile?.healthProblems || [];

  const mergedConditions = Array.from(
    new Set([...baseConditions, ...customConds.map((c) => c.name).filter(Boolean)])
  ).filter((c) => c && c !== 'None');

  const allergies =
    activeFamilyObj && !activeFamilyObj.isSelf
      ? activeFamilyObj.allergies || []
      : citizenRecord?.profile?.allergies || [];

  const latestVitals = vitals[0] || null;
  const condString = `${mergedConditions.join(' ')} ${(
    citizenRecord?.profile?.healthProblems || []
  ).join(' ')}`.toLowerCase();

  const hasDiabetes =
    /(diabet|sugar|hba1c|glucose)/.test(condString) ||
    Number(latestVitals?.sugar || 0) >= 180;
  const hasHighBp =
    /(bp|hypertension|blood pressure)/.test(condString) ||
    Number(latestVitals?.systolic || 0) >= 140;
  const hasHeartOrKidney = /(heart|cardio|kidney|renal|ulcer)/.test(condString);

  const displayName =
    activeFamilyObj?.name || citizenRecord?.name || fallbackUser?.name || 'Citizen';
  const condLabel = mergedConditions.length
    ? mergedConditions.join(' + ')
    : 'No Chronic Flags';
  const sugarLabel = latestVitals?.sugar
    ? ` · Last Sugar: ${latestVitals.sugar} mg/dL`
    : '';
  const bpLabel = latestVitals?.systolic
    ? ` · Last BP: ${latestVitals.systolic}/${latestVitals.diastolic}`
    : '';

  return Object.freeze({
    healthId: targetId,
    name: displayName,
    age: activeFamilyObj?.age || citizenRecord?.profile?.age || '--',
    gender: activeFamilyObj?.gender || citizenRecord?.gender || 'Unspecified',
    bloodGroup: activeFamilyObj?.bloodGroup || citizenRecord?.profile?.bloodGroup || 'Not Set',
    bmi:
      activeFamilyObj?.isSelf === false
        ? '--'
        : citizenRecord?.profile?.bmi || '--',
    conditions: mergedConditions,
    allergies,
    healthProblems:
      activeFamilyObj?.isSelf === false
        ? []
        : citizenRecord?.profile?.healthProblems || mergedConditions,
    majorEvents:
      activeFamilyObj?.isSelf === false
        ? []
        : citizenRecord?.profile?.majorEvents || [],
    latestVitals,
    activeMedications: reminders
      .filter((r) => r.type === 'Medicine')
      .map((r) => `${r.title} (${r.time})`),
    reportsCount: reports.length,
    injuriesCount: injuries.length,
    hasDiabetes,
    hasHighBp,
    hasHeartOrKidney,
    contextBadge: `pulseX Linked ${targetId} (${displayName}) · ${condLabel}${sugarLabel}${bpLabel}`
  });
}

/* ========================================================= */
/* 3-LAYER HYBRID AI (GEMINI BACKEND -> OFFLINE SAFETY)      */
/* ========================================================= */
function buildOfflineSafetyReply(question, snapshot, languageObj, diagnosticNote = '') {
  const q = String(question || '').toLowerCase();
  const isWound = /(cut|wound|burn|scrape|blister|bleed|foot|injury|sore|bite)/.test(q);
  const isEmergency =
    /(chest pain|stroke|unconscious|faint|breathless|snake|choking|heavy bleed)/.test(q);

  const diagLine = diagnosticNote ? `\n• Status: ${diagnosticNote}` : '';

  if (isEmergency) {
    return (
      `🚨 URGENT EMERGENCY WARNING:\n` +
      `Call 108 Ambulance immediately. Keep the person calm, seated or lying safely, and share pulseX Health ID ${snapshot.healthId} (${snapshot.conditions.join(', ') || 'No listed conditions'}) with paramedics.` +
      diagLine
    );
  }

  if (isWound && snapshot.hasDiabetes) {
    return (
      `⚠️ DIABETIC WOUND PROTOCOL ACTIVATED (${snapshot.healthId}):\n` +
      `• Diabetes can slow wound healing and reduce nerve sensation—even minor cuts need close care.\n` +
      `• Rinse gently with clean running water, pat dry with a clean cloth, and cover with a sterile dry dressing.\n` +
      `• Do NOT soak or apply toothpaste, turmeric/herbal pastes, or harsh chemicals.\n` +
      `• Check blood sugar and visit your PHC doctor promptly—or immediately for redness, warmth, swelling, pus, or fever.` +
      diagLine
    );
  }

  if (isWound) {
    return (
      `🩹 Offline First-Aid Guidance (${snapshot.healthId}):\n` +
      `• Minor Cut: Wash gently with clean running water for 2–3 mins, press with a clean cloth to stop bleeding, and keep covered.\n` +
      `• Minor Burn: Cool under running tap water (not ice) for 10–15 mins; never use toothpaste, butter, or oil.\n` +
      `• Visit a PHC doctor if deep, dirty, animal bite, or tetanus booster is overdue.` +
      diagLine
    );
  }

  if (/(sugar|diabet|bp|blood pressure|diet|food|bmi|report|hba1c|hemoglobin)/.test(q)) {
    return (
      `🌾 Offline Health & Nutrition Guide (${snapshot.healthId}):\n` +
      `• Favor Ragi, thick Dal, leafy greens, curd, and roasted groundnuts; limit excess salt, pickles, sugary tea refills, and packaged biscuits.\n` +
      `• Compare any lab report numbers with the reference range on your slip and review with a PHC doctor before changing medicines.\n` +
      `• Log today's vitals in Health Table so they sync automatically when online.` +
      diagLine
    );
  }

  return (
    `📡 Offline Safety Mode (${languageObj?.name || 'English'}):\n` +
    `• Checked linked profile ${snapshot.healthId}: ${snapshot.conditions.join(', ') || 'No chronic conditions listed'}.\n` +
    `• Core vitals, checklists, first-aid steps, and local health logs continue working offline.\n` +
    `• Tap 108 SOS immediately if symptoms feel urgent.` +
    diagLine
  );
}

export async function askHybridHealthAi({
  question,
  role = 'citizen',
  languageObj,
  healthId,
  fallbackUser,
  activeFamilyObj = null,
  imageDataUrl = ''
}) {
  const snapshot = getLinkedPatientSnapshot(healthId, fallbackUser, activeFamilyObj);
  const online = isAppOnline();
  let diagnosticNote = '';

  if (online) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 25000);
      const res = await fetch(`${BACKEND_URL}/api/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          question,
          role,
          languageName: languageObj?.name || 'English',
          linkedSnapshot: snapshot,
          imageDataUrl
        })
      });
      clearTimeout(timer);

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.answer) {
        return {
          answer: data.answer,
          sourceLabel: `pulseX AI · ${data.model || 'gemini-4-hydrogen'}`,
          contextBadge: snapshot.contextBadge,
          isOffline: false
        };
      }
      diagnosticNote = data.error || `HTTP ${res.status}`;
    } catch (err) {
      diagnosticNote =
        err?.name === 'AbortError'
          ? 'Timed out waiting for Gemini backend'
          : `Could not reach backend (${BACKEND_URL})`;
    }
  }

  if (!online && typeof window !== 'undefined' && window.LanguageModel?.create) {
    try {
      const session = await window.LanguageModel.create();
      const localReply = await session.prompt(
        `Patient profile: ${snapshot.contextBadge}. Give brief safe health guidance (never prescribe, mention 108 for emergencies) for: ${question}`
      );
      if (localReply) {
        return {
          answer: localReply,
          sourceLabel: 'On-Device Offline AI',
          contextBadge: snapshot.contextBadge,
          isOffline: true
        };
      }
    } catch {
      // Proceed to Layer 3
    }
  }

  return {
    answer: buildOfflineSafetyReply(question, snapshot, languageObj, diagnosticNote),
    sourceLabel: online
      ? `Offline Fallback (${diagnosticNote || 'AI unavailable'})`
      : 'Offline Safety Engine',
    contextBadge: snapshot.contextBadge,
    isOffline: !online
  };
}