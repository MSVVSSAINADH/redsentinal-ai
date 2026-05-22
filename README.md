# RedSentinel AI

![Awareness Dashboard](docs/screenshots/01_awareness_dashboard.png)

> **Adaptive Password & Social Engineering Simulator**  
> *An AI-driven cybersecurity awareness and threat simulation platform powered by machine learning.*

---

## ⚠️ Ethical Disclaimer

This platform is built **exclusively for controlled security awareness training**. All simulations are sandboxed. No real attacks are performed against external systems. Use only in authorized, educational environments.

---

## Overview

**RedSentinel AI** is an AI-driven cybersecurity awareness and threat simulation platform powered by machine learning. It simulates real-world attack techniques — password cracking and social engineering — in a fully sandboxed environment, helping users understand cyber threats and build practical defensive instincts.

The platform addresses **Problem Statement #12: Offensive AI – Adaptive Password & Social Engineering Simulator** from the Learnathon initiative.

| Input | Output |
|---|---|
| Password hashes (MD5, SHA-256, Bcrypt) | Cracked passwords + risk severity scores |
| Email / chat messages | Phishing risk scores + threat indicators |
| User behavior history | ML-based susceptibility predictions |

---

## Screenshots

### 📊 Awareness Dashboard
![Awareness Dashboard](docs/screenshots/01_awareness_dashboard.png)
> Live session metrics — attack success rate, user risk trend, AI susceptibility, and model accuracy. Quick-launch cards for all training modules.

---

### 🔐 Attack Simulation
![Attack Simulation](docs/screenshots/02_attack_simulation.png)
> Password cracked in 0.004s with a dictionary attack. Results show risk severity (Critical), estimated real-world crack time, and a live terminal log of the attack process.

---

### 🎣 Phishing Simulation — Training Mode
![Phishing Simulation](docs/screenshots/03_phishing_simulation.png)
> Users are shown real and safe emails and must classify them. Score tracker updates in real time. Detailed feedback and indicator explanations shown after each decision.

---

### 🤖 ML Intelligence — Email Generator & Analysis
![ML Intelligence](docs/screenshots/04_ml_intelligence.png)
> AI-generated phishing email (HR persona, Urgency tone) with NLP analysis scoring it 100/100 High Risk. Detected indicators include urgency triggers and suspicious link patterns.

---

### 💬 Chat Phishing Simulator
![Chat Phishing](docs/screenshots/05_chat_phishing.png)
> Scripted IT Support scam conversation. User shares an OTP code — the simulation flags the session as compromised with a "You were phished!" outcome and remediation advice.

---

### 📋 Awareness Report & Reporting
![Reporting](docs/screenshots/06_reporting.png)
> Personalized security profile with a score ring (70/100 — Needs Improvement), per-topic risk ratings, actionable remediation steps, and a general best practices checklist.

---

## Key Features

### 🔐 Password Attack Simulation Engine
- **Dictionary Attack** — wordlist-based cracking with Best64-style mutation rules (leet speak, capitalization, numeric appending)
- **Brute-Force Attack** — exhaustive character-space search with configurable length and charset bounds
- **Mask Attack** — Hashcat-style mask patterns (`?l?u?d?s?a`) for targeted space reduction
- **AI-Guided Attack** — intelligent, hint-driven guessing using name/year/keyword combinations, vowel stripping, and leet speak variations
- Outputs: cracked password, attempts count, time taken, estimated real-world crack time, detected password patterns, human predictability score

### 🤖 AI Behavior Learning (Scikit-Learn ML Models)
- **Password Strength Classifier** — classifies passwords as Low / Medium / High strength
- **User Risk Predictor** — identifies high-risk users based on their simulation history
- **Phishing Susceptibility Model** — predicts user likelihood of clicking phishing links
- **Crack Time Regressor** — estimates realistic time-to-crack using entropy and pattern analysis
- **Adaptive Engine** — dynamically scales attack sophistication based on real-time ML risk predictions

### 🎣 Social Engineering Simulation
- **Email Phishing Generator** — 3 target personas (HR, Finance, IT) × 3 emotional tones (Urgency, Friendly, Authority)
- **Phishing Training Mode** — mixed safe/phishing inbox items; users classify and receive scored feedback
- **Custom Content Analyzer** — paste any email or chat message for NLP-based threat scoring
- **Chat Phishing Simulator** — interactive scripted conversations: IT Support Scam, Prize/Lottery Scam, CEO Fraud
- Phishing Risk Score (0–100), detected indicators, and mitigation advice

### 📊 Awareness & Metrics Dashboard
- Live session statistics: attack success rate, user risk trend, AI susceptibility label
- Personalized Awareness Report with per-topic risk ratings and remediation recommendations
- Exportable PDF security profile
- ML model accuracy monitoring

---

## Architecture

```
redsentinel-ai/
├── backend/                   # FastAPI Python server
│   ├── app/
│   │   ├── api/
│   │   │   └── endpoints/
│   │   │       ├── password.py        # /api/password — attack endpoints
│   │   │       ├── social.py          # /api/social  — phishing endpoints
│   │   │       ├── awareness.py       # /api/awareness — report generation
│   │   │       ├── learning.py        # /api/learning — ML inference
│   │   │       └── stats.py           # /api/stats   — session metrics
│   │   └── core/
│   │       ├── attacks.py             # PasswordAttacker (dict/BF/mask/AI)
│   │       ├── social_eng.py          # SocialEngineer (email/chat)
│   │       ├── ml.py                  # MLService (4 Scikit-Learn models)
│   │       ├── adaptive_engine.py     # AdaptiveEngine (ML → attack params)
│   │       ├── password_patterns.py   # Pattern detector + predictability score
│   │       ├── chat_nlp.py            # NLP chat intent classifier
│   │       ├── model_monitor.py       # ML prediction logging
│   │       └── stats.py              # In-memory session stats
│   └── ml_models/
│       ├── password_model.pkl
│       ├── risk_model.pkl
│       ├── phishing_susceptibility_model.pkl
│       ├── crack_time_model.pkl
│       └── train_models.py            # Training script
│
└── frontend/                  # React + TypeScript + Vite
    └── src/
        ├── App.tsx                    # Layout, sidebar, routing
        └── pages/
            ├── Dashboard.tsx          # Live stats + module cards
            ├── PasswordAttack.tsx     # Attack config + terminal log + results
            ├── PhishingSim.tsx        # Training / Generator / Analyzer tabs
            ├── ChatPhishing.tsx       # Scripted chat simulation
            └── Report.tsx             # Awareness report + PDF export
```

---

## Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **FastAPI** | High-performance async REST API |
| **Scikit-Learn** | ML models — risk, strength, susceptibility, crack time |
| **Pandas / NumPy** | Feature engineering and data processing |
| **Passlib / Bcrypt / Hashlib** | Password hashing (MD5, SHA-256, Bcrypt) |
| **NLTK / spaCy** | NLP for chat intent classification |
| **Pydantic** | Request/response validation and serialization |
| **Joblib** | Model serialization and loading |

### Frontend
| Technology | Purpose |
|---|---|
| **React 19 + TypeScript** | Component-based UI |
| **Vite** | Fast development build tool |
| **Tailwind CSS v4** | Utility-first styling |
| **React Router v7** | Client-side routing |
| **Axios** | HTTP client for API calls |
| **Lucide React** | Icon system |
| **jsPDF + html-to-image** | PDF report export |

---

## Installation & Setup

### Prerequisites
- Python **3.10+**
- Node.js **v18+**

### 1 — Clone the Repository
```bash
git clone https://github.com/your-org/redsentinel-ai.git
cd redsentinel-ai
```

### 2 — Backend Setup
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env         # Windows
# cp .env.example .env         # macOS / Linux
# Edit .env if needed

# Train ML models (required on first run)
python ../ml_models/train_models.py

# Start the API server
uvicorn app.main:app --reload
```
Backend runs at: `http://localhost:8000`  
Interactive API docs: `http://localhost:8000/docs`

### 3 — Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```
Frontend runs at: `http://localhost:5173` (or next available port)

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/password/attack` | Run password cracking simulation |
| `POST` | `/api/social/generate` | Generate phishing email |
| `POST` | `/api/social/analyze` | Analyze email for phishing indicators |
| `GET` | `/api/social/email/simulation` | Load a training email (safe or phishing) |
| `POST` | `/api/social/chat/generate` | Generate a scripted chat scenario |
| `POST` | `/api/social/chat/analyze` | NLP analysis of a chat message |
| `POST` | `/api/awareness/generate` | Generate personalized awareness report |
| `GET` | `/api/stats/` | Fetch live session metrics |

---

## ML Models

All models are trained with Scikit-Learn and stored in `/ml_models/`.

| Model | Algorithm | Task |
|---|---|---|
| `password_model.pkl` | Random Forest | Password strength (Low/Medium/High) |
| `risk_model.pkl` | Logistic Regression | User risk classification (Low/High) |
| `phishing_susceptibility_model.pkl` | Gradient Boosting | Click-through susceptibility prediction |
| `crack_time_model.pkl` | Ridge Regression | Crack time factor estimation |

Run `python ml_models/train_models.py` to retrain all models from the synthetic dataset.

---

## How the Adaptive Engine Works

```
User Session Activity
        │
        ▼
  ML Risk Prediction  ──►  Low Risk   →  Shallow dict depth, basic mutations, BF max 4 chars
  (risk_model.pkl)    ──►  High Risk  →  Deep dict, heavy leet/combinator, BF max 8 chars
        │
        ▼
  Attack Parameters injected into → PasswordAttacker / SocialEngineer
```

The `AdaptiveEngine` class queries the ML service at runtime and dynamically configures attack intensity — ensuring simulations scale to match the user's demonstrated vulnerability profile.

---

## Running Tests

```bash
# From project root
pytest test_api.py         # API endpoint tests
pytest audit_tests.py      # Comprehensive audit suite
pytest test_advanced.py    # Advanced feature tests
pytest test_chat.py        # Chat NLP tests
```

---

## Comparison to Existing Tools

| Feature | RedSentinel AI | Hashcat | GoPhish |
|---|---|---|---|
| Password cracking | ✅ Sandboxed simulation | ✅ Raw compute | ❌ |
| AI-guided guessing | ✅ | ❌ | ❌ |
| Phishing simulation | ✅ | ❌ | ✅ Static templates |
| Chat / Vishing sim | ✅ | ❌ | ❌ |
| ML behavior learning | ✅ | ❌ | ❌ |
| Awareness training | ✅ Built-in | ❌ | ❌ |
| Adaptive difficulty | ✅ | ❌ | ❌ |

---

## Future Improvements

- [ ] Persistent user session storage (SQLite / PostgreSQL)
- [ ] Multi-user support with individual risk profiles
- [ ] Voice phishing (Vishing) audio scenario simulator
- [ ] Extended ML model retraining via in-app feedback loop
- [ ] OWASP-aligned scoring rubric for report cards
- [ ] Docker Compose deployment configuration

---

## License

This project is licensed for **educational and research use only**. Unauthorized use against systems without explicit permission is illegal and unethical.

---

*Built for Learnathon — Problem Statement #12 · RedSentinel AI v1.0*