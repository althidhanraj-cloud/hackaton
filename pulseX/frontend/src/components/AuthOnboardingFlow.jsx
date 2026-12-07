import React, { useState } from 'react';
import {
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  GraduationCap,
  User,
  Zap,
  ArrowRight,
  Sun,
  Moon,
  Languages,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  Activity
} from 'lucide-react';
import IndianLanguagePicker from './IndianLanguagePicker';
import { getLanguageByCode } from '../data/indianLanguages';
import {
  MEDICAL_DEPARTMENTS,
  getHealthChipsForGender,
  detectDepartment,
  generateHealthId,
  getSavedUsers,
  upsertUser
} from '../data/aarogyaStore';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:5000';

const TEXT = {
  en: {
    tagline: 'Heal · Learn · Care',
    login: 'Log In',
    signup: 'Sign Up',
    getStarted: 'Get Started',
    heroBadge: 'All-in-One Rural & Multilingual Health Platform',
    heroTitle: 'Healthcare, Village Vitals & Medical Learning — All Inside One Safe App',
    heroDesc:
      'Supports 22 Scheduled Indian Languages + English. Citizens get a pulseX Health ID with auto-updating medical barcode, auto BMI check, gender-smart health tools, minor injury AI triage, and 108 SOS. Students & Doctors collaborate by specialty.',
    heroCta: 'Get Started / Sign Up',
    returningBtn: 'Returning User? Log In',
    demoBadge: 'Instant Judge / Tester Mode',
    demoTitle: '1-Click Hackathon Demo Bypass',
    demoDesc:
      'Preview any role immediately without filling forms — jump straight into a ready workspace with News, Notifications, Profile & Role AI.',
    demoCitizen: 'Demo Citizen World (Health ID: PLX-1001)',
    demoStudent: 'Demo Student World (Gynecology + Real Cases)',
    demoDoctor: 'Demo Doctor World (Cardiology + Approvals)',
    card1Title: 'Citizen World + Wellness AI',
    card1Desc:
      'Unique pulseX Citizen Health ID, auto-updating medical barcode, gender-smart Indian health chips, minor injury photo AI first aid, and 108 SOS.',
    card2Title: 'Student World + Study AI',
    card2Desc:
      'Choose your medical department (Gynecology, Cardiology, Pediatrics, etc.), analyze real citizen cases under doctor review, and ask Doubt AI.',
    card3Title: 'Doctor World + Clinical Co-Pilot',
    card3Desc:
      'Look up any Citizen Health ID, approve student observations, track department queues, and view live filtered medical & accident news.',
    privacyTitle: 'Privacy-Safe & Ethical Guardrails:',
    privacyDesc:
      'We never ask for sensitive government IDs or private documents. Citizens control their Health ID; clinical decisions always remain with verified doctors.'
  },
  te: {
    tagline: 'ఆరోగ్యం · విద్య · సేవ',
    login: 'లాగిన్',
    signup: 'సైన్ అప్',
    getStarted: 'ప్రారంభించండి',
    heroBadge: '22 భారతీయ భాషలు — అన్నీ ఒకే ఆరోగ్య వేదిక',
    heroTitle: 'ఆరోగ్య సంరక్షణ, గ్రామ వైటల్స్ & వైద్య విద్య — అన్నీ ఒకే సురక్షిత యాప్‌లో',
    heroDesc:
      '22 భారతీయ భాషలు + ఇంగ్లీష్. పౌరులకు pulseX హెల్త్ ID, ఆటో BMI, చిన్న గాయాల AI ఫస్ట్-ఎయిడ్ మరియు 108 SOS. విద్యార్థులు & డాక్టర్లు విభాగాల వారీగా పని చేయవచ్చు.',
    heroCta: 'సైన్ అప్ చేసి ప్రారంభించండి',
    returningBtn: 'ఇప్పటికే ఖాతా ఉందా? లాగిన్',
    demoBadge: 'తక్షణ హ్యాకథాన్ డెమో మోడ్',
    demoTitle: '1-క్లిక్ డెమో బైపాస్',
    demoDesc: 'ఫారమ్‌లు నింపకుండానే ఏ రోల్ అయినా వెంటనే చూడండి.',
    demoCitizen: 'డెమో సిటిజన్ (Health ID: PLX-1001)',
    demoStudent: 'డెమో స్టూడెంట్ (గైనకాలజీ + కేసులు)',
    demoDoctor: 'డెమో డాక్టర్ (కార్డియాలజీ + ఆమోదాలు)',
    card1Title: 'సిటిజన్ వరల్డ్ + వెల్‌నెస్ AI',
    card1Desc: 'సిటిజన్ హెల్త్ ID, భారతీయ ఆరోగ్య సమస్యల చిప్స్, గాయాల AI ఫస్ట్-ఎయిడ్ & 108 SOS.',
    card2Title: 'స్టూడెంట్ వరల్డ్ + స్టడీ AI',
    card2Desc: 'మీ వైద్య విభాగాన్ని ఎంచుకోండి, నిజమైన కేసులను విశ్లేషించండి & డాక్టర్ సమీక్ష పొందండి.',
    card3Title: 'డాక్టర్ వరల్డ్ + క్లినికల్ కో-పైలట్',
    card3Desc: 'సిటిజన్ హెల్త్ ID ద్వారా రికార్డులు చూడండి, విద్యార్థుల నోట్స్ ఆమోదించండి.',
    privacyTitle: 'గోప్యత & నైతిక భద్రత:',
    privacyDesc: 'మేము ఎప్పుడూ సున్నితమైన ప్రభుత్వ ID లు అడగము. వైద్య నిర్ణయాలు డాక్టర్ల వద్దే ఉంటాయి.'
  },
  hi: {
    tagline: 'स्वास्थ्य · शिक्षा · सेवा',
    login: 'लॉग इन',
    signup: 'साइन अप',
    getStarted: 'शुरू करें',
    heroBadge: '22 भारतीय भाषाएँ — ऑल-इन-वन स्वास्थ्य प्लेटफॉर्म',
    heroTitle: 'स्वास्थ्य देखभाल, गाँव वाइटल्स और मेडिकल लर्निंग — सब एक सुरक्षित ऐप में',
    heroDesc:
      '22 भारतीय भाषाओं + अंग्रेज़ी में। नागरिकों को pulseX हेल्थ ID, ऑटो BMI, छोटी चोट का AI फर्स्ट-एड और 108 SOS। छात्र और डॉक्टर विभाग अनुसार जुड़ते हैं।',
    heroCta: 'शुरू करें / साइन अप',
    returningBtn: 'पहले से खाता है? लॉग इन',
    demoBadge: 'तुरंत जज / टेस्टर मोड',
    demoTitle: '1-क्लिक हैकाथॉन डेमो बायपास',
    demoDesc: 'बिना फॉर्म भरे किसी भी रोल का तुरंत अनुभव करें।',
    demoCitizen: 'डेमो सिटीज़न (Health ID: PLX-1001)',
    demoStudent: 'डेमो स्टूडेंट (गायनेकोलॉजी + केस)',
    demoDoctor: 'डेमो डॉक्टर (कार्डियोलॉजी + अप्रूवल)',
    card1Title: 'सिटीज़न वर्ल्ड + वेलनेस AI',
    card1Desc: 'सिटीज़न हेल्थ ID, भारतीय स्वास्थ्य चिप्स, छोटी चोट AI फर्स्ट-एड और 108 SOS।',
    card2Title: 'स्टूडेंट वर्ल्ड + स्टडी AI',
    card2Desc: 'अपना मेडिकल विभाग चुनें, असली मामलों का विश्लेषण करें और डॉक्टर से फीडबैक लें।',
    card3Title: 'डॉक्टर वर्ल्ड + क्लिनिकल को-पायलट',
    card3Desc: 'सिटीज़न हेल्थ ID से रिकॉर्ड देखें, छात्रों के नोट्स मंजूर करें और लाइव हेल्थ न्यूज़ देखें।',
    privacyTitle: 'गोपनीयता और नैतिक सुरक्षा:',
    privacyDesc: 'हम कभी संवेदनशील सरकारी ID नहीं मांगते। अंतिम चिकित्सा निर्णय प्रमाणित डॉक्टरों के पास रहते हैं।'
  }
};

export function computeBmiInfo(heightCm, weightKg) {
  const h = Number(heightCm) / 100;
  const w = Number(weightKg);
  if (!h || !w || h <= 0 || w <= 0) return null;
  const bmi = Number((w / (h * h)).toFixed(1));
  let label = 'Healthy Weight';
  let tone = 'good';
  if (bmi < 18.5) {
    label = 'Underweight';
    tone = 'warn';
  } else if (bmi >= 25 && bmi < 30) {
    label = 'Overweight';
    tone = 'warn';
  } else if (bmi >= 30) {
    label = 'Obese Range';
    tone = 'danger';
  }
  return { bmi, label, tone };
}

async function postAuthEndpoint(path, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    return { reachable: true, status: res.status, data };
  } catch {
    return { reachable: false, status: 0, data: {} };
  } finally {
    clearTimeout(timer);
  }
}

export default function AuthOnboardingFlow({
  theme,
  setTheme,
  language,
  setLanguage,
  pendingUser,
  onCompleteAuth
}) {
  const t = TEXT[language] || TEXT.en;
  const activeLangObj = getLanguageByCode(language);

  const [stage, setStage] = useState(pendingUser ? 'onboarding' : 'landing');
  const [authMode, setAuthMode] = useState('signup');
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [activeUser, setActiveUser] = useState(pendingUser || null);
  const [authBusy, setAuthBusy] = useState(false);

  const [name, setName] = useState('');
  const [gender, setGender] = useState('Female');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('citizen');
  const [authError, setAuthError] = useState('');

  // Citizen onboarding fields
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [healthProblems, setHealthProblems] = useState([]);
  const [writtenProblem, setWrittenProblem] = useState('');
  const [initialMajorEvent, setInitialMajorEvent] = useState('');
  const [activityLevel, setActivityLevel] = useState('Light Walking');
  const [sosName, setSosName] = useState('');
  const [sosPhone, setSosPhone] = useState('');
  const [citizenSnapshot, setCitizenSnapshot] = useState(null);

  // Student onboarding fields
  const [college, setCollege] = useState('');
  const [courseYear, setCourseYear] = useState('MBBS Year 3–4');
  const [rollId, setRollId] = useState('');
  const [studentDept, setStudentDept] = useState('Gynecology & Obstetrics');

  // Doctor onboarding fields
  const [hospital, setHospital] = useState('');
  const [qualification, setQualification] = useState('MBBS · MD');
  const [doctorDept, setDoctorDept] = useState('Cardiology');
  const [regId, setRegId] = useState('');

  const liveBmi = computeBmiInfo(height, weight);
  const citizenChips = getHealthChipsForGender(activeUser?.gender || gender);

  const toggleHealthChip = (label) => {
    setHealthProblems((prev) =>
      prev.includes(label) ? prev.filter((c) => c !== label) : [...prev, label]
    );
  };

  const handleDemoBypass = (demoRole) => {
    const presets = {
      citizen: {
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
          language,
          sosName: 'Lakshmi (Family)',
          sosPhone: '9876543210'
        }
      },
      student: {
        name: 'Ananya R. (Demo Student)',
        email: 'demo.student@pulsex.local',
        password: 'demo',
        role: 'student',
        gender: 'Female',
        onboarded: true,
        profile: {
          college: 'Andhra Medical College',
          courseYear: 'MBBS Final Year',
          rollId: 'AMC-2026-214',
          specialty: 'Gynecology & Obstetrics',
          language,
          badge: 'pulseX Verified'
        }
      },
      doctor: {
        name: 'Dr. Rao (Demo Doctor)',
        email: 'demo.doctor@pulsex.local',
        password: 'demo',
        role: 'doctor',
        gender: 'Male',
        onboarded: true,
        profile: {
          hospital: 'Primary Health Centre (PHC)',
          qualification: 'MBBS · MD',
          specialty: 'Cardiology',
          regId: 'MC-DEMO-4582',
          language,
          badge: 'pulseX Verified'
        }
      }
    };

    const saved = upsertUser(presets[demoRole]);
    onCompleteAuth(saved, false);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);

    const cleanEmail = email.trim().toLowerCase();
    const generatedId = role === 'citizen' ? generateHealthId() : '';

    if (authMode === 'signup') {
      const apiRes = await postAuthEndpoint('/api/auth/signup', {
        name: name.trim() || 'pulseX Member',
        email: cleanEmail,
        password,
        role,
        gender,
        healthId: generatedId,
        profile: { language }
      });

      if (apiRes.reachable) {
        setAuthBusy(false);
        if (!apiRes.data.ok) {
          setAuthError(apiRes.data.error || 'Unable to sign up. Please check your details.');
          return;
        }
        const safeUser = upsertUser({ ...apiRes.data.user, password: '' });
        setActiveUser(safeUser);
        setStage('onboarding');
        return;
      }

      const users = getSavedUsers();
      if (users.some((u) => u.email === cleanEmail)) {
        setAuthBusy(false);
        setAuthError('This email is already registered offline. Please switch to Log In.');
        return;
      }
      const newUser = upsertUser({
        name: name.trim() || 'pulseX Member',
        email: cleanEmail,
        password,
        role,
        gender,
        healthId: generatedId,
        onboarded: false,
        profile: { language }
      });
      setAuthBusy(false);
      setActiveUser(newUser);
      setStage('onboarding');
    } else {
      const apiRes = await postAuthEndpoint('/api/auth/login', {
        email: cleanEmail,
        password
      });

      if (apiRes.reachable) {
        setAuthBusy(false);
        if (!apiRes.data.ok) {
          setAuthError(apiRes.data.error || 'Invalid email or password.');
          return;
        }
        const safeUser = upsertUser({ ...apiRes.data.user, password: '' });
        if (safeUser.onboarded) {
          onCompleteAuth(safeUser, false);
        } else {
          setActiveUser(safeUser);
          setStage('onboarding');
        }
        return;
      }

      const users = getSavedUsers();
      const found = users.find((u) => u.email === cleanEmail && u.password === password);
      setAuthBusy(false);
      if (!found) {
        setAuthError('Invalid email or password (or backend offline). Try again or use a 1-Click Demo button.');
        return;
      }
      if (found.onboarded) {
        onCompleteAuth(found, false);
      } else {
        setActiveUser(found);
        setStage('onboarding');
      }
    }
  };

  const syncUserProfileToBackend = async (updatedUser) => {
    const saved = upsertUser(updatedUser);
    await postAuthEndpoint('/api/auth/profile', {
      email: saved.email,
      onboarded: saved.onboarded,
      healthId: saved.healthId,
      profile: saved.profile
    });
    return saved;
  };

  const quickFillCurrentOnboarding = () => {
    const currentRole = activeUser?.role || role;
    if (currentRole === 'citizen') {
      setAge('32');
      setHeight('162');
      setWeight('74');
      setHealthProblems(
        (activeUser?.gender || gender) === 'Female'
          ? ['Anemia / Low Iron Weakness', 'Period / PCOS Care']
          : ['High BP / Chest Discomfort', 'Diabetes / High Sugar']
      );
      setWrittenProblem('Mild tiredness in the evening and occasional headache.');
      setInitialMajorEvent('Thyroid / Blood Pressure Checkup at PHC');
      setActivityLevel('Light Walking');
      setSosName('Family Contact');
      setSosPhone('9876543210');
    } else if (currentRole === 'student') {
      setCollege('Andhra Medical College');
      setCourseYear('MBBS Year 3–4');
      setRollId('AMC-2026-109');
      setStudentDept('Gynecology & Obstetrics');
    } else {
      setHospital('Salur Primary Health Centre');
      setQualification('MBBS · MD');
      setDoctorDept('Gynecology & Obstetrics');
      setRegId('APMC-DEMO-8821');
    }
  };

  const handleCitizenAnalyze = async (e) => {
    e.preventDefault();
    const bmiData = computeBmiInfo(height, weight) || {
      bmi: 22.0,
      label: 'Healthy Weight',
      tone: 'good'
    };
    const numericAge = Number(age) || 30;
    const majorEvents = initialMajorEvent.trim()
      ? [
          {
            id: `maj-${Date.now()}`,
            date: new Date().toISOString().slice(0, 10),
            title: initialMajorEvent.trim(),
            notes: 'Recorded during initial intake'
          }
        ]
      : [];

    const assignedDept = detectDepartment(
      [...healthProblems, ...majorEvents.map((m) => m.title)],
      writtenProblem
    );
    const ageTrack =
      numericAge >= 60
        ? 'Senior (60+ Low-Impact Mobility & Balance)'
        : numericAge < 18
        ? 'Youth (Active Play & Posture)'
        : 'Adult (Daily Cardio & Strength)';

    const updatedUser = await syncUserProfileToBackend({
      ...activeUser,
      healthId: activeUser.healthId || generateHealthId(),
      onboarded: true,
      profile: {
        ...activeUser.profile,
        age: numericAge,
        height: Number(height),
        weight: Number(weight),
        bmi: bmiData.bmi,
        bmiLabel: bmiData.label,
        bmiTone: bmiData.tone,
        conditions: healthProblems.length ? healthProblems : ['None'],
        healthProblems,
        writtenProblem: writtenProblem.trim(),
        majorEvents,
        assignedDepartment: assignedDept,
        activityLevel,
        language,
        sosName: sosName.trim() || 'Family Emergency Contact',
        sosPhone: sosPhone.trim() || '108',
        ageTrack
      }
    });

    setActiveUser(updatedUser);

    const insights = [
      `Your pulseX Citizen Health ID is ${updatedUser.healthId} — its scannable barcode automatically encodes your basic intake and updates whenever you add major events or doctor remarks.`,
      bmiData.bmi >= 25
        ? `Your BMI is ${bmiData.bmi} (${bmiData.label}). Steady daily walking and balanced local portions can gently lower strain on joints, sugar, and BP.`
        : `Your BMI is ${bmiData.bmi} (${bmiData.label}). Keep up consistent daily movement and balanced nutrition.`,
      `Department Match: Based on your health details, your profile is tagged to "${assignedDept}" so matching specialists see it first.`,
      `Ready Inside App: Your "${ageTrack}" exercises, Indian rural diet, and minor injury AI upload are unlocked.`
    ];

    setCitizenSnapshot({ bmiData, insights, updatedUser });
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    const updatedUser = await syncUserProfileToBackend({
      ...activeUser,
      onboarded: true,
      profile: {
        college: college.trim(),
        courseYear,
        rollId: rollId.trim(),
        specialty: studentDept,
        language,
        badge: 'pulseX Verified'
      }
    });
    onCompleteAuth(updatedUser, false);
  };

  const handleDoctorSubmit = async (e) => {
    e.preventDefault();
    const updatedUser = await syncUserProfileToBackend({
      ...activeUser,
      onboarded: true,
      profile: {
        hospital: hospital.trim(),
        qualification,
        specialty: doctorDept,
        regId: regId.trim(),
        language,
        badge: 'pulseX Verified'
      }
    });
    onCompleteAuth(updatedUser, false);
  };

  const cycleTheme = () => {
    const themes = ['morning', 'afternoon', 'sunset', 'night'];
    const next = themes[(themes.indexOf(theme) + 1) % themes.length];
    setTheme(next);
  };

  return (
    <div>
      <nav className="pill-nav">
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}
          onClick={() => setStage('landing')}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              color: '#fff',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            <HeartPulse size={20} />
          </div>
          <div>
            <div className="aarogya-title" style={{ fontWeight: 800, fontSize: '1rem', lineHeight: 1.1 }}>
              pulseX
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{t.tagline}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-pill-ghost"
            onClick={() => setShowLangPicker((prev) => !prev)}
          >
            <Languages size={16} color="var(--accent)" />
            {activeLangObj.name} · {activeLangObj.native}
            <ChevronDown size={14} />
          </button>

          <button className="btn-pill-ghost" onClick={cycleTheme}>
            {theme === 'night' ? <Moon size={16} /> : <Sun size={16} />}
            {theme.charAt(0).toUpperCase() + theme.slice(1)}
          </button>

          <button
            className="btn-pill-ghost"
            onClick={() => {
              setAuthMode('login');
              setStage('auth');
            }}
          >
            {t.login}
          </button>

          <button
            className="btn-pill-primary"
            onClick={() => {
              setAuthMode('signup');
              setStage('auth');
            }}
          >
            {t.getStarted} <ArrowRight size={16} />
          </button>
        </div>
      </nav>

      {showLangPicker && (
        <div className="aarogya-lang-panel">
          <IndianLanguagePicker
            selectedCode={language}
            onChange={(code) => {
              setLanguage(code);
              setShowLangPicker(false);
            }}
          />
        </div>
      )}

      <div className="main-wrapper">
        {stage === 'landing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="bento-hero-grid">
              <div className="bento-card" style={{ background: 'var(--hero-surface)', padding: '2rem' }}>
                <span className="aarogya-pill">
                  <Sparkles size={14} /> {t.heroBadge}
                </span>
                <h1 style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.55rem)', lineHeight: 1.15, margin: '0.85rem 0' }}>
                  {t.heroTitle}
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '0.6rem' }}>
                  {t.heroDesc}
                </p>
                <p style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1.25rem' }}>
                  {activeLangObj.greeting}
                </p>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    className="btn-pill-primary"
                    onClick={() => {
                      setAuthMode('signup');
                      setStage('auth');
                    }}
                  >
                    {t.heroCta} <ArrowRight size={16} />
                  </button>
                  <button
                    className="btn-pill-ghost"
                    onClick={() => {
                      setAuthMode('login');
                      setStage('auth');
                    }}
                  >
                    {t.returningBtn}
                  </button>
                </div>
              </div>

              <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span className="aarogya-pill">
                    <Zap size={14} /> {t.demoBadge}
                  </span>
                  <h2 style={{ fontSize: '1.3rem', margin: '0.7rem 0 0.4rem' }}>{t.demoTitle}</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>{t.demoDesc}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '1rem' }}>
                  <button className="btn-pill-ghost" onClick={() => handleDemoBypass('citizen')}>
                    <User size={17} /> {t.demoCitizen}
                  </button>
                  <button className="btn-pill-ghost" onClick={() => handleDemoBypass('student')}>
                    <GraduationCap size={17} /> {t.demoStudent}
                  </button>
                  <button className="btn-pill-ghost" onClick={() => handleDemoBypass('doctor')}>
                    <Stethoscope size={17} /> {t.demoDoctor}
                  </button>
                </div>
              </div>
            </div>

            <div className="bento-3-col">
              <div className="bento-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <User size={20} color="var(--accent)" /> {t.card1Title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>{t.card1Desc}</p>
              </div>
              <div className="bento-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <GraduationCap size={20} color="var(--accent)" /> {t.card2Title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>{t.card2Desc}</p>
              </div>
              <div className="bento-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Stethoscope size={20} color="var(--accent)" /> {t.card3Title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>{t.card3Desc}</p>
              </div>
            </div>

            <div className="bento-card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', background: 'var(--accent-soft)' }}>
              <ShieldCheck size={24} color="var(--accent)" style={{ flexShrink: 0 }} />
              <p style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
                <strong>{t.privacyTitle}</strong> {t.privacyDesc}
              </p>
            </div>
          </div>
        )}

        {stage === 'auth' && (
          <div className="bento-card" style={{ maxWidth: 490, margin: '1rem auto' }}>
            <div className="aarogya-tabs">
              <button
                type="button"
                className={`aarogya-tab ${authMode === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('signup');
                  setAuthError('');
                }}
              >
                {t.signup}
              </button>
              <button
                type="button"
                className={`aarogya-tab ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
              >
                {t.login}
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="aarogya-form">
              {authMode === 'signup' && (
                <>
                  <label className="aarogya-label">
                    Full Name
                    <input
                      className="aarogya-input"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Priya Sharma"
                    />
                  </label>

                  <div className="bento-2-col">
                    <label className="aarogya-label">
                      Gender
                      <select
                        className="aarogya-input"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other / Prefer not to say">Other / Prefer not to say</option>
                      </select>
                    </label>

                    <label className="aarogya-label">
                      Choose Your Role
                      <select
                        className="aarogya-input"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                      >
                        <option value="citizen">Citizen / Family Member</option>
                        <option value="student">Medical / Nursing Student</option>
                        <option value="doctor">Doctor / PHC Officer</option>
                      </select>
                    </label>
                  </div>
                </>
              )}

              <label className="aarogya-label">
                Email Address
                <input
                  className="aarogya-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>

              <label className="aarogya-label">
                Password (Salted & Encrypted on Server)
                <input
                  className="aarogya-input"
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 4 characters"
                />
              </label>

              {authError && (
                <p style={{ color: '#ef4444', fontSize: '0.86rem', fontWeight: 600 }}>{authError}</p>
              )}

              <button
                type="submit"
                className="btn-pill-primary"
                disabled={authBusy}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {authBusy
                  ? 'Verifying Credentials...'
                  : authMode === 'signup'
                  ? 'Continue to Role Setup'
                  : 'Log In to pulseX'}
                <ArrowRight size={16} />
              </button>
            </form>

            <div style={{ textAlign: 'center', margin: '1rem 0 0.5rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Or skip straight to a demo workspace
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn-pill-ghost" onClick={() => handleDemoBypass('citizen')}>Citizen Demo</button>
              <button className="btn-pill-ghost" onClick={() => handleDemoBypass('student')}>Student Demo</button>
              <button className="btn-pill-ghost" onClick={() => handleDemoBypass('doctor')}>Doctor Demo</button>
            </div>
          </div>
        )}

        {stage === 'onboarding' && activeUser && (
          <div className="bento-card" style={{ maxWidth: 880, margin: '0.5rem auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <div>
                <span className="aarogya-pill">
                  Step 2 of 2 · {activeUser.role.toUpperCase()} ONBOARDING ({activeUser.gender})
                </span>
                <h2 style={{ marginTop: '0.5rem' }}>
                  {activeUser.role === 'citizen'
                    ? 'Health Intake, Common Problems & pulseX Health ID'
                    : activeUser.role === 'student'
                    ? 'Privacy-Safe Student Verification & Medical Department'
                    : 'Privacy-Safe Doctor Verification & Medical Specialty'}
                </h2>
              </div>
              <button className="btn-pill-ghost" onClick={quickFillCurrentOnboarding}>
                <Zap size={16} /> Auto-Fill Demo Data
              </button>
            </div>

            {activeUser.role === 'citizen' && (
              <>
                <form onSubmit={handleCitizenAnalyze} className="aarogya-form">
                  <div className="bento-3-col">
                    <label className="aarogya-label">
                      Age (years)
                      <input className="aarogya-input" type="number" min="5" max="110" required value={age} onChange={(e) => setAge(e.target.value)} placeholder="e.g., 34" />
                    </label>
                    <label className="aarogya-label">
                      Height (cm)
                      <input className="aarogya-input" type="number" min="80" max="240" required value={height} onChange={(e) => setHeight(e.target.value)} placeholder="e.g., 165" />
                    </label>
                    <label className="aarogya-label">
                      Weight (kg)
                      <input className="aarogya-input" type="number" min="15" max="250" step="0.1" required value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g., 72" />
                    </label>
                  </div>

                  <div className="aarogya-info-box">
                    <Activity size={18} color="var(--accent)" />
                    {liveBmi ? (
                      <span>
                        Live BMI Estimate: <strong>{liveBmi.bmi}</strong> —{' '}
                        <strong style={{ color: liveBmi.tone === 'danger' ? '#ef4444' : liveBmi.tone === 'warn' ? '#f59e0b' : '#10b981' }}>
                          {liveBmi.label}
                        </strong>
                      </span>
                    ) : (
                      <span>Enter height and weight above to auto-calculate BMI.</span>
                    )}
                  </div>

                  <div>
                    <div className="aarogya-label" style={{ marginBottom: '0.45rem' }}>
                      Fast Select: Common Indian Health Concerns{' '}
                      {activeUser.gender === 'Female' && '(Women’s Care Highlighted First)'}
                    </div>
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      {citizenChips.map((chip) => {
                        const selected = healthProblems.includes(chip.label);
                        return (
                          <button
                            key={chip.label}
                            type="button"
                            className={`aarogya-chip ${selected ? 'selected' : ''}`}
                            onClick={() => toggleHealthChip(chip.label)}
                          >
                            {selected ? '✓ ' : ''}
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="aarogya-label">
                    Past Major Surgery / Hospitalization / Chronic Diagnosis (Optional — Encoded in Barcode)
                    <input
                      className="aarogya-input"
                      type="text"
                      value={initialMajorEvent}
                      onChange={(e) => setInitialMajorEvent(e.target.value)}
                      placeholder="e.g., Heart Stent (2024) / C-Section / Drug Allergy"
                    />
                  </label>

                  <label className="aarogya-label">
                    Write Your Health Problem / Symptoms / Current Medicines (Optional)
                    <textarea
                      className="aarogya-input"
                      rows={3}
                      value={writtenProblem}
                      onChange={(e) => setWrittenProblem(e.target.value)}
                      placeholder="Write any symptoms, duration, or medicines in your own words..."
                    />
                  </label>

                  <div className="bento-2-col">
                    <label className="aarogya-label">
                      Daily Activity Level
                      <select className="aarogya-input" value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)}>
                        <option value="Mostly Sitting">Mostly Sitting</option>
                        <option value="Light Walking">Light Walking</option>
                        <option value="Active / Farm Work">Active / Farm Work</option>
                      </select>
                    </label>
                    <label className="aarogya-label">
                      SOS Family Phone Number
                      <input
                        className="aarogya-input"
                        type="tel"
                        value={sosPhone}
                        onChange={(e) => {
                          setSosPhone(e.target.value);
                          if (!sosName) setSosName('Family Contact');
                        }}
                        placeholder="e.g., 9876543210"
                      />
                    </label>
                  </div>

                  <IndianLanguagePicker selectedCode={language} onChange={(code) => setLanguage(code)} />

                  <button type="submit" className="btn-pill-primary">
                    <Sparkles size={16} /> Generate pulseX Health ID & Run AI Analysis
                  </button>
                </form>

                {citizenSnapshot && (
                  <div className="bento-card" style={{ marginTop: '1.25rem', borderColor: 'var(--accent)', background: 'var(--accent-soft)' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem' }}>
                      {citizenSnapshot.bmiData.tone === 'good' ? (
                        <CheckCircle2 size={20} color="#10b981" />
                      ) : (
                        <AlertTriangle size={20} color="#f59e0b" />
                      )}
                      Instant pulseX Wellness & Health ID Snapshot
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {citizenSnapshot.insights.map((line, i) => (
                        <p key={i} style={{ fontSize: '0.92rem', lineHeight: 1.55 }}>• {line}</p>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                      <button className="btn-pill-primary" onClick={() => onCompleteAuth(citizenSnapshot.updatedUser, true)}>
                        Open Age-Based Exercises & Diet <ArrowRight size={16} />
                      </button>
                      <button className="btn-pill-ghost" onClick={() => onCompleteAuth(citizenSnapshot.updatedUser, false)}>
                        Enter Full Citizen World
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {activeUser.role === 'student' && (
              <form onSubmit={handleStudentSubmit} className="aarogya-form">
                <div className="bento-2-col">
                  <label className="aarogya-label">
                    Medical College / Teaching Hospital
                    <input className="aarogya-input" type="text" required value={college} onChange={(e) => setCollege(e.target.value)} placeholder="e.g., Andhra Medical College" />
                  </label>
                  <label className="aarogya-label">
                    Course & Year
                    <select className="aarogya-input" value={courseYear} onChange={(e) => setCourseYear(e.target.value)}>
                      <option>MBBS Year 1–2</option>
                      <option>MBBS Year 3–4</option>
                      <option>Medical Intern</option>
                      <option>B.Sc Nursing</option>
                      <option>Allied Health Sciences</option>
                    </select>
                  </label>
                  <label className="aarogya-label">
                    Medical Department / Specialty Track
                    <select className="aarogya-input" value={studentDept} onChange={(e) => setStudentDept(e.target.value)}>
                      {MEDICAL_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </label>
                  <label className="aarogya-label">
                    Student Roll / College ID
                    <input className="aarogya-input" type="text" required value={rollId} onChange={(e) => setRollId(e.target.value)} placeholder="e.g., AMC-2026-104" />
                  </label>
                </div>

                <button type="submit" className="btn-pill-primary">
                  Enter Student World ({studentDept}) <ArrowRight size={16} />
                </button>
              </form>
            )}

            {activeUser.role === 'doctor' && (
              <form onSubmit={handleDoctorSubmit} className="aarogya-form">
                <div className="bento-2-col">
                  <label className="aarogya-label">
                    PHC / Hospital Name
                    <input className="aarogya-input" type="text" required value={hospital} onChange={(e) => setHospital(e.target.value)} placeholder="e.g., Salur Primary Health Centre" />
                  </label>
                  <label className="aarogya-label">
                    Medical Department / Specialty
                    <select className="aarogya-input" value={doctorDept} onChange={(e) => setDoctorDept(e.target.value)}>
                      {MEDICAL_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </label>
                  <label className="aarogya-label">
                    Qualification
                    <select className="aarogya-input" value={qualification} onChange={(e) => setQualification(e.target.value)}>
                      <option>MBBS · PHC Medical Officer</option>
                      <option>MBBS · MD</option>
                      <option>MBBS · MS</option>
                      <option>MBBS · DGO / Specialist</option>
                    </select>
                  </label>
                  <label className="aarogya-label">
                    Medical Council / Hospital Registration ID
                    <input className="aarogya-input" type="text" required value={regId} onChange={(e) => setRegId(e.target.value)} placeholder="e.g., APMC-DEMO-4582" />
                  </label>
                </div>

                <button type="submit" className="btn-pill-primary">
                  Enter Doctor World ({doctorDept}) <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}