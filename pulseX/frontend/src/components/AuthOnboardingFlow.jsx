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

const USERS_KEY = 'aarogya_react_users_v1';

const TEXT = {
  en: {
    tagline: 'Heal · Learn · Care',
    login: 'Log In',
    signup: 'Sign Up',
    getStarted: 'Get Started',
    heroBadge: 'All-in-One Rural & Multilingual Health Platform',
    heroTitle: 'Healthcare, Village Vitals & Medical Learning — All Inside One Safe App',
    heroDesc:
      'Supports 22 Scheduled Indian Languages + English. Citizens get auto BMI checks, age-based exercises, local diet plans, and 108 SOS. Students practice on real rural cases under doctor supervision. Doctors get ASHA sync and a Clinical Co-Pilot.',
    heroCta: 'Get Started / Sign Up',
    returningBtn: 'Returning User? Log In',
    demoBadge: 'Instant Judge / Tester Mode',
    demoTitle: '1-Click Hackathon Demo Bypass',
    demoDesc:
      'Preview any role immediately without filling forms — jump straight into a ready workspace with its built-in AI Assistant.',
    demoCitizen: 'Demo Citizen World (Auto BMI + Diet + AI)',
    demoStudent: 'Demo Student World (Cases + Doubt AI)',
    demoDoctor: 'Demo Doctor World (Approvals + Co-Pilot)',
    card1Title: 'Citizen World + Wellness AI',
    card1Desc:
      'Auto BMI & obesity check, age-matched exercises, Indian rural diet ideas (Ragi, Dal, Greens), 22-language Citizen AI, and 108 SOS.',
    card2Title: 'Student World + Study AI',
    card2Desc:
      'Practice on real messy rural scenarios, submit non-prescriptive notes for doctor approval, and ask Study & Doubt AI.',
    card3Title: 'Doctor World + Clinical Co-Pilot',
    card3Desc:
      'Fast student approvals, offline ASHA vitals triage with red-flag highlights, packet checks, and patient-language notes.',
    privacyTitle: 'Privacy-Safe & Ethical Guardrails:',
    privacyDesc:
      'We never ask for sensitive government IDs or private documents. Clinical decisions and prescriptions always remain with verified doctors.',
    fullName: 'Full Name',
    chooseRole: 'Choose Your Role',
    email: 'Email Address',
    password: 'Password',
    continueSetup: 'Continue to Role Setup',
    loginWorld: 'Log In to My World',
    orSkip: 'Or skip straight to a demo workspace',
    autoFill: 'Auto-Fill Demo Data',
    runBmi: 'Run Instant AI Wellness & BMI Analysis',
    openExercises: 'Open Age-Based Exercises & Diet',
    enterCitizen: 'Enter Full Citizen World'
  },
  te: {
    tagline: 'ఆరోగ్యం · విద్య · సేవ',
    login: 'లాగిన్',
    signup: 'సైన్ అప్',
    getStarted: 'ప్రారంభించండి',
    heroBadge: '22 భారతీయ భాషలు — అన్నీ ఒకే ఆరోగ్య వేదిక',
    heroTitle: 'ఆరోగ్య సంరక్షణ, గ్రామ వైటల్స్ & వైద్య విద్య — అన్నీ ఒకే సురక్షిత యాప్‌లో',
    heroDesc:
      '22 భారతీయ భాషలు + ఇంగ్లీష్‌లో అందుబాటులో ఉంది. పౌరులకు ఆటో BMI పరీక్ష, వయసు ఆధారిత వ్యాయామాలు, స్థానిక ఆహారం మరియు 108 SOS. విద్యార్థులు డాక్టర్ల పర్యవేక్షణలో నేర్చుకోవచ్చు.',
    heroCta: 'సైన్ అప్ చేసి ప్రారంభించండి',
    returningBtn: 'ఇప్పటికే ఖాతా ఉందా? లాగిన్',
    demoBadge: 'తక్షణ హ్యాకథాన్ డెమో మోడ్',
    demoTitle: '1-క్లిక్ డెమో బైపాస్',
    demoDesc:
      'ఫారమ్‌లు నింపకుండానే ఏ రోల్ అయినా వెంటనే చూడండి — నేరుగా వర్క్‌స్పేస్ మరియు AI అసిస్టెంట్‌లోకి వెళ్ళండి.',
    demoCitizen: 'డెమో సిటిజన్ వరల్డ్ (ఆటో BMI + ఆహారం + AI)',
    demoStudent: 'డెమో స్టూడెంట్ వరల్డ్ (కేసులు + డౌట్ AI)',
    demoDoctor: 'డెమో డాక్టర్ వరల్డ్ (ఆమోదాలు + కో-పైలట్)',
    card1Title: 'సిటిజన్ వరల్డ్ + వెల్‌నెస్ AI',
    card1Desc:
      'ఆటో BMI పరీక్ష, వయసు ఆధారిత వ్యాయామాలు, రాగి-పప్పు-ఆకుకూరల ఆహార సూచనలు, AI అసిస్టెంట్ మరియు 108 SOS.',
    card2Title: 'స్టూడెంట్ వరల్డ్ + స్టడీ AI',
    card2Desc:
      'నిజమైన గ్రామీణ కేసులపై అభ్యాసం చేయండి, డాక్టర్ సమీక్షకు నోట్స్ పంపండి మరియు స్టడీ AI తో సందేహాలు తీర్చుకోండి.',
    card3Title: 'డాక్టర్ వరల్డ్ + క్లినికల్ కో-పైలట్',
    card3Desc:
      'విద్యార్థుల నోట్స్ ఆమోదించండి, ఆఫ్‌లైన్ ASHA వైటల్స్ రెడ్-ఫ్లాగ్స్ చూడండి మరియు రోగులకు సూచనలు రాయండి.',
    privacyTitle: 'గోప్యత & నైతిక భద్రత:',
    privacyDesc:
      'మేము ఎప్పుడూ సున్నితమైన ప్రభుత్వ ID లు అడగము. వైద్య నిర్ణయాలు ఎల్లప్పుడూ ధృవీకరించబడిన డాక్టర్ల వద్దే ఉంటాయి.',
    fullName: 'పూర్తి పేరు',
    chooseRole: 'మీ పాత్రను ఎంచుకోండి',
    email: 'ఇమెయిల్ చిరునామా',
    password: 'పాస్‌వర్డ్',
    continueSetup: 'ప్రొఫైల్ సెటప్‌కు వెళ్ళండి',
    loginWorld: 'నా వర్క్‌స్పేస్‌లోకి లాగిన్ అవ్వండి',
    orSkip: 'లేదా నేరుగా డెమో వర్క్‌స్పేస్ ప్రయత్నించండి',
    autoFill: 'డెమో డేటా ఆటో-ఫిల్',
    runBmi: 'తక్షణ AI ఆరోగ్య & BMI విశ్లేషణ చూడండి',
    openExercises: 'వయసు ఆధారిత వ్యాయామం & ఆహారం తెరవండి',
    enterCitizen: 'పూర్తి సిటిజన్ వరల్డ్‌లోకి వెళ్ళండి'
  },
  hi: {
    tagline: 'स्वास्थ्य · शिक्षा · सेवा',
    login: 'लॉग इन',
    signup: 'साइन अप',
    getStarted: 'शुरू करें',
    heroBadge: '22 भारतीय भाषाएँ — ऑल-इन-वन स्वास्थ्य प्लेटफॉर्म',
    heroTitle: 'स्वास्थ्य देखभाल, गाँव वाइटल्स और मेडिकल लर्निंग — सब एक सुरक्षित ऐप में',
    heroDesc:
      '22 भारतीय भाषाओं + अंग्रेज़ी में उपलब्ध। नागरिकों को ऑटो BMI जांच, उम्र आधारित व्यायाम, देसी आहार और 108 SOS मिलता है। छात्र डॉक्टर की निगरानी में असली मामलों से सीखते हैं।',
    heroCta: 'शुरू करें / साइन अप',
    returningBtn: 'पहले से खाता है? लॉग इन',
    demoBadge: 'तुरंत जज / टेस्टर मोड',
    demoTitle: '1-क्लिक हैकाथॉन डेमो बायपास',
    demoDesc:
      'बिना फॉर्म भरे किसी भी रोल का तुरंत अनुभव करें — सीधे वर्कस्पेस और बिल्ट-इन AI असिस्टेंट में जाएँ।',
    demoCitizen: 'डेमो सिटीज़न वर्ल्ड (ऑटो BMI + आहार + AI)',
    demoStudent: 'डेमो स्टूडेंट वर्ल्ड (केस + डाउट AI)',
    demoDoctor: 'डेमो डॉक्टर वर्ल्ड (अप्रूवल + को-पायलट)',
    card1Title: 'सिटीज़न वर्ल्ड + वेलनेस AI',
    card1Desc:
      'ऑटो BMI जांच, उम्र के अनुसार व्यायाम, भारतीय ग्रामीण आहार (रागी, दाल, हरी सब्ज़ी), 22-भाषा AI और 108 SOS।',
    card2Title: 'स्टूडेंट वर्ल्ड + स्टडी AI',
    card2Desc:
      'असली ग्रामीण मामलों पर अभ्यास करें, डॉक्टर की समीक्षा के लिए नोट्स भेजें और स्टडी AI से शंकाएँ दूर करें।',
    card3Title: 'डॉक्टर वर्ल्ड + क्लिनिकल को-पायलट',
    card3Desc:
      'छात्रों के नोट्स मंजूर करें, ऑफ़लाइन ASHA वाइटल्स के रेड-फ्लैग देखें और मरीज़ की भाषा में सलाह तैयार करें।',
    privacyTitle: 'गोपनीयता और नैतिक सुरक्षा:',
    privacyDesc:
      'हम कभी भी संवेदनशील सरकारी ID या निजी दस्तावेज़ नहीं मांगते। अंतिम चिकित्सा निर्णय हमेशा प्रमाणित डॉक्टरों के पास रहते हैं।',
    fullName: 'पूरा नाम',
    chooseRole: 'अपनी भूमिका चुनें',
    email: 'ईमेल पता',
    password: 'पासवर्ड',
    continueSetup: 'रोल सेटअप पर आगे बढ़ें',
    loginWorld: 'अपने वर्कस्पेस में लॉग इन करें',
    orSkip: 'या सीधे डेमो वर्कस्पेस आज़माएँ',
    autoFill: 'डेमो डेटा ऑटो-फ़िल करें',
    runBmi: 'तुरंत AI स्वास्थ्य और BMI विश्लेषण चलाएँ',
    openExercises: 'उम्र आधारित व्यायाम व आहार खोलें',
    enterCitizen: 'पूरे सिटीज़न वर्ल्ड में जाएँ'
  }
};

const getSavedUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
};

const upsertUser = (user) => {
  const users = getSavedUsers();
  const idx = users.findIndex((u) => u.email === user.email);
  if (idx >= 0) users[idx] = user;
  else users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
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

  // Auth form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('citizen');
  const [authError, setAuthError] = useState('');

  // Citizen onboarding fields
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [conditions, setConditions] = useState([]);
  const [activityLevel, setActivityLevel] = useState('Light Walking');
  const [sosName, setSosName] = useState('');
  const [sosPhone, setSosPhone] = useState('');
  const [citizenSnapshot, setCitizenSnapshot] = useState(null);

  // Student onboarding fields (privacy-safe)
  const [college, setCollege] = useState('');
  const [courseYear, setCourseYear] = useState('MBBS Year 3–4');
  const [rollId, setRollId] = useState('');
  const [studentInterest, setStudentInterest] = useState('Community & Rural Health');

  // Doctor onboarding fields (privacy-safe)
  const [hospital, setHospital] = useState('');
  const [specialty, setSpecialty] = useState('MBBS · PHC Medical Officer');
  const [regId, setRegId] = useState('');

  const liveBmi = computeBmiInfo(height, weight);

  const toggleCondition = (cond) => {
    setConditions((prev) => {
      if (cond === 'None') return prev.includes('None') ? [] : ['None'];
      const cleaned = prev.filter((c) => c !== 'None');
      return cleaned.includes(cond)
        ? cleaned.filter((c) => c !== cond)
        : [...cleaned, cond];
    });
  };

  const handleDemoBypass = (demoRole) => {
    const presets = {
      citizen: {
        name: 'Ramesh (Demo Citizen)',
        email: 'demo.citizen@aarogya.local',
        password: 'demo',
        role: 'citizen',
        onboarded: true,
        profile: {
          age: 44,
          height: 168,
          weight: 85,
          bmi: 30.1,
          bmiLabel: 'Obese Range',
          bmiTone: 'danger',
          conditions: ['High BP', 'Diabetes / Sugar'],
          activityLevel: 'Light Walking',
          language,
          sosName: 'Lakshmi (Family)',
          sosPhone: '9876543210'
        }
      },
      student: {
        name: 'Ananya R. (Demo Student)',
        email: 'demo.student@aarogya.local',
        password: 'demo',
        role: 'student',
        onboarded: true,
        profile: {
          college: 'Andhra Medical College',
          courseYear: 'MBBS Final Year',
          rollId: 'AMC-2026-214',
          studentInterest: 'Community & Rural Health',
          language,
          badge: 'Demo Verified'
        }
      },
      doctor: {
        name: 'Dr. Rao (Demo Doctor)',
        email: 'demo.doctor@aarogya.local',
        password: 'demo',
        role: 'doctor',
        onboarded: true,
        profile: {
          hospital: 'Primary Health Centre (PHC)',
          specialty: 'MBBS · PHC Medical Officer',
          regId: 'MC-DEMO-4582',
          language,
          badge: 'Demo Verified'
        }
      }
    };

    const chosen = presets[demoRole];
    upsertUser(chosen);
    onCompleteAuth(chosen, false);
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    const cleanEmail = email.trim().toLowerCase();
    const users = getSavedUsers();

    if (authMode === 'signup') {
      if (users.some((u) => u.email === cleanEmail)) {
        setAuthError('This email is already registered. Please switch to Log In.');
        return;
      }
      const newUser = {
        name: name.trim() || 'AAROGYA Member',
        email: cleanEmail,
        password,
        role,
        onboarded: false,
        profile: { language }
      };
      upsertUser(newUser);
      setActiveUser(newUser);
      setStage('onboarding');
    } else {
      const found = users.find((u) => u.email === cleanEmail && u.password === password);
      if (!found) {
        setAuthError('Invalid email or password. Try again or use a 1-Click Demo button below.');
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

  const quickFillCurrentOnboarding = () => {
    const currentRole = activeUser?.role || role;
    if (currentRole === 'citizen') {
      setAge('46');
      setHeight('166');
      setWeight('84');
      setConditions(['High BP', 'Diabetes / Sugar']);
      setActivityLevel('Mostly Sitting');
      setSosName('Lakshmi (Family)');
      setSosPhone('9876543210');
    } else if (currentRole === 'student') {
      setCollege('Andhra Medical College');
      setCourseYear('MBBS Year 3–4');
      setRollId('AMC-2026-109');
      setStudentInterest('Community & Rural Health');
    } else {
      setHospital('Salur Primary Health Centre');
      setSpecialty('MBBS · PHC Medical Officer');
      setRegId('APMC-DEMO-8821');
    }
  };

  const handleCitizenAnalyze = (e) => {
    e.preventDefault();
    const bmiData = computeBmiInfo(height, weight) || {
      bmi: 22.0,
      label: 'Healthy Weight',
      tone: 'good'
    };
    const numericAge = Number(age) || 30;
    const pickedConditions = conditions.length ? conditions : ['None'];
    const ageTrack =
      numericAge >= 60
        ? 'Senior (60+ Low-Impact Mobility & Balance)'
        : numericAge < 18
        ? 'Youth (Active Play & Posture)'
        : 'Adult (Daily Cardio & Strength)';

    const updatedUser = {
      ...activeUser,
      onboarded: true,
      profile: {
        age: numericAge,
        height: Number(height),
        weight: Number(weight),
        bmi: bmiData.bmi,
        bmiLabel: bmiData.label,
        bmiTone: bmiData.tone,
        conditions: pickedConditions,
        activityLevel,
        language,
        sosName: sosName.trim() || 'Family Emergency Contact',
        sosPhone: sosPhone.trim() || '108',
        ageTrack
      }
    };

    upsertUser(updatedUser);
    setActiveUser(updatedUser);

    const insights = [];
    if (bmiData.bmi >= 25) {
      insights.push(
        `Your BMI is ${bmiData.bmi} (${bmiData.label}). Steady daily walking and balanced local portions can gently lower strain on joints, sugar, and blood pressure.`
      );
    } else if (bmiData.bmi < 18.5) {
      insights.push(
        `Your BMI is ${bmiData.bmi} (${bmiData.label}). Adding wholesome local staples like groundnuts, ragi malt, and dal supports steady strength.`
      );
    } else {
      insights.push(
        `Your BMI is ${bmiData.bmi} (${bmiData.label}). Solid baseline — daily movement will keep your stamina strong.`
      );
    }

    if (
      pickedConditions.includes('High BP') ||
      pickedConditions.includes('Diabetes / Sugar')
    ) {
      insights.push(
        `Vitals Watch-Out (${pickedConditions.join(' & ')}): Never skip prescribed tablets during fasting, limit salty pickles/packaged snacks, and walk 15–20 mins after meals.`
      );
    }

    insights.push(
      `Ready Inside App: Your "${ageTrack}" workout and rural diet plan are unlocked in ${activeLangObj.name} (${activeLangObj.native}).`
    );

    setCitizenSnapshot({ bmiData, insights, updatedUser });
  };

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    const updatedUser = {
      ...activeUser,
      onboarded: true,
      profile: {
        college: college.trim(),
        courseYear,
        rollId: rollId.trim(),
        studentInterest,
        language,
        badge: 'Demo Verified'
      }
    };
    upsertUser(updatedUser);
    onCompleteAuth(updatedUser, false);
  };

  const handleDoctorSubmit = (e) => {
    e.preventDefault();
    const updatedUser = {
      ...activeUser,
      onboarded: true,
      profile: {
        hospital: hospital.trim(),
        specialty,
        regId: regId.trim(),
        language,
        badge: 'Demo Verified'
      }
    };
    upsertUser(updatedUser);
    onCompleteAuth(updatedUser, false);
  };

  const cycleTheme = () => {
    const themes = ['morning', 'afternoon', 'sunset', 'night'];
    const next = themes[(themes.indexOf(theme) + 1) % themes.length];
    setTheme(next);
  };

  return (
    <div>
      {/* TOP PUBLIC PILL NAVBAR WITH 22-LANGUAGE CHANGER */}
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
              AAROGYA AI
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{t.tagline}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {/* VISIBLE 22-LANGUAGE CHANGER BUTTON */}
          <button
            type="button"
            className="btn-pill-ghost"
            onClick={() => setShowLangPicker((prev) => !prev)}
            title="Switch among 22 Indian Languages + English"
          >
            <Languages size={16} color="var(--accent)" />
            {activeLangObj.name} · {activeLangObj.native}
            <ChevronDown size={14} />
          </button>

          <button className="btn-pill-ghost" onClick={cycleTheme} title="Switch Theme">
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

      {/* EXPANDABLE 22-LANGUAGE PICKER DROPDOWN */}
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
        {/* STAGE 1: PUBLIC SHOWCASE LANDING PAGE */}
        {stage === 'landing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="bento-hero-grid">
              <div
                className="bento-card"
                style={{ background: 'var(--hero-surface)', padding: '2rem' }}
              >
                <span className="aarogya-pill">
                  <Sparkles size={14} /> {t.heroBadge}
                </span>
                <h1
                  style={{
                    fontSize: 'clamp(1.75rem, 3.2vw, 2.55rem)',
                    lineHeight: 1.15,
                    margin: '0.85rem 0'
                  }}
                >
                  {t.heroTitle}
                </h1>
                <p
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '1rem',
                    lineHeight: 1.6,
                    marginBottom: '0.6rem'
                  }}
                >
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

              {/* HACKATHON DEMO BYPASS CARD */}
              <div
                className="bento-card"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <span className="aarogya-pill">
                    <Zap size={14} /> {t.demoBadge}
                  </span>
                  <h2 style={{ fontSize: '1.3rem', margin: '0.7rem 0 0.4rem' }}>{t.demoTitle}</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                    {t.demoDesc}
                  </p>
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
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  {t.card1Desc}
                </p>
              </div>

              <div className="bento-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <GraduationCap size={20} color="var(--accent)" /> {t.card2Title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  {t.card2Desc}
                </p>
              </div>

              <div className="bento-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Stethoscope size={20} color="var(--accent)" /> {t.card3Title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  {t.card3Desc}
                </p>
              </div>
            </div>

            <div
              className="bento-card"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                background: 'var(--accent-soft)'
              }}
            >
              <ShieldCheck size={24} color="var(--accent)" style={{ flexShrink: 0 }} />
              <p style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
                <strong>{t.privacyTitle}</strong> {t.privacyDesc}
              </p>
            </div>
          </div>
        )}

        {/* STAGE 2: SIGN UP / LOG IN + ROLE SELECTION */}
        {stage === 'auth' && (
          <div className="bento-card" style={{ maxWidth: 480, margin: '1rem auto' }}>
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
                    {t.fullName}
                    <input
                      className="aarogya-input"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Ravi Kumar"
                    />
                  </label>

                  <label className="aarogya-label">
                    {t.chooseRole}
                    <select
                      className="aarogya-input"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="citizen">Citizen / Family Member</option>
                      <option value="student">Medical / Nursing Student</option>
                      <option value="doctor">Doctor / PHC Medical Officer</option>
                    </select>
                  </label>
                </>
              )}

              <label className="aarogya-label">
                {t.email}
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
                {t.password}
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
                <p style={{ color: '#ef4444', fontSize: '0.86rem', fontWeight: 600 }}>
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="btn-pill-primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: '0.4rem' }}
              >
                {authMode === 'signup' ? t.continueSetup : t.loginWorld}
                <ArrowRight size={16} />
              </button>
            </form>

            <div style={{ textAlign: 'center', margin: '1.1rem 0 0.6rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {t.orSkip}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn-pill-ghost" onClick={() => handleDemoBypass('citizen')}>
                Citizen Demo
              </button>
              <button className="btn-pill-ghost" onClick={() => handleDemoBypass('student')}>
                Student Demo
              </button>
              <button className="btn-pill-ghost" onClick={() => handleDemoBypass('doctor')}>
                Doctor Demo
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: ROLE-SPECIFIC PRIVACY-SAFE ONBOARDING */}
        {stage === 'onboarding' && activeUser && (
          <div className="bento-card" style={{ maxWidth: 860, margin: '0.5rem auto' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1rem',
                flexWrap: 'wrap',
                marginBottom: '1rem'
              }}
            >
              <div>
                <span className="aarogya-pill">
                  Step 2 of 2 · {activeUser.role.toUpperCase()} ONBOARDING
                </span>
                <h2 style={{ marginTop: '0.5rem' }}>
                  {activeUser.role === 'citizen'
                    ? 'Health Intake & Instant AI BMI Check'
                    : activeUser.role === 'student'
                    ? 'Privacy-Safe Student Verification'
                    : 'Privacy-Safe Doctor / PHC Verification'}
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  {activeUser.role === 'citizen'
                    ? 'We compute your BMI automatically and match built-in exercises & rural diet tips to your age.'
                    : 'No sensitive government IDs or private documents required — hackathon & privacy safe.'}
                </p>
              </div>
              <button className="btn-pill-ghost" onClick={quickFillCurrentOnboarding}>
                <Zap size={16} /> {t.autoFill}
              </button>
            </div>

            {/* 3A. CITIZEN ONBOARDING */}
            {activeUser.role === 'citizen' && (
              <>
                <form onSubmit={handleCitizenAnalyze} className="aarogya-form">
                  <div className="bento-3-col">
                    <label className="aarogya-label">
                      Age (years)
                      <input
                        className="aarogya-input"
                        type="number"
                        min="5"
                        max="110"
                        required
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="e.g., 42"
                      />
                    </label>
                    <label className="aarogya-label">
                      Height (cm)
                      <input
                        className="aarogya-input"
                        type="number"
                        min="80"
                        max="240"
                        required
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        placeholder="e.g., 168"
                      />
                    </label>
                    <label className="aarogya-label">
                      Weight (kg)
                      <input
                        className="aarogya-input"
                        type="number"
                        min="15"
                        max="250"
                        step="0.1"
                        required
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder="e.g., 82"
                      />
                    </label>
                  </div>

                  <div className="aarogya-info-box">
                    <Activity size={18} color="var(--accent)" />
                    {liveBmi ? (
                      <span>
                        Live BMI Estimate: <strong>{liveBmi.bmi}</strong> —{' '}
                        <strong
                          style={{
                            color:
                              liveBmi.tone === 'danger'
                                ? '#ef4444'
                                : liveBmi.tone === 'warn'
                                ? '#f59e0b'
                                : '#10b981'
                          }}
                        >
                          {liveBmi.label}
                        </strong>
                      </span>
                    ) : (
                      <span>Enter height and weight above to auto-calculate BMI.</span>
                    )}
                  </div>

                  <div>
                    <div className="aarogya-label" style={{ marginBottom: '0.45rem' }}>
                      Existing Conditions (select any)
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {['Diabetes / Sugar', 'High BP', 'Asthma', 'Heart Care', 'None'].map(
                        (cond) => (
                          <button
                            key={cond}
                            type="button"
                            className={`aarogya-chip ${conditions.includes(cond) ? 'selected' : ''}`}
                            onClick={() => toggleCondition(cond)}
                          >
                            {conditions.includes(cond) ? '✓ ' : ''}
                            {cond}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="bento-2-col">
                    <label className="aarogya-label">
                      Daily Activity Level
                      <select
                        className="aarogya-input"
                        value={activityLevel}
                        onChange={(e) => setActivityLevel(e.target.value)}
                      >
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

                  {/* EMBEDDED 22 INDIAN LANGUAGES PICKER */}
                  <IndianLanguagePicker
                    selectedCode={language}
                    onChange={(code) => setLanguage(code)}
                  />

                  <button type="submit" className="btn-pill-primary">
                    <Sparkles size={16} /> {t.runBmi}
                  </button>
                </form>

                {citizenSnapshot && (
                  <div
                    className="bento-card"
                    style={{
                      marginTop: '1.25rem',
                      borderColor: 'var(--accent)',
                      background: 'var(--accent-soft)'
                    }}
                  >
                    <h3
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.65rem'
                      }}
                    >
                      {citizenSnapshot.bmiData.tone === 'good' ? (
                        <CheckCircle2 size={20} color="#10b981" />
                      ) : (
                        <AlertTriangle size={20} color="#f59e0b" />
                      )}
                      Instant AI Wellness & BMI Snapshot
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {citizenSnapshot.insights.map((line, i) => (
                        <p key={i} style={{ fontSize: '0.92rem', lineHeight: 1.55 }}>
                          • {line}
                        </p>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                      <button
                        className="btn-pill-primary"
                        onClick={() => onCompleteAuth(citizenSnapshot.updatedUser, true)}
                      >
                        {t.openExercises} <ArrowRight size={16} />
                      </button>
                      <button
                        className="btn-pill-ghost"
                        onClick={() => onCompleteAuth(citizenSnapshot.updatedUser, false)}
                      >
                        {t.enterCitizen}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 3B. STUDENT ONBOARDING */}
            {activeUser.role === 'student' && (
              <form onSubmit={handleStudentSubmit} className="aarogya-form">
                <div className="bento-2-col">
                  <label className="aarogya-label">
                    Medical College / Teaching Hospital
                    <input
                      className="aarogya-input"
                      type="text"
                      required
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g., Andhra Medical College"
                    />
                  </label>
                  <label className="aarogya-label">
                    Course & Year
                    <select
                      className="aarogya-input"
                      value={courseYear}
                      onChange={(e) => setCourseYear(e.target.value)}
                    >
                      <option>MBBS Year 1–2</option>
                      <option>MBBS Year 3–4</option>
                      <option>Medical Intern</option>
                      <option>B.Sc Nursing</option>
                      <option>Allied Health Sciences</option>
                    </select>
                  </label>
                  <label className="aarogya-label">
                    Student Roll / College ID
                    <input
                      className="aarogya-input"
                      type="text"
                      required
                      value={rollId}
                      onChange={(e) => setRollId(e.target.value)}
                      placeholder="e.g., AMC-2026-104"
                    />
                  </label>
                  <label className="aarogya-label">
                    Primary Learning Interest
                    <select
                      className="aarogya-input"
                      value={studentInterest}
                      onChange={(e) => setStudentInterest(e.target.value)}
                    >
                      <option>Community & Rural Health</option>
                      <option>Internal Medicine</option>
                      <option>Pediatrics</option>
                      <option>Emergency Triage</option>
                    </select>
                  </label>
                </div>

                <button type="submit" className="btn-pill-primary">
                  Enter Student World (Demo Verified) <ArrowRight size={16} />
                </button>
              </form>
            )}

            {/* 3C. DOCTOR ONBOARDING */}
            {activeUser.role === 'doctor' && (
              <form onSubmit={handleDoctorSubmit} className="aarogya-form">
                <div className="bento-2-col">
                  <label className="aarogya-label">
                    PHC / Hospital Name
                    <input
                      className="aarogya-input"
                      type="text"
                      required
                      value={hospital}
                      onChange={(e) => setHospital(e.target.value)}
                      placeholder="e.g., Salur Primary Health Centre"
                    />
                  </label>
                  <label className="aarogya-label">
                    Qualification & Specialty
                    <select
                      className="aarogya-input"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                    >
                      <option>MBBS · PHC Medical Officer</option>
                      <option>MD · General Medicine</option>
                      <option>MD · Community Medicine</option>
                      <option>Pediatrics Specialist</option>
                    </select>
                  </label>
                  <label className="aarogya-label">
                    Medical Council / Hospital Registration ID
                    <input
                      className="aarogya-input"
                      type="text"
                      required
                      value={regId}
                      onChange={(e) => setRegId(e.target.value)}
                      placeholder="e.g., APMC-DEMO-4582"
                    />
                  </label>
                </div>

                <button type="submit" className="btn-pill-primary">
                  Enter Doctor World (Demo Verified) <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}