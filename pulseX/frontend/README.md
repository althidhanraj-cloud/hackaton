# PulseX – Smart Healthcare & Connected Care Platform

**Heal. Learn. Care.**

PulseX is a smart healthcare platform designed to make basic healthcare support, health information and medical collaboration more accessible, especially for rural and underserved communities.

It connects three important groups — citizens, medical students and doctors — through one digital healthcare ecosystem.

Our goal is to support early health awareness, improve access to basic healthcare guidance and encourage supervised medical learning.

---

## 1. The Problem

Many rural and underserved communities face challenges such as:

- Limited access to doctors and healthcare facilities.
- Difficulty understanding medical reports and medicine information.
- Poor awareness of food-related health risks.
- Delayed attention to minor injuries and health warning signs.
- Limited opportunities for practical medical learning and collaboration.

PulseX aims to address these challenges through a connected digital platform.

## 2. Our Solution

PulseX provides a shared healthcare environment with three user roles:

### Citizen
- Create a personal health profile and Health ID.
- Maintain health records, vitals and medical reports.
- Manage medicine and health reminders.
- Use AI-assisted health guidance and scanning features.
- Access family health profiles.
- Get emergency support information.
- Receive health guidance in supported Indian languages.

### Medical Student
- Access medical learning and case-based activities.
- Study practical healthcare situations.
- Prepare structured case observations.
- Submit cases for supervising doctor review.
- Use AI-assisted learning support.

### Doctor
- Review submitted medical student cases.
- Approve cases or request additional information.
- Access relevant case information for review.
- Support supervised medical learning and collaboration.

## 3. Key Features

### AI Health Assistant
- Provides basic health information and guidance.
- Uses linked patient health information as context.
- Supports image-based health questions.
- Uses Google Gemini through the backend when configured.
- Includes an offline safety guidance mechanism.

### Smart Health Scanner
- Supports image-based scanning and questions about minor injuries, medicine strips and medical reports.
- Provides understandable health information.
- Can share relevant injury cases with the care team.

### Food Safety & Nutrition Scanner
- Supports barcode lookup through Open Food Facts.
- Identifies selected nutrition-related warning signs.
- Uses AI-assisted food image and nutrition analysis.
- Considers reported health conditions when providing food guidance.

### Connected Health Records
- Maintains personal health information.
- Tracks vitals, reports and reminders.
- Supports separate health profiles for family members.
- Links relevant health information to the AI assistant.

### Emergency Support
- Provides emergency warning guidance.
- Directs users to call India's 108 ambulance service when an emergency is suspected.

### Multilingual Support
- Offers Indian language selection.
- Helps make healthcare information easier to understand.

### Offline Support
- Includes a local safety guidance engine.
- Stores records in a synchronization queue.
- Attempts to synchronize queued records when internet access returns.

## 4. How PulseX Works

1. A user creates an account and selects their role.
2. Citizens complete their health profile and receive a Health ID.
3. Users access relevant healthcare features.
4. The AI assistant uses available health context to provide relevant guidance.
5. Citizens can share suitable cases with medical students and doctors.
6. Medical students prepare structured case observations.
7. Doctors review submitted cases and provide feedback.
8. Supported health records can synchronize with the backend.

## 5. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19 |
| Build Tool | Vite |
| Backend | Python Flask |
| Database | SQLite |
| AI Integration | Google Gemini API |
| Styling & Animation | CSS, Framer Motion |
| Icons | Lucide React |
| Charts | Recharts |
| Food Information | Open Food Facts API |
| Health News | NewsData.io API |

## 6. System Architecture

PulseX follows a frontend-backend architecture.

**Frontend**
- React-based user interface.
- Citizen, student and doctor experiences.
- Health profile and record management.
- AI assistant and scanning interfaces.

**Backend**
- Flask API services.
- User authentication and profile endpoints.
- AI request processing.
- Food analysis.
- Health record synchronization.

**Database**
- SQLite database.
- User account information.
- Synchronized health records.

**AI Layer**
- Google Gemini cloud AI.
- Optional supported Chrome on-device AI.
- Local rule-based offline safety guidance.

## 7. AI and Safety Approach

PulseX uses a hybrid approach to provide healthcare information.

- Online AI: Uses Google Gemini through the Flask backend when configured.
- On-device AI: Attempts to use Chrome's LanguageModel API when available.
- Offline safety engine: Provides predefined safety guidance when the other options are unavailable.

PulseX is designed to support healthcare awareness and learning. It does not replace qualified doctors, professional diagnosis or emergency medical services.

## 8. Installation and Setup

### Requirements

- Node.js and npm.
- Python 3.10 or a compatible version.
- Git.
- Google Gemini API key (optional).
- NewsData API key (optional).

### Step 1: Clone the Repository

```bash
git clone https://github.com/althidhanraj-cloud/hackaton.git
```

### Step 2: Open the Frontend Folder

```bash
cd hackaton/pulseX/frontend
```

### Step 3: Install Frontend Dependencies

```bash
npm install
```

### Step 4: Set Up the Backend

Open another terminal:

```bash
cd hackaton/pulseX/frontend/backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install the required packages:

```bash
pip install -r requirements.txt
```

### Step 5: Configure Environment Variables

Create a `.env` file inside the backend folder:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
NEWSDATA_API_KEY=your_newsdata_api_key
```

Never upload this file to GitHub.

### Step 6: Configure the Frontend Backend URL

Create a `.env` file inside the frontend folder:

```env
VITE_BACKEND_URL=http://127.0.0.1:5000
```

### Step 7: Start the Backend

```bash
python app.py
```

### Step 8: Start the Frontend

In the frontend terminal:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 9. Future Improvements

- Integration with verified healthcare providers.
- More advanced multilingual voice assistance.
- Improved medical report interpretation.
- Secure cloud-based health record management.
- Better offline capabilities for low-connectivity areas.
- Integration with healthcare facilities and PHCs.
- Stronger privacy controls and patient consent management.

## 10. Project Vision

We believe healthcare information should be understandable and accessible to everyone.

PulseX brings citizens, medical students and doctors into one connected platform to support better healthcare awareness, collaboration and learning.

**PulseX – Heal. Learn. Care.**

---

*Disclaimer: PulseX is an educational and healthcare-support project. Its AI-generated information is not a substitute for professional medical advice, diagnosis or treatment.*