import React, { useState, useEffect, useCallback } from 'react';
import IdBarcode from './IdBarcode';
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
  GraduationCap,
  HeartPulse
} from 'lucide-react';
import {
  getHealthChipsForGender,
  detectDepartment,
  upsertUser,
  addMajorMedicalEvent,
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
  activePanel,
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
    const timer = setInterval(() => {
      loadLiveNews(true);
    }, 10 * 60 * 1000);
    return () => clearInterval(timer);
  }, [loadLiveNews]);

  const handlePublishAlert = (e) => {
    e.preventDefault();
    setPostError('');
    const combined = `${postType} ${postTitle} ${postNeed}`;
    if (!isWebsiteRelatedNews(combined, postNeed)) {
      setPostError(
        'Only medical, health camp, or nearby accident/emergency alerts can be published on pulseX.'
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
            <h3 style={{ fontSize: '1.05rem' }}>pulseX Live Medical & Accident News</h3>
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
            <h3 style={{ fontSize: '1.05rem' }}>pulseX Notifications</h3>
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

function ProfileHubPanel({
  user,
  role,
  cases,
  onClose,
  onUserUpdated,
  onRefreshNotifCount
}) {
  const [copiedId, setCopiedId] = useState(false);
  const [barcodeTick, setBarcodeTick] = useState(0);

  const genderChips = getHealthChipsForGender(user?.gender);
  const [selectedChips, setSelectedChips] = useState(user?.profile?.healthProblems || []);
  const [writtenProblem, setWrittenProblem] = useState(user?.profile?.writtenProblem || '');
  const [saveBanner, setSaveBanner] = useState('');

  // Major Medical Events / Surgeries / Hospitalizations (auto-updates barcode)
  const [majorTitle, setMajorTitle] = useState('');
  const [majorDate, setMajorDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [majorNotes, setMajorNotes] = useState('');
  const [majorBanner, setMajorBanner] = useState('');

  const [injuryType, setInjuryType] = useState('Minor Cut / Scrape');
  const [injuryDesc, setInjuryDesc] = useState('');
  const [injuryImg, setInjuryImg] = useState('');
  const [latestAiTriage, setLatestAiTriage] = useState('');
  const [injuryCases, setInjuryCases] = useState(() => getInjuryCases());

  const [lookupId, setLookupId] = useState('');
  const [foundCitizen, setFoundCitizen] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [docRemarkInput, setDocRemarkInput] = useState('');
  const [deptFilterMode, setDeptFilterMode] = useState('mine');

  const [analysisDrafts, setAnalysisDrafts] = useState({});
  const [docInjuryDrafts, setDocInjuryDrafts] = useState({});

  const myDept = user?.profile?.specialty || 'General Medicine';
  const studentIdValue =
    user?.studentId ||
    user?.healthId ||
    `PLX-STU-${(user?.name || 'MBBS').replace(/[^A-Za-z0-9]/g, '').slice(0, 5).toUpperCase()}-2026`;
  const allCitizens = getSavedUsers().filter((u) => u.role === 'citizen');

  const toggleChip = (label) => {
    setSelectedChips((prev) =>
      prev.includes(label) ? prev.filter((c) => c !== label) : [...prev, label]
    );
  };

  const handleSaveCitizenRecord = (e) => {
    e.preventDefault();
    const assignedDept = detectDepartment(
      [...selectedChips, ...(user?.profile?.majorEvents || []).map((m) => m.title)],
      writtenProblem
    );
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
    setBarcodeTick((t) => t + 1);
    pushNotification({
      targetRole: 'doctor',
      title: `📋 Updated Citizen Health Record (${updated.healthId})`,
      message: `${updated.name} logged problems routed to ${assignedDept}.`
    });
    onRefreshNotifCount?.();
    setSaveBanner(`Saved & Barcode Updated! Routed to ${assignedDept}.`);
    setTimeout(() => setSaveBanner(''), 3500);
  };

  const handleAddMajorEvent = (e) => {
    e.preventDefault();
    if (!majorTitle.trim()) return;
    const updated = addMajorMedicalEvent(user, {
      date: majorDate,
      title: majorTitle,
      notes: majorNotes
    });
    onUserUpdated?.(updated);
    setBarcodeTick((t) => t + 1);
    setMajorTitle('');
    setMajorNotes('');
    pushNotification({
      targetRole: 'doctor',
      title: `🏥 Major Medical Update (${updated.healthId})`,
      message: `${updated.name} recorded "${majorTitle.trim()}" — barcode & history synced.`
    });
    onRefreshNotifCount?.();
    setMajorBanner('Major event added — your pulseX barcode has been updated automatically!');
    setTimeout(() => setMajorBanner(''), 3500);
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
    setBarcodeTick((t) => t + 1);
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
      setLookupError(`No citizen found with Health ID "${code}". Try PLX-1001.`);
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
    setBarcodeTick((t) => t + 1);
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
                ? 'pulseX Citizen Health Profile'
                : role === 'student'
                ? 'pulseX Medical Student Profile & Cases'
                : 'pulseX Doctor Profile & Records'}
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
        {role === 'citizen' && (
          <>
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
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>pulseX CITIZEN HEALTH ID (AUTO-UPDATING BARCODE)</div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '0.06em' }}>
                  {user.healthId}
                </div>
                <div style={{ fontSize: '0.8rem', opacity: 0.95 }}>
                  Gender: {user.gender} · Age {user.profile?.age || '--'} · BMI{' '}
                  {user.profile?.bmi || '--'} ({user.profile?.bmiLabel || 'Tracked'})
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <IdBarcode
                  value={user.healthId}
                  patientData={user}
                  refreshKey={barcodeTick}
                  label="Live Medical History Barcode"
                  showHistoryDetails={true}
                />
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
            </div>

            {/* MAJOR MEDICAL EVENTS / SURGERIES / HOSPITALIZATIONS */}
            <form
              onSubmit={handleAddMajorEvent}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <HeartPulse size={18} color="#ef4444" />
                <h4 style={{ fontSize: '0.96rem' }}>Major Medical Events / Surgeries / Admissions</h4>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Record any major diagnosis, surgery, allergy, or hospital visit — your barcode updates automatically.
              </p>

              <div className="bento-2-col">
                <label className="aarogya-label">
                  Major Event / Diagnosis
                  <input
                    className="aarogya-input"
                    required
                    value={majorTitle}
                    onChange={(e) => setMajorTitle(e.target.value)}
                    placeholder="e.g., Appendix Surgery / Cardiac Stent / Severe Allergy"
                  />
                </label>
                <label className="aarogya-label">
                  Date
                  <input
                    className="aarogya-input"
                    type="date"
                    value={majorDate}
                    onChange={(e) => setMajorDate(e.target.value)}
                  />
                </label>
              </div>

              <label className="aarogya-label">
                Hospital / Medicine / Recovery Details (Optional)
                <input
                  className="aarogya-input"
                  value={majorNotes}
                  onChange={(e) => setMajorNotes(e.target.value)}
                  placeholder="e.g., Treated at District Hospital, taking daily aspirin"
                />
              </label>

              <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
                Add Major Event & Update Barcode
              </button>

              {majorBanner && (
                <div style={{ color: '#10b981', fontWeight: 700, fontSize: '0.84rem' }}>
                  ✓ {majorBanner}
                </div>
              )}

              {(user.profile?.majorEvents || []).length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.2rem' }}>
                  {user.profile.majorEvents.map((ev) => (
                    <div key={ev.id} className="aarogya-info-box" style={{ fontSize: '0.82rem' }}>
                      <span>
                        <strong>{ev.date}:</strong> {ev.title}
                        {ev.notes ? ` — ${ev.notes}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </form>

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
                  Tap common health concerns below or write details in your own words.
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
                <h4 style={{ fontSize: '0.96rem' }}>Upload Minor Injury (pulseX AI First Aid)</h4>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Get instant pulseX first-aid guidance now. Your anonymized case is shared so available Doctors & Medical Students can review it.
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
                Get First-Aid & Share With Care Team
              </button>

              {latestAiTriage && (
                <div className="aarogya-info-box" style={{ alignItems: 'flex-start' }}>
                  <AlertTriangle size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{latestAiTriage}</span>
                </div>
              )}
            </form>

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

        {(role === 'student' || role === 'doctor') && (
          <>
            {role === 'student' && (
              <div
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: '16px',
                  background: 'var(--card-solid)',
                  border: '1px solid var(--card-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem'
                }}
              >
                <div>
                  <span className="aarogya-pill">
                    <GraduationCap size={13} /> {studentIdValue}
                  </span>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: '0.35rem' }}>
                    {user?.name} — {user?.profile?.courseYear || 'Medical Student'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Department: {myDept} · Educational Case Review Access
                  </div>
                </div>
                <IdBarcode value={studentIdValue} label="pulseX Student ID" />
              </div>
            )}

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
                  <ShieldCheck size={15} /> pulseX Verified
                </strong>
              </div>
            </div>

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
                  placeholder="Enter Citizen Health ID (e.g., PLX-1001)"
                />
                <button
                  type="button"
                  className="btn-pill-primary"
                  onClick={() => handleLookupHealthId()}
                >
                  Open Record
                </button>
              </div>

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
                    gap: '0.55rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.6rem' }}>
                    <div>
                      <strong>
                        {foundCitizen.name} ({foundCitizen.healthId})
                      </strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Gender: {foundCitizen.gender} · Age: {foundCitizen.profile?.age || '--'} · BMI:{' '}
                        {foundCitizen.profile?.bmi || '--'} ({foundCitizen.profile?.bmiLabel || '--'})
                      </div>
                    </div>
                    <IdBarcode
                      value={foundCitizen.healthId}
                      patientData={foundCitizen}
                      refreshKey={barcodeTick}
                      label="Synced Patient Barcode"
                      showHistoryDetails={true}
                    />
                  </div>

                  <div style={{ fontSize: '0.84rem' }}>
                    <strong>Tagged Problems:</strong>{' '}
                    {(foundCitizen.profile?.healthProblems || []).join(', ') || 'None specified'}
                  </div>
                  {(foundCitizen.profile?.majorEvents || []).length > 0 && (
                    <div style={{ fontSize: '0.84rem' }}>
                      <strong>Major Medical History:</strong>{' '}
                      {foundCitizen.profile.majorEvents
                        .map((ev) => `${ev.title} (${ev.date})`)
                        .join(' · ')}
                    </div>
                  )}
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
                        placeholder="Add doctor clinical remark (updates patient barcode & notifies citizen)..."
                      />
                      <button type="submit" className="btn-pill-primary" style={{ padding: '0.5rem 0.9rem' }}>
                        Send
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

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