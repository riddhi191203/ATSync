<img src="Frontend/public/favicon.svg" alt="ATSync logo" width="72" />

# ATSync AI

> AI-Powered Resume Analysis, ATS Optimization & Interview Preparation Platform

ATSync AI is a modern full-stack AI-powered career platform that helps users analyze resumes, improve ATS compatibility, identify missing skills, and prepare for interviews using advanced AI-generated insights.

The platform combines resume analysis, ATS scoring, interview preparation, and personalized learning roadmaps into a premium SaaS-style experience.

---

# 🌐 Live Deployment

## Frontend
🔗 https://at-sync.vercel.app

## Backend API
🔗 https://atsync.onrender.com

---

# ✨ Features

## 🧠 AI Resume Analysis
- Upload and analyze resumes using AI
- ATS compatibility scoring
- Resume-job matching insights
- Smart resume evaluation

## 📊 ATS Match Score
- AI-generated ATS score
- Resume compatibility analysis
- Match percentage visualization

## 🎯 Skill Gap Detection
- Detect missing technical skills
- Identify improvement areas
- Personalized recommendations

## 💼 AI Interview Preparation
- Technical interview questions
- Behavioral interview questions
- AI-generated model answers
- Personalized preparation roadmap

## 📄 PDF Resume Support
- Upload PDF resumes
- Automatic text extraction
- Resume parsing with AI

## 🗂️ Career Workspace
- Save resumes, keep versions and compare them line by line
- Track applications as a list, table or board, with follow-up dates
- Search remote jobs listed by Himalayas and save them to the tracker
- List your skills and see which ones job descriptions ask for
- Practise interview answers and get rubric-based feedback
- Ask the Career Copilot about your own records
- Show public GitHub repositories as a portfolio

## 🔐 Authentication System
- Secure JWT authentication
- Login & Register functionality
- Protected routes
- Persistent sessions

## 🤖 Telegram Bot
- Send a resume PDF and job description in chat and get the analysis back
- Fetch saved reports and tailored resumes with commands

## 🐳 Docker and CI
- One command starts MongoDB, the API and the web app
- GitHub Actions runs tests, lint, build and a Docker build

## 🎨 Interface
- Works from phone to desktop
- Light, dark and system themes
- Search or jump to any page with Ctrl K / Cmd K
- Respects the reduced motion setting

---

# 🛠️ Tech Stack

## Frontend
- React 19
- Vite
- React Router
- Tailwind CSS
- Axios
- Framer Motion
- Recharts
- Lucide icons
- Vitest and Playwright
- Vercel Analytics

## Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer

## AI & Utilities
- Google Gemini AI
- PDF Parse
- Puppeteer
- Zod Validation

---

# 🏗️ Repository Structure

```bash
ATSync/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── Frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

# 🐳 Run Everything With Docker

```bash
cp .env.example .env      # then fill in JWT_SECRET and GOOGLE_GENAI_API_KEY
docker compose up --build
```

Open **http://localhost:8080**. This starts MongoDB, the API (port 5000) and the web app (port 8080).

---

# ⚙️ Local Setup

## 📋 Prerequisites

Make sure you have installed:

- Node.js 22 (the version CI uses)
- npm 10+
- MongoDB Atlas or Local MongoDB

---

# 📦 Backend Setup

## Navigate to Backend

```bash
cd Backend
```

## Install Dependencies

```bash
npm install
```

## Create `.env`

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

GOOGLE_GENAI_API_KEY=your_google_genai_api_key

CLIENT_URL=http://localhost:5173

# Password reset emails (without these the link is printed in the server log)
BREVO_API_KEY=
EMAIL_FROM=

# Telegram bot (optional). BASE_URL must be a public https address.
TELEGRAM_BOT_TOKEN=
BASE_URL=

# Optional
# GEMINI_MODEL=gemini-2.5-flash
# AI_RATE_LIMIT=10
# AUTH_RATE_LIMIT=30
# TELEGRAM_AI_LIMIT=5
```

## Start Backend

```bash
npm run dev
```

Backend runs on:

```bash
http://localhost:5000
```

---

# 💻 Frontend Setup

## Navigate to Frontend

```bash
cd Frontend
```

## Install Dependencies

```bash
npm install
```

## Create `.env`

```env
VITE_API_URL=http://localhost:5000
```

## Start Frontend

```bash
npm run dev
```

Frontend runs on:

```bash
http://localhost:5173
```

---

# 🚀 Deployment Guide

---

# 🌐 Frontend Deployment (Vercel)

Frontend is deployed on:

🔗 https://at-sync.vercel.app

## Deploy Steps

### 1. Push Project to GitHub

```bash
git add .
git commit -m "Initial deployment"
git push
```

---

### 2. Open Vercel

https://vercel.com

---

### 3. Import GitHub Repository

Select your ATSync repository.

---

### 4. Configure Project

## Framework Preset

```txt
Vite
```

## Root Directory

```txt
Frontend
```

## Build Command

```bash
npm run build
```

## Output Directory

```txt
dist
```

---

### 5. Add Environment Variable

```env
VITE_API_URL=https://atsync.onrender.com
```

---

### 6. Deploy

Click:

```txt
Deploy
```

---

# ⚙️ Backend Deployment (Render)

Backend is deployed on:

🔗 https://atsync.onrender.com

## Deploy Steps

### 1. Open Render

https://render.com

---

### 2. Create Web Service

```txt
New + → Web Service
```

Connect your GitHub repository.

---

### 3. Configure Service

## Root Directory

```txt
Backend
```

## Runtime

```txt
Node
```

## Build Command

```bash
npm install
```

## Start Command

```bash
npm start
```

---

### 4. Add Environment Variables

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

GOOGLE_GENAI_API_KEY=your_google_genai_api_key

CLIENT_URL=https://at-sync.vercel.app

BASE_URL=https://atsync.onrender.com

BREVO_API_KEY=your_brevo_api_key

EMAIL_FROM=your_verified_sender@example.com

TELEGRAM_BOT_TOKEN=your_bot_token
```

---

### 5. Deploy Service

Click:

```txt
Create Web Service
```

---

# 🗄️ Database Setup (MongoDB Atlas)

## Create Free Cluster

https://www.mongodb.com/cloud/atlas

---

## Allow Network Access

```txt
0.0.0.0/0
```

---

## Create Database User

Save username and password.

---

## Get Connection String

```txt
Clusters → Connect → Drivers
```

Copy MongoDB URI into:

```env
MONGO_URI=
```

---

# 📜 Available Scripts

## Backend

### Start Backend with Nodemon

```bash
npm run dev
```

### Start Production Server

```bash
npm start
```

---

## Frontend

### Start Vite Dev Server

```bash
npm run dev
```

### Build Production App

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Lint Codebase

```bash
npm run lint
```

---

# 🔒 Security Features

- JWT Authentication
- Password Hashing using bcrypt
- Secure API Routes
- CORS Protection
- Protected Sessions

---

# 📸 Core Modules

## 🏠 Dashboard
- Resume upload
- Job description input
- AI analysis generation

## 📈 Match Score
- ATS score visualization
- Resume-job compatibility insights

## 🧠 Interview Preparation
- Technical interview questions
- Behavioral interview questions
- AI-generated answers

## 🛣️ Preparation Roadmap
- Personalized preparation plans
- Skill improvement tracking

---

# 🧠 Future Improvements

- AI Resume Builder
- Real-Time Mock Interviews
- Voice-Based Interview Simulation
- AI Career Recommendations
- LinkedIn Profile Analyzer
- Multi-language Resume Support

---

# 👨‍💻 Author

### Riddhi Jain

AI & Full Stack Developer

---

# ⭐ Support

If you like this project:

⭐ Star the repository  
🍴 Fork the project  
🚀 Contribute improvements

---

# ✅ Tests and CI

```bash
cd Backend && npm test        # 86 tests, no database or AI key needed
cd Frontend && npm run lint && npm run build
```

GitHub Actions (`.github/workflows/ci.yml`) runs the backend tests, the frontend lint and build, and a Docker build on every push and pull request.

---

# 🔐 Security and Reliability

- **Passwords:** 8-64 characters with upper and lower case, a number and a symbol. Checked in the form and again on the API.
- **Email:** validated and stored in lowercase, so `A@x.com` and `a@x.com` are one account.
- **Forgot password:** the reset link is emailed, valid for 15 minutes, and stops working once used. The API gives the same answer whether or not the email exists.
- **Rate limits:** 10 AI requests per user per hour and 30 sign-in attempts per 15 minutes (`AI_RATE_LIMIT`, `AUTH_RATE_LIMIT`).
- **Uploads:** PDF only, 5 MB, checked by file signature and not just file name.
- **AI failures:** Gemini calls are retried with a growing delay; if the service stays down the user sees a clear "try again" message (HTTP 503).
- **Ownership:** a resume PDF can only be generated from your own report.

---

# 🤖 Telegram Bot

1. Create a bot with [@BotFather](https://t.me/BotFather) and copy the token into `TELEGRAM_BOT_TOKEN`.
2. **Local development:** nothing else to do, the bot polls Telegram.
3. **Production:** set `BASE_URL` to the public https address of the API; the bot registers its webhook on start, protected by a secret header.

Commands: `/analyze` (upload a resume and a job description), `/report <id>`, `/resume <id>`. Each person gets 5 AI requests per hour.

# ✉️ Password Reset Emails

Set `BREVO_API_KEY` and `EMAIL_FROM` (a sender address verified in [Brevo](https://www.brevo.com); the free plan works). Without them the reset link is only printed in the server log, never returned to the browser.

---

# 📜 License

This project is licensed under the ISC License.

---

# 🔥 ATSync AI

> Build Smarter Careers with AI
