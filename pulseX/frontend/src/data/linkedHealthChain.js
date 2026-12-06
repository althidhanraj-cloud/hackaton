import { findCitizenByHealthId, getInjuryCases } from './aarogyaStore';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:5000';

// SEPARATED STORAGE BUCKETS — Never mixed into one object
export const BUCKETS = {
  VITALS: 'aarogya_bucket_vitals_v1',
  CONDITIONS: 'aarogya_bucket_conditions_v1',
  REPORTS: 'aarogya_bucket_reports_v1',
  REMINDERS: 'aarogya_bucket_reminders_v1',
  FAMILY: 'aarogya_bucket_family_v1',
  ICU: 'aarogya_bucket_icu_v1',
  ADDICTION_PRIVATE: 'aarogya_bucket_addiction_private_v1',
  CONSULTS: 'aarogya_bucket_consults_v1',
  SUPPORT: 'aarogya_bucket_support_v1',
  FEEDBACK: 'aarogya_bucket_feedback_v1',
  SYNC_QUEUE: 'aarogya_sync_queue_v1',
  DEMO_OFFLINE: 'aarogya_demo_offline_v1'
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
  window.dispatchEvent(new Event('aarogya-network-change'));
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
  const recordId = payload.id || `${bucket}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const next = [
    ...queue,
    { recordId, bucket, healthId: healthId || 'GENERAL', payload, queuedAt: new Date().toISOString() }
  ].slice(-100);
  try {
    localStorage.setItem(BUCKETS.SYNC_QUEUE, JSON.stringify(next));
    window.dispatchEvent(new Event('aarogya-sync-change'));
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
    window.dispatchEvent(new Event('aarogya-sync-change'));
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
  const list = all[healthId];
  return Array.isArray(list) ? list : [];
}

export function addBucketRecord(bucketKey, healthId, record) {
  const keyId = healthId || 'GENERAL';
  const all = safeReadMap(bucketKey);
  const entry = {
    ...record,
    id: record.id || `rec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    createdAt: record.createdAt || new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
  };
  all[keyId] = [entry, ...(Array.isArray(all[keyId]) ? all[keyId] : [])].slice(0, 50);
  safeWriteMap(bucketKey, all);
  enqueueForSync(bucketKey, keyId, entry);
  return all[keyId];
}

export function updateBucketRecords(bucketKey, healthId, updaterFn) {
  const keyId = healthId || 'GENERAL';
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
    healthId: primaryUser.healthId || 'AAR-1001',
    name: primaryUser.name,
    relation: 'Self',
    age: primaryUser.profile?.age || 35,
    gender: primaryUser.gender || 'Unspecified',
    bloodGroup: primaryUser.profile?.bloodGroup || 'O+',
    conditions: primaryUser.profile?.conditions || [],
    allergies: primaryUser.profile?.allergies || [],
    isSelf: true
  };
  const extras = getBucketRecords(BUCKETS.FAMILY, primaryUser.email);
  return [selfProfile, ...extras];
}

export function addFamilyMember(ownerEmail, memberData) {
  const newMember = {
    healthId: `AAR-${Math.floor(2000 + Math.random() * 7999)}`,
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
export function getLinkedPatientSnapshot(healthId, fallbackUser = null, activeFamilyObj = null) {
  const citizenRecord = findCitizenByHealthId(healthId) || (fallbackUser?.healthId === healthId ? fallbackUser : null);
  const vitals = getBucketRecords(BUCKETS.VITALS, healthId);
  const reports = getBucketRecords(BUCKETS.REPORTS, healthId);
  const reminders = getBucketRecords(BUCKETS.REMINDERS, healthId);
  const customConds = getBucketRecords(BUCKETS.CONDITIONS, healthId);
  const injuries = getInjuryCases().filter((i) => i.citizenHealthId === healthId);

  const baseConditions = activeFamilyObj && !activeFamilyObj.isSelf
    ? activeFamilyObj.conditions || []
    : citizenRecord?.profile?.conditions || [];

  const mergedConditions = Array.from(
    new Set([
      ...baseConditions,
      ...customConds.map((c) => c.name).filter(Boolean)
    ])
  ).filter((c) => c && c !== 'None');

  const allergies = activeFamilyObj && !activeFamilyObj.isSelf
    ? activeFamilyObj.allergies || []
    : citizenRecord?.profile?.allergies || [];

  const latestVitals = vitals[0] || null;
  const condString = `${mergedConditions.join(' ')} ${(citizenRecord?.profile?.healthProblems || []).join(' ')}`.toLowerCase();

  const hasDiabetes = /(diabet|sugar|hba1c|glucose)/.test(condString) || Number(latestVitals?.sugar || 0) >= 180;
  const hasHighBp = /(bp|hypertension|blood pressure)/.test(condString) || Number(latestVitals?.systolic || 0) >= 140;
  const hasHeartOrKidney = /(heart|cardio|kidney|renal|ulcer)/.test(condString);

  const displayName = activeFamilyObj?.name || citizenRecord?.name || fallbackUser?.name || 'Citizen';
  const condLabel = mergedConditions.length ? mergedConditions.join(' + ') : 'No Chronic Flags';
  const sugarLabel = latestVitals?.sugar ? ` · Last Sugar: ${latestVitals.sugar} mg/dL` : '';
  const bpLabel = latestVitals?.systolic ? ` · Last BP: ${latestVitals.systolic}/${latestVitals.diastolic}` : '';

  return Object.freeze({
    healthId: healthId || 'AAR-1001',
    name: displayName,
    age: activeFamilyObj?.age || citizenRecord?.profile?.age || '--',
    gender: activeFamilyObj?.gender || citizenRecord?.gender || 'Unspecified',
    bloodGroup: activeFamilyObj?.bloodGroup || citizenRecord?.profile?.bloodGroup || 'Not Set',
    bmi: activeFamilyObj?.isSelf === false ? '--' : citizenRecord?.profile?.bmi || '--',
    conditions: mergedConditions,
    allergies,
    healthProblems: activeFamilyObj?.isSelf === false ? [] : citizenRecord?.profile?.healthProblems || [],
    latestVitals,
    activeMedications: reminders.filter((r) => r.type === 'Medicine').map((r) => `${r.title} (${r.time})`),
    reportsCount: reports.length,
    injuriesCount: injuries.length,
    hasDiabetes,
    hasHighBp,
    hasHeartOrKidney,
    contextBadge: `Linked Chain Verified: ${healthId || 'AAR-1001'} (${displayName}) · ${condLabel}${sugarLabel}${bpLabel}`
  });
}

/* ========================================================= */
/* 3-LAYER HYBRID AI (GEMINI BACKEND -> OFFLINE SAFETY)      */
/* ========================================================= */
function buildOfflineSafetyReply(question, snapshot, languageObj) {
  const q = question.toLowerCase();
  const isWound = /(cut|wound|burn|scrape|blister|bleed|foot|injury|sore|bite)/.test(q);
  const isEmergency = /(chest pain|stroke|unconscious|faint|breathless|snake|choking|heavy bleed)/.test(q);

  if (isEmergency) {
    return (
      `🚨 URGENT EMERGENCY WARNING:\n` +
      `Call 108 Ambulance immediately. Do not wait for internet or home remedies. ` +
      `Keep the person calm, seated or lying safely, and share Citizen Health ID ${snapshot.healthId} (${snapshot.conditions.join(', ') || 'No listed conditions'}) with paramedics.`
    );
  }

  if (isWound && snapshot.hasDiabetes) {
    return (
      `⚠️ DIABETIC WOUND PROTOCOL ACTIVATED (from your linked profile ${snapshot.healthId}):\n` +
      `• Because Diabetes/High Sugar is linked to this profile, even a small cut or foot injury heals slowly and nerve numbness can hide infection.\n` +
      `• Rinse gently with clean running water, pat completely dry with a clean cloth, and cover with a sterile non-stick bandage.\n` +
      `• Do NOT soak the wound, and avoid harsh chemicals, toothpaste, turmeric, or unverified home pastes.\n` +
      `• Check blood sugar today (wounds can spike sugar) and visit your PHC doctor within 24 hours—or immediately for redness, warmth, swelling, pus, or fever.`
    );
  }

  if (isWound) {
    return (
      `🩹 Standard Minor Injury First-Aid (Offline Safety Engine):\n` +
      `• Rinse gently under clean running water for 2–3 minutes and press with a clean cloth until bleeding stops.\n` +
      `• For minor burns, hold under cool running tap water for 10–15 minutes (never use ice, butter, or toothpaste).\n` +
      `• Visit a PHC doctor if deep, dirty, animal bite, or tetanus booster is overdue.`
    );
  }

  if (/(sugar|diabet|bp|blood pressure|diet|food|bmi)/.test(q)) {
    return (
      `🌾 Offline Vitals & Rural Care Guide (${snapshot.healthId}):\n` +
      `• Favor Ragi, thick Dal, leafy greens, curd, and roasted groundnuts; limit salty pickles, sugary tea refills, and packaged biscuits.\n` +
      `• Never skip prescribed BP or sugar tablets during fasting without asking a doctor.\n` +
      `• Log today's readings in Health Table so they auto-sync when internet returns.`
    );
  }

  return (
    `📡 Offline Mode (${languageObj?.name || 'English'}):\n` +
    `Full AI reasoning requires an internet connection to reach AAROGYA's secure Gemini server.\n` +
    `• Checked your linked profile (${snapshot.healthId}): ${snapshot.conditions.join(', ') || 'No chronic conditions listed'}.\n` +
    `• Please check your internet connection when signal returns, or visit your nearest PHC doctor / call 108 if symptoms feel urgent.`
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

  // LAYER 1: Online Secure Flask Backend -> Hidden Gemini API
  if (online) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 14000);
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
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.answer) {
          return {
            answer: data.answer,
            sourceLabel: `Gemini Cloud AI (${data.model || 'Secure Backend'})`,
            contextBadge: snapshot.contextBadge,
            isOffline: false
          };
        }
      }
    } catch {
      // Fall cleanly to Layer 2 / Layer 3
    }
  }

  // LAYER 2: Optional Chrome On-Device AI (if available offline on supported desktop Chrome)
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

  // LAYER 3: Zero-Download Offline Deterministic Safety Engine
  return {
    answer: buildOfflineSafetyReply(question, snapshot, languageObj),
    sourceLabel: online ? 'Local Safety Engine (Add GEMINI_API_KEY in backend/.env)' : 'Offline Safety Engine',
    contextBadge: snapshot.contextBadge,
    isOffline: !online
  };
}