import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Newspaper,
  Bell,
  UserCircle,
  PhoneCall,
  PlusCircle,
  RefreshCw,
  ExternalLink,
  Search,
  Copy,
  Check,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Award,
  Filter,
  ShieldCheck,
  Stethoscope,
  GraduationCap
} from 'lucide-react';
import {
  getHealthChipsForGender,
  detectDepartment,
  upsertUser,
  findCitizenByHealthId,
  getSavedUsers,
  getLocalNews,
  addLocalNewsItem,
  respondToLocalNews,
  fetchLiveMedicalNews,
  isWebsiteRelatedNews,
  getNotificationsForUser,
  pushNotification,
  markUserNotificationsRead,
  getInjuryCases,
  addInjuryCase,
  addStudentInjuryAnalysis,
  approveInjuryReview,
  generateInjuryAiTriage,
  compressImageFile
} from '../data/aarogyaStore';

export default function HubDrawers({
  activePanel, // 'news' | 'notifications' | 'profile' | null
  onClose,
  user,
  role,
  cases,
  onUserUpdated,
  onRefreshNotifCount,
  onOpenSOS
}) {
  if (!activePanel) return null;

  return (
    <div className="aarogya-drawer-backdrop" onClick={onClose}>
      <div
        className="bento-card aarogya-drawer"
        style={{ maxWidth: activePanel === 'profile' ? 620 : 540 }}
        onClick={(e) => e.stopPropagation()}
      >
        {activePanel === 'news' && (
          <NewsPanel
            user={user}
            onClose={onClose}
            onOpenSOS={onOpenSOS}
            onRefreshNotifCount={onRefreshNotifCount}
          />
        )}

        {activePanel === 'notifications' && (
          <NotificationsPanel
            user={user}
            onClose={onClose}
            onRefreshNotifCount={onRefreshNotifCount}
          />
        )}

        {activePanel === 'profile' && (
          <ProfileHubPanel
            user={user}
            role={role}
            cases={cases}
            onClose={onClose}
            onUserUpdated={onUserUpdated}
            onRefreshNotifCount={onRefreshNotifCount}
          />
        )}
      </div>
    </div>
  );
}

/* ========================================================= */
/* 1. LIVE MEDICAL & LOCAL ACCIDENT NEWS PANEL (AUTO-SYNC)   */
/* ========================================================= */
function NewsPanel({ user, onClose, onOpenSOS, onRefreshNotifCount }) {
  const [localAlerts, setLocalAlerts] = useState(() => getLocalNews());
  const [liveFeed, setLiveFeed] = useState({
    loading: true,
    live: false,
    sourceLabel: 'Syncing...',
    updatedAt: '',
    items: []
  });
  const [showPostForm, setShowPostForm] = useState(false);

  const [postType, setPostType] = useState('Accident / Urgent Help');
  const [postTitle, setPostTitle] = useState('');
  const [postArea, setPostArea] = useState('');
  const [postNeed, setPostNeed] = useState('');
  const [postError, setPostError] = useState('');

  const loadLiveNews = useCallback(async (forceRefresh = false) => {
    setLiveFeed((prev) => ({ ...prev, loading: true }));
    const res = await fetchLiveMedicalNews(forceRefresh);
    setLiveFeed({
      loading: false,
      live: Boolean(res.live),
      sourceLabel: res.sourceLabel || (res.live ? 'Live Feed' : 'Offline Backup'),
      updatedAt: res.updatedAt || '',
      items: Array.isArray(res.items) ? res.items : []
    });
  }, []);

  useEffect(() => {
    loadLiveNews(false);
    // Automatically refresh from secure backend every 10 minutes while News is open
    const timer = setInterval(() => {
      loadLiveNews(true);
    }, 10 * 60 * 1000);
    return () => clearInterval(timer);
  }, [loadLiveNews]);

  const handlePublishAlert = (e) => {
    e.preventDefault();
    setPostError('');
    // Verify before uploading that the alert is medical, health, or accident related
    const combined = `${postType} ${postTitle} ${postNeed}`;
    if (!isWebsiteRelatedNews(combined, postNeed)) {
      setPostError(
        'Only medical, health camp, or nearby accident/emergency alerts can be published on AAROGYA AI.'
      );
      return;
    }

    const updated = addLocalNewsItem({
      type: postType,
      title: postTitle.trim(),
      area: postArea.trim(),
      need: postNeed.trim(),
      postedBy: `${user?.name || 'Member'} (${(user?.role || 'user').toUpperCase()})`,
      time: 'Just now',
      safetyTip:
        'Safety First: Check surroundings, never move suspected spine/neck injury, and dial 108 immediately.'
    });
    setLocalAlerts(updated);

    pushNotification({
      targetRole: 'all',
      title: `🚨 ${postType}: ${postArea.trim()}`,
      message: `${postTitle.trim()} — Need: ${postNeed.trim()}`
    });
    onRefreshNotifCount?.();

    setPostTitle('');
    setPostArea('');
    setPostNeed('');
    setShowPostForm(false);
  };

  const handleOfferHelp = (alertItem) => {
    const updated = respondToLocalNews(alertItem.id);
    setLocalAlerts(updated);
    pushNotification({
      targetRole: 'all',
      title: '🤝 Nearby Responder On The Way',
      message: `${user?.name || 'A nearby helper'} responded to "${alertItem.title}" (${alertItem.area}).`
    });
    onRefreshNotifCount?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Newspaper size={21} color="var(--accent)" />
          <div>
            <h3 style={{ fontSize: '1.05rem' }}>Live Medical & Nearby Accident News</h3>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Auto-updates every 10 mins · Strictly medical & emergency filtered
            </div>
          </div>
        </div>
        <button className="btn-pill-ghost" onClick={onClose} style={{ padding: '0.45rem 0.7rem' }}>
          <X size={16} />
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button className="btn-pill-primary" onClick={() => setShowPostForm((p) => !p)}>
          <PlusCircle size={15} /> Report Nearby Accident / Medical Alert
        </button>
        <button
          className="btn-pill-ghost"
          disabled={liveFeed.loading}
          onClick={() => loadLiveNews(true)}
        >
          <RefreshCw size={14} /> {liveFeed.loading ? 'Refreshing...' : 'Refresh Live Feed'}
        </button>
      </div>

      {showPostForm && (
        <form
          onSubmit={handlePublishAlert}
          className="aarogya-form"
          style={{
            padding: '0.9rem',
            borderRadius: '16px',
            background: 'var(--accent-soft)',
            border: '1px solid var(--card-border)'
          }}
        >
          <label className="aarogya-label">
            Alert Category
            <select
              className="aarogya-input"
              value={postType}
              onChange={(e) => setPostType(e.target.value)}
            >
              <option>Accident / Urgent Help</option>
              <option>Local Medical Alert</option>
              <option>Blood / First-Aid Request</option>
            </select>
          </label>
          <label className="aarogya-label">
            Headline (Medical or Accident Details)
            <input
              className="aarogya-input"
              required
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="e.g., Minor bike accident near market gate — first aid needed"
            />
          </label>
          <div className="bento-2-col">
            <label className="aarogya-label">
              Area / Landmark
              <input
                className="aarogya-input"
                required
                value={postArea}
                onChange={(e) => setPostArea(e.target.value)}
                placeholder="e.g., Main Road Bus Stop"
              />
            </label>
            <label className="aarogya-label">
              Help Needed
              <input
                className="aarogya-input"
                required
                value={postNeed}
                onChange={(e) => setPostNeed(e.target.value)}
                placeholder="e.g., First aid kit / ambulance"
              />
            </label>
          </div>
          {postError && (
            <p style={{ color: '#ef4444', fontSize: '0.82rem', fontWeight: 600 }}>{postError}</p>
          )}
          <button type="submit" className="btn-pill-primary">
            Verify & Publish Local Alert
          </button>
        </form>
      )}

      <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
        {/* COMMUNITY NEARBY ACCIDENT & LOCAL MEDICAL ALERTS */}
        <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Nearby Community Alerts ({localAlerts.length})
        </h4>
        {localAlerts.map((item) => (
          <div
            key={item.id}
            style={{
              padding: '0.9rem',
              borderRadius: '16px',
              background: 'var(--card-solid)',
              border: item.type.includes('Accident')
                ? '1px solid rgba(239, 68, 68, 0.55)'
                : '1px solid var(--card-border)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span
                className="aarogya-pill"
                style={
                  item.type.includes('Accident')
                    ? { background: '#dc2626', color: '#ffffff' }
                    : undefined
                }
              >
                {item.type}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.time}</span>
            </div>
            <h4 style={{ margin: '0.5rem 0 0.25rem', fontSize: '0.95rem' }}>{item.title}</h4>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
              <strong>Area:</strong> {item.area} · <strong>Need:</strong> {item.need}
            </p>
            <p style={{ fontSize: '0.77rem', color: '#f59e0b', marginTop: '0.35rem', fontWeight: 600 }}>
              ⚠️ {item.safetyTip}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.65rem' }}>
              <button
                className="btn-pill-primary"
                style={{ padding: '0.42rem 0.85rem', fontSize: '0.78rem' }}
                disabled={item.helpedByMe}
                onClick={() => handleOfferHelp(item)}
              >
                {item.helpedByMe
                  ? `✓ Marked Responding (${item.helpersCount})`
                  : `I Am Nearby & Can Help (${item.helpersCount})`}
              </button>
              <button
                className="btn-pill-ghost"
                style={{
                  padding: '0.42rem 0.85rem',
                  fontSize: '0.78rem',
                  borderColor: '#ef4444',
                  color: '#ef4444'
                }}
                onClick={onOpenSOS}
              >
                <PhoneCall size={13} /> Call 108
              </button>
            </div>
          </div>
        ))}

        {/* LIVE FILTERED INDIAN MEDICAL NEWS */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.4rem',
            marginTop: '0.4rem'
          }}
        >
          <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Live Indian Health & Accident Headlines
          </h4>
          <span
            style={{
              fontSize: '0.73rem',
              fontWeight: 700,
              color: liveFeed.live ? '#10b981' : 'var(--accent)'
            }}
          >
            {liveFeed.loading
              ? 'Syncing...'
              : `${liveFeed.sourceLabel}${liveFeed.updatedAt ? ` · ${liveFeed.updatedAt}` : ''}`}
          </span>
        </div>

        {liveFeed.items.map((news) => (
          <div
            key={news.id}
            style={{
              padding: '0.85rem',
              borderRadius: '14px',
              background: 'var(--accent-soft)',
              border: '1px solid var(--card-border)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.74rem' }}>
              <strong style={{ color: 'var(--accent)' }}>{news.category}</strong>
              <span style={{ color: 'var(--text-muted)' }}>{news.source}</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', margin: '0.3rem 0' }}>
              {news.title}
            </div>
            {news.description && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                {news.description}
              </p>
            )}
            {news.link && (
              <a
                href={news.link}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.78rem',
                  color: 'var(--accent)',
                  fontWeight: 700,
                  marginTop: '0.4rem',
                  textDecoration: 'none'
                }}
              >
                Read Full Health Report <ExternalLink size={12} />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========================================================= */
/* 2. PERSONAL NOTIFICATIONS PANEL                           */
/* ========================================================= */
function NotificationsPanel({ user, onClose, onRefreshNotifCount }) {
  const [items, setItems] = useState(() => getNotificationsForUser(user));

  const handleMarkAllRead = () => {
    markUserNotificationsRead(user);
    setItems(getNotificationsForUser(user));
    onRefreshNotifCount?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bell size={21} color="var(--accent)" />
          <div>
            <h3 style={{ fontSize: '1.05rem' }}>My Profile Notifications</h3>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Alerts for {user?.name} ({user?.role?.toUpperCase()})
            </div>
          </div>
        </div>
        <button className="btn-pill-ghost" onClick={onClose} style={{ padding: '0.45rem 0.7rem' }}>
          <X size={16} />
        </button>
      </div>

      <button
        className="btn-pill-ghost"
        style={{ alignSelf: 'flex-start', padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
        onClick={handleMarkAllRead}
      >
        <CheckCircle2 size={14} /> Mark All as Read
      </button>

      <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.65rem', flex: 1 }}>
        {items.length === 0 ? (
          <div className="aarogya-info-box">No notifications yet.</div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              style={{
                padding: '0.85rem',
                borderRadius: '14px',
                background: n.read ? 'var(--card-solid)' : 'var(--accent-soft)',
                border: n.read ? '1px solid var(--card-border)' : '1px solid var(--accent)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                <strong style={{ fontSize: '0.9rem' }}>{n.title}</strong>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{n.time}</span>
              </div>
              <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.3rem', lineHeight: 1.45 }}>
                {n.message}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ========================================================= */
/* 3. ROLE-SPECIFIC PROFILE + HEALTH ID + INJURY CASES HUB   */
/* ========================================================= */
function ProfileHubPanel({
  user,
  role,
  cases,
  onClose,
  onUserUpdated,
  onRefreshNotifCount
}) {
  const [copiedId, setCopiedId] = useState(false);

  // Citizen health problem editor
  const genderChips = getHealthChipsForGender(user?.gender);
  const [selectedChips, setSelectedChips] = useState(user?.profile?.healthProblems || []);
  const [writtenProblem, setWrittenProblem] = useState(user?.profile?.writtenProblem || '');
  const [saveBanner, setSaveBanner] = useState('');

  // Citizen Minor Injury photo upload -> AI First Aid -> Real Data for Student & Doctor
  const [injuryType, setInjuryType] = useState('Minor Cut / Scrape');
  const [injuryDesc, setInjuryDesc] = useState('');
  const [injuryImg, setInjuryImg] = useState('');
  const [latestAiTriage, setLatestAiTriage] = useState('');
  const [injuryCases, setInjuryCases] = useState(() => getInjuryCases());

  // Doctor & Student: Citizen Health ID lookup + Department filter
  const [lookupId, setLookupId] = useState('');
  const [foundCitizen, setFoundCitizen] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [docRemarkInput, setDocRemarkInput] = useState('');
  const [deptFilterMode, setDeptFilterMode] = useState('mine'); // 'mine' | 'all'

  // Student analysis & Doctor approval inputs per injury case
  const [analysisDrafts, setAnalysisDrafts] = useState({});
  const [docInjuryDrafts, setDocInjuryDrafts] = useState({});

  const myDept = user?.profile?.specialty || 'General Medicine';
  const allCitizens = getSavedUsers().filter((u) => u.role === 'citizen');

  const toggleChip = (label) => {
    setSelectedChips((prev) =>
      prev.includes(label) ? prev.filter((c) => c !== label) : [...prev, label]
    );
  };

  const handleSaveCitizenRecord = (e) => {
    e.preventDefault();
    const assignedDept = detectDepartment(selectedChips, writtenProblem);
    const updated = upsertUser({
      ...user,
      profile: {
        ...user.profile,
        healthProblems: selectedChips,
        writtenProblem: writtenProblem.trim(),
        assignedDepartment: assignedDept
      }
    });
    onUserUpdated?.(updated);
    pushNotification({
      targetRole: 'doctor',
      title: `📋 Updated Citizen Health Record (${updated.healthId})`,
      message: `${updated.name} logged problems routed to ${assignedDept}.`
    });
    onRefreshNotifCount?.();
    setSaveBanner(`Saved! Automatically routed to ${assignedDept}.`);
    setTimeout(() => setSaveBanner(''), 3500);
  };

  const handleInjuryPhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file);
    setInjuryImg(compressed);
  };

  const handleUploadMinorInjury = (e) => {
    e.preventDefault();
    if (!injuryDesc.trim()) return;
    const aiAdvice = generateInjuryAiTriage(injuryType, injuryDesc);
    const dept = detectDepartment([injuryType], injuryDesc);
    const newCase = {
      id: `INJ-${Math.floor(200 + Math.random() * 799)}`,
      citizenHealthId: user.healthId,
      citizenAge: user.profile?.age || '--',
      citizenGender: user.gender || 'Unspecified',
      injuryType,
      department: dept,
      description: injuryDesc.trim(),
      imageDataUrl: injuryImg,
      aiFirstAid: aiAdvice,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      studentAnalyses: [],
      doctorReview: ''
    };
    const nextList = addInjuryCase(newCase);
    setInjuryCases(nextList);
    setLatestAiTriage(aiAdvice);
    setInjuryDesc('');
    setInjuryImg('');

    pushNotification({
      targetRole: 'student',
      title: `🩹 New Real Minor Injury Case (${newCase.id})`,
      message: `${injuryType} routed to ${dept} — open Profile to submit educational analysis.`
    });
    pushNotification({
      targetRole: 'doctor',
      title: `🩺 Citizen Minor Injury Uploaded (${newCase.citizenHealthId})`,
      message: `${injuryType} (${dept}) awaits clinical check when available.`
    });
    onRefreshNotifCount?.();
  };

  const handleLookupHealthId = (idToSearch) => {
    const code = (idToSearch ?? lookupId).trim();
    setLookupId(code);
    setLookupError('');
    const hit = findCitizenByHealthId(code);
    if (!hit) {
      setFoundCitizen(null);
      setLookupError(`No citizen found with Health ID "${code}". Try AAR-1001.`);
      return;
    }
    setFoundCitizen(hit);
  };

  const handleDoctorAddCitizenRemark = (e) => {
    e.preventDefault();
    if (!foundCitizen || !docRemarkInput.trim()) return;
    const remarkObj = {
      by: `${user.name} (${myDept})`,
      note: docRemarkInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const updatedCitizen = upsertUser({
      ...foundCitizen,
      profile: {
        ...foundCitizen.profile,
        doctorRemarks: [remarkObj, ...(foundCitizen.profile?.doctorRemarks || [])]
      }
    });
    setFoundCitizen(updatedCitizen);
    setDocRemarkInput('');
    pushNotification({
      targetEmail: updatedCitizen.email,
      targetRole: 'citizen',
      title: `🩺 Doctor Remark on Your Health ID (${updatedCitizen.healthId})`,
      message: `${user.name}: ${remarkObj.note}`
    });
    onRefreshNotifCount?.();
  };

  const handleSubmitStudentInjuryAnalysis = (injuryItem) => {
    const text = (analysisDrafts[injuryItem.id] || '').trim();
    if (!text) return;
    const updated = addStudentInjuryAnalysis(injuryItem.id, {
      studentName: `${user.name} (${user.profile?.courseYear || 'Student'})`,
      studentDept: myDept,
      observation: text
    });
    setInjuryCases(updated);
    setAnalysisDrafts((prev) => ({ ...prev, [injuryItem.id]: '' }));
    pushNotification({
      targetRole: 'doctor',
      title: `🎓 Student Analysis Submitted (${injuryItem.id})`,
      message: `${user.name} (${myDept}) analyzed Citizen injury ${injuryItem.injuryType}.`
    });
    onRefreshNotifCount?.();
  };

  const handleDoctorApproveInjury = (injuryItem) => {
    const remark =
      (docInjuryDrafts[injuryItem.id] || '').trim() ||
      `Clinically verified by ${user.name} (${myDept}). Follow safe wound care.`;
    const updated = approveInjuryReview(injuryItem.id, remark);
    setInjuryCases(updated);
    setDocInjuryDrafts((prev) => ({ ...prev, [injuryItem.id]: '' }));
    pushNotification({
      targetRole: 'student',
      title: `✅ Doctor Approved Injury Analysis (${injuryItem.id})`,
      message: `${user.name}: ${remark}`
    });
    onRefreshNotifCount?.();
  };

  const filteredCitizensByDept =
    deptFilterMode === 'mine'
      ? allCitizens.filter((c) => c.profile?.assignedDepartment === myDept)
      : allCitizens;

  const filteredInjuriesByDept =
    deptFilterMode === 'mine'
      ? injuryCases.filter(
          (i) => i.department === myDept || myDept === 'Emergency & Trauma' || myDept === 'General Medicine'
        )
      : injuryCases;

  const approvedCount = (cases || []).filter((c) => c.status.includes('Approved')).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <UserCircle size={23} color="var(--accent)" />
          <div>
            <h3 style={{ fontSize: '1.08rem' }}>
              {role === 'citizen'
                ? 'My Citizen Health Profile'
                : role === 'student'
                ? 'Medical Student Profile & Real Cases'
                : 'Doctor Profile & Citizen Records'}
            </h3>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {user?.name} · {user?.gender} · {role.toUpperCase()}
              {(role === 'student' || role === 'doctor') && ` · ${myDept}`}
            </div>
          </div>
        </div>
        <button className="btn-pill-ghost" onClick={onClose} style={{ padding: '0.45rem 0.7rem' }}>
          <X size={16} />
        </button>
      </div>

      <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
        {/* ===================================================== */}
        {/* CITIZEN PROFILE VIEW                                  */}
        {/* ===================================================== */}
        {role === 'citizen' && (
          <>
            {/* CITIZEN HEALTH ID CARD */}
            <div
              style={{
                padding: '1rem',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                color: '#ffffff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>CITIZEN HEALTH ID (Share with Doctor / Student)</div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '0.06em' }}>
                  {user.healthId}
                </div>
                <div style={{ fontSize: '0.8rem', opacity: 0.95 }}>
                  Gender: {user.gender} · Age {user.profile?.age || '--'} · BMI{' '}
                  {user.profile?.bmi || '--'} ({user.profile?.bmiLabel || 'Tracked'})
                </div>
              </div>
              <button
                type="button"
                className="btn-pill-ghost"
                style={{ background: '#ffffff', color: '#0f172a' }}
                onClick={() => {
                  navigator.clipboard?.writeText(user.healthId);
                  setCopiedId(true);
                  setTimeout(() => setCopiedId(false), 2000);
                }}
              >
                {copiedId ? <Check size={14} /> : <Copy size={14} />}
                {copiedId ? 'Copied!' : 'Copy Health ID'}
              </button>
            </div>

            {/* FAST INDIAN HEALTH CHIPS + WRITTEN PROBLEM BOX */}
            <form
              onSubmit={handleSaveCitizenRecord}
              style={{
                padding: '1rem',
                borderRadius: '16px',
                background: 'var(--card-solid)',
                border: '1px solid var(--card-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}
            >
              <div>
                <h4 style={{ fontSize: '0.96rem' }}>My Health Problems (Auto-Matched to Department)</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Tap common Indian health concerns below or write details in your own words.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {genderChips.map((chip) => {
                  const active = selectedChips.includes(chip.label);
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      className={`aarogya-chip ${active ? 'selected' : ''}`}
                      onClick={() => toggleChip(chip.label)}
                    >
                      {active ? '✓ ' : ''}
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <label className="aarogya-label">
                Write Your Health Problem / Symptoms / Medicines
                <textarea
                  className="aarogya-input"
                  rows={3}
                  value={writtenProblem}
                  onChange={(e) => setWrittenProblem(e.target.value)}
                  placeholder="Describe how long you have felt this, current tablets, or questions for the doctor..."
                />
              </label>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700 }}>
                  Matched Department: {detectDepartment(selectedChips, writtenProblem)}
                </span>
                <button type="submit" className="btn-pill-primary">
                  Save to Health Record
                </button>
              </div>
              {saveBanner && (
                <div style={{ color: '#10b981', fontWeight: 700, fontSize: '0.84rem' }}>
                  ✓ {saveBanner}
                </div>
              )}
            </form>

            {/* MINOR INJURY PHOTO UPLOAD -> AI FIRST AID -> REAL STUDENT/DOCTOR DATA */}
            <form
              onSubmit={handleUploadMinorInjury}
              style={{
                padding: '1rem',
                borderRadius: '16px',
                background: 'var(--accent-soft)',
                border: '1px solid var(--card-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Camera size={18} color="var(--accent)" />
                <h4 style={{ fontSize: '0.96rem' }}>Upload Minor Injury (AI First Aid + Care Team Review)</h4>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Get instant AI first-aid advice now. Your anonymized case is shared as real learning data so available Doctors & Medical Students can review it.
              </p>

              <div className="bento-2-col">
                <label className="aarogya-label">
                  Injury Type
                  <select
                    className="aarogya-input"
                    value={injuryType}
                    onChange={(e) => setInjuryType(e.target.value)}
                  >
                    <option>Minor Cut / Scrape</option>
                    <option>Minor Kitchen Burn</option>
                    <option>Ankle / Wrist Sprain</option>
                    <option>Skin Rash / Insect Bite</option>
                    <option>Animal / Dog / Snake Bite (Urgent)</option>
                  </select>
                </label>
                <label className="aarogya-label">
                  Upload Photo (Optional)
                  <input
                    className="aarogya-input"
                    type="file"
                    accept="image/*"
                    onChange={handleInjuryPhotoSelect}
                    style={{ padding: '0.45rem' }}
                  />
                </label>
              </div>

              {injuryImg && (
                <img
                  src={injuryImg}
                  alt="Minor injury preview"
                  style={{ maxHeight: 140, borderRadius: '12px', objectFit: 'cover', alignSelf: 'flex-start' }}
                />
              )}

              <label className="aarogya-label">
                Describe What Happened
                <textarea
                  className="aarogya-input"
                  rows={2}
                  required
                  value={injuryDesc}
                  onChange={(e) => setInjuryDesc(e.target.value)}
                  placeholder="e.g., Small burn on left thumb from hot pan 10 minutes ago..."
                />
              </label>

              <button type="submit" className="btn-pill-primary">
                Get AI First-Aid & Share With Available Doctors/Students
              </button>

              {latestAiTriage && (
                <div className="aarogya-info-box" style={{ alignItems: 'flex-start' }}>
                  <AlertTriangle size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{latestAiTriage}</span>
                </div>
              )}
            </form>

            {/* DOCTOR REMARKS RECEIVED */}
            {(user.profile?.doctorRemarks || []).length > 0 && (
              <div
                style={{
                  padding: '0.9rem',
                  borderRadius: '16px',
                  background: 'var(--card-solid)',
                  border: '1px solid var(--card-border)'
                }}
              >
                <h4 style={{ fontSize: '0.92rem', marginBottom: '0.5rem' }}>
                  🩺 Doctor Remarks on Your Record
                </h4>
                {user.profile.doctorRemarks.map((r, i) => (
                  <div key={i} className="aarogya-info-box" style={{ marginBottom: '0.45rem' }}>
                    <span>
                      <strong>{r.by}</strong> ({r.time}): {r.note}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ===================================================== */}
        {/* STUDENT & DOCTOR PROFILE + HEALTH ID LOOKUP + CASES   */}
        {/* ===================================================== */}
        {(role === 'student' || role === 'doctor') && (
          <>
            {/* ROLE PORTFOLIO & SOLVED CASES STATS */}
            <div className="bento-3-col">
              <div className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Department</span>
                <strong>{myDept}</strong>
              </div>
              <div className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  {role === 'student' ? 'Solved / Analyzed Cases' : 'Approved Cases'}
                </span>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Award size={16} color="var(--accent)" />
                  {role === 'student'
                    ? injuryCases.reduce((acc, i) => acc + (i.studentAnalyses?.length || 0), 0) + 1
                    : approvedCount + injuryCases.filter((i) => i.doctorReview).length}
                </strong>
              </div>
              <div className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Status</span>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#10b981' }}>
                  <ShieldCheck size={15} /> Demo Verified
                </strong>
              </div>
            </div>

            {/* CITIZEN HEALTH ID RECORD LOOKUP */}
            <div
              style={{
                padding: '1rem',
                borderRadius: '16px',
                background: 'var(--card-solid)',
                border: '1px solid var(--card-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.7rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                <h4 style={{ fontSize: '0.96rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Search size={17} color="var(--accent)" /> Lookup Citizen by Health ID
                </h4>
                {role === 'student' && (
                  <span className="aarogya-pill" style={{ fontSize: '0.7rem' }}>
                    Educational View Only — Cannot Prescribe
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  className="aarogya-input"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="Enter Citizen Health ID (e.g., AAR-1001)"
                />
                <button
                  type="button"
                  className="btn-pill-primary"
                  onClick={() => handleLookupHealthId()}
                >
                  Open Record
                </button>
              </div>

              {/* Quick-Click Registered Citizen IDs for Smooth Testing */}
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Quick IDs:</span>
                {allCitizens.slice(0, 5).map((c) => (
                  <button
                    key={c.healthId}
                    type="button"
                    className="aarogya-chip"
                    onClick={() => handleLookupHealthId(c.healthId)}
                  >
                    {c.healthId} ({c.profile?.assignedDepartment || 'General'})
                  </button>
                ))}
              </div>

              {lookupError && (
                <p style={{ color: '#ef4444', fontSize: '0.82rem', fontWeight: 600 }}>{lookupError}</p>
              )}

              {foundCitizen && (
                <div
                  style={{
                    padding: '0.9rem',
                    borderRadius: '14px',
                    background: 'var(--accent-soft)',
                    border: '1px solid var(--accent)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                    <strong>
                      {foundCitizen.name} ({foundCitizen.healthId})
                    </strong>
                    <span className="aarogya-pill">{foundCitizen.profile?.assignedDepartment}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Gender: {foundCitizen.gender} · Age: {foundCitizen.profile?.age || '--'} · BMI:{' '}
                    {foundCitizen.profile?.bmi || '--'} ({foundCitizen.profile?.bmiLabel || '--'})
                  </div>
                  <div style={{ fontSize: '0.84rem' }}>
                    <strong>Tagged Problems:</strong>{' '}
                    {(foundCitizen.profile?.healthProblems || []).join(', ') || 'None specified'}
                  </div>
                  {foundCitizen.profile?.writtenProblem && (
                    <div style={{ fontSize: '0.84rem' }}>
                      <strong>Patient Note:</strong> {foundCitizen.profile.writtenProblem}
                    </div>
                  )}

                  {role === 'doctor' && (
                    <form onSubmit={handleDoctorAddCitizenRemark} style={{ display: 'flex', gap: '0.45rem', marginTop: '0.4rem' }}>
                      <input
                        className="aarogya-input"
                        value={docRemarkInput}
                        onChange={(e) => setDocRemarkInput(e.target.value)}
                        placeholder="Add doctor clinical remark (notifies citizen)..."
                      />
                      <button type="submit" className="btn-pill-primary" style={{ padding: '0.5rem 0.9rem' }}>
                        Send
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* DEPARTMENT FILTER BAR */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h4 style={{ fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Filter size={16} color="var(--accent)" /> Department Cases & Real Minor Injury Data
              </h4>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  type="button"
                  className={`aarogya-chip ${deptFilterMode === 'mine' ? 'selected' : ''}`}
                  onClick={() => setDeptFilterMode('mine')}
                >
                  My Dept ({myDept})
                </button>
                <button
                  type="button"
                  className={`aarogya-chip ${deptFilterMode === 'all' ? 'selected' : ''}`}
                  onClick={() => setDeptFilterMode('all')}
                >
                  All Departments
                </button>
              </div>
            </div>

            {/* DEPARTMENT-MATCHED CITIZEN CASES */}
            {filteredCitizensByDept.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  MATCHING CITIZEN RECORDS ({filteredCitizensByDept.length})
                </span>
                {filteredCitizensByDept.map((cit) => (
                  <div
                    key={cit.email}
                    className="aarogya-info-box"
                    style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}
                  >
                    <div>
                      <strong>
                        {cit.healthId} · {cit.gender}, Age {cit.profile?.age || '--'}
                      </strong>{' '}
                      — {(cit.profile?.healthProblems || ['General Check']).join(', ')}
                    </div>
                    <button
                      type="button"
                      className="btn-pill-ghost"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
                      onClick={() => handleLookupHealthId(cit.healthId)}
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* REAL CITIZEN MINOR INJURY UPLOADS FOR STUDENT ANALYSIS & DOCTOR REVIEW */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                REAL MINOR INJURY UPLOADS ({filteredInjuriesByDept.length})
              </span>
              {filteredInjuriesByDept.map((inj) => (
                <div
                  key={inj.id}
                  style={{
                    padding: '0.95rem',
                    borderRadius: '16px',
                    background: 'var(--card-solid)',
                    border: '1px solid var(--card-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong>
                      {inj.id} · {inj.injuryType} ({inj.citizenHealthId})
                    </strong>
                    <span className="aarogya-pill">{inj.department}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {inj.citizenGender} · Age {inj.citizenAge} · Uploaded {inj.createdAt}
                  </div>
                  {inj.imageDataUrl && (
                    <img
                      src={inj.imageDataUrl}
                      alt={inj.injuryType}
                      style={{ maxHeight: 150, borderRadius: '12px', objectFit: 'cover', alignSelf: 'flex-start' }}
                    />
                  )}
                  <p style={{ fontSize: '0.85rem' }}>{inj.description}</p>
                  <div className="aarogya-info-box" style={{ fontSize: '0.8rem' }}>
                    {inj.aiFirstAid}
                  </div>

                  {/* EXISTING STUDENT ANALYSES */}
                  {(inj.studentAnalyses || []).map((sa) => (
                    <div
                      key={sa.id}
                      style={{
                        padding: '0.65rem 0.85rem',
                        borderRadius: '12px',
                        background: 'var(--accent-soft)',
                        fontSize: '0.82rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                        <strong>
                          <GraduationCap size={13} /> {sa.studentName}
                        </strong>
                        <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{sa.status}</span>
                      </div>
                      <p style={{ marginTop: '0.25rem' }}>{sa.observation}</p>
                    </div>
                  ))}

                  {inj.doctorReview && (
                    <div style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>
                      <Stethoscope size={13} /> Doctor Review: {inj.doctorReview}
                    </div>
                  )}

                  {/* STUDENT EDUCATIONAL ANALYSIS BOX */}
                  {role === 'student' && (
                    <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.25rem' }}>
                      <input
                        className="aarogya-input"
                        value={analysisDrafts[inj.id] || ''}
                        onChange={(e) =>
                          setAnalysisDrafts((prev) => ({ ...prev, [inj.id]: e.target.value }))
                        }
                        placeholder="Write educational analysis (non-prescriptive) for Doctor review..."
                      />
                      <button
                        type="button"
                        className="btn-pill-primary"
                        style={{ padding: '0.48rem 0.85rem', fontSize: '0.78rem' }}
                        onClick={() => handleSubmitStudentInjuryAnalysis(inj)}
                      >
                        Submit
                      </button>
                    </div>
                  )}

                  {/* DOCTOR REVIEW / APPROVAL BOX */}
                  {role === 'doctor' && (
                    <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.25rem' }}>
                      <input
                        className="aarogya-input"
                        value={docInjuryDrafts[inj.id] || ''}
                        onChange={(e) =>
                          setDocInjuryDrafts((prev) => ({ ...prev, [inj.id]: e.target.value }))
                        }
                        placeholder="Add clinical approval note..."
                      />
                      <button
                        type="button"
                        className="btn-pill-primary"
                        style={{ padding: '0.48rem 0.85rem', fontSize: '0.78rem' }}
                        onClick={() => handleDoctorApproveInjury(inj)}
                      >
                        Approve
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}