export const INDIAN_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', locale: 'en-IN', greeting: 'Namaste! How are you feeling today?' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', locale: 'hi-IN', greeting: 'नमस्ते! आज आपकी सेहत और दिनचर्या कैसी है?' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', locale: 'te-IN', greeting: 'నమస్కారం! ఈరోజు మీ ఆరోగ్యం ఎలా ఉంది?' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', locale: 'ta-IN', greeting: 'வணக்கம்! இன்று உங்கள் உடல்நலம் எப்படி உள்ளது?' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', locale: 'kn-IN', greeting: 'ನಮಸ್ಕಾರ! ಇಂದು ನಿಮ್ಮ ಆರೋಗ್ಯ ಹೇಗಿದೆ?' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', locale: 'ml-IN', greeting: 'നമസ്കാരം! ഇന്ന് നിങ്ങളുടെ ആരോഗ്യം എങ്ങനെയുണ്ട്?' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', locale: 'mr-IN', greeting: 'नमस्कार! आज तुमची तब्येत कशी आहे?' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', locale: 'bn-IN', greeting: 'নমস্কার! আজ আপনার শরীর কেমন আছে?' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', locale: 'gu-IN', greeting: 'નમસ્તે! આજે તમારી તબિયત કેવી છે?' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', locale: 'pa-IN', greeting: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਅੱਜ ਤੁਹਾਡੀ ਸਿਹਤ ਕਿਵੇਂ ਹੈ?' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', locale: 'or-IN', greeting: 'ନମସ୍କାର! ଆଜି ଆପଣଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ କିପରି ଅଛି?' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া', locale: 'as-IN', greeting: 'নমস্কাৰ! আজি আপোনাৰ স্বাস্থ্য কেনেকুৱা?' },
  { code: 'ur', name: 'Urdu', native: 'اردو', locale: 'ur-IN', greeting: 'آداب! آج آپ کی صحت کیسی ہے؟' },
  { code: 'kok', name: 'Konkani', native: 'कोंकणी', locale: 'kok-IN', greeting: 'नमस्कार! आज तुमची भलायकी कशी आसा?' },
  { code: 'mai', name: 'Maithili', native: 'मैथिली', locale: 'mai-IN', greeting: 'प्रणाम! आइ अहाँक स्वास्थ्य केहन अछि?' },
  { code: 'ne', name: 'Nepali', native: 'नेपाली', locale: 'ne-IN', greeting: 'नमस्ते! आज तपाईंको स्वास्थ्य कस्तो छ?' },
  { code: 'sd', name: 'Sindhi', native: 'سنڌي / सिन्धी', locale: 'sd-IN', greeting: 'نمستي! اڄ اوهان جي صحت ڪيئن آهي؟' },
  { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', locale: 'sa-IN', greeting: 'नमस्कारः! अद्य भवतः स्वास्थ्यं कथम् अस्ति?' },
  { code: 'doi', name: 'Dogri', native: 'डोगरी', locale: 'doi-IN', greeting: 'नमस्कार! अज्ज तुंदी सेहत कैसी ऐ?' },
  { code: 'ks', name: 'Kashmiri', native: 'کٲشُر / कॉशुर', locale: 'ks-IN', greeting: 'آداب! اَز چھُ توہُند صحت کِہ نُے؟' },
  { code: 'mni', name: 'Manipuri (Meitei)', native: 'মৈতৈলোন্', locale: 'mni-IN', greeting: 'খুরুমজরি! ঙসি নহাক্কী হকশেল করম্না লৈরি?' },
  { code: 'brx', name: 'Bodo', native: 'बड़ो', locale: 'brx-IN', greeting: 'खुलुमबाय! दिनै नोंनि बेराम माबादि दं?' },
  { code: 'sat', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', locale: 'sat-IN', greeting: 'ᱡᱚᱦᱟᱨ! ᱛᱮᱦᱮᱧ ᱟᱢᱟᱜ ᱦᱚᱲᱢᱚ ᱪᱮᱫ ᱞᱮᱠᱟ ᱢᱮᱱᱟᱜᱼᱟ?' }
];

export function getLanguageByCode(code) {
  return INDIAN_LANGUAGES.find((lang) => lang.code === code) || INDIAN_LANGUAGES[0];
}