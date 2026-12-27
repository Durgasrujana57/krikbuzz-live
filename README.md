
# 🏏 Krikbuzz Live

### Every ball. Every moment. Powered by AI.

Krikbuzz Live is an AI-powered cricket match simulation platform that brings the excitement of live cricket into an interactive dashboard. It combines automatic score updates, ball-by-ball commentary, AI-generated insights and secure user authentication in one full-stack application.

🌐 **Live Demo:** https://krikbuzz-live-lilac.vercel.app/

---

## ✨ Key Features

### 1. 🏏 Live Cricket Match Centre

- Live scoreboard displaying runs, wickets and overs.
- Dynamically calculated run rate.
- Live connection indicator with LIVE and RECONNECTING states.
- Automatic match simulation every 4 seconds.
- Server-authoritative match state to keep the frontend synchronized.
- Clearly labeled India vs Australia demo match.

### 2. 🎯 Ball-by-Ball Commentary

- Displays the latest 20 deliveries.
- Reverse chronological commentary timeline.
- Correct cricket ball numbering (1.1–1.6, 2.1–2.6).
- Last six balls displayed using color-coded chips.
- Special visual indicators for wickets, fours and sixes.
- Distinct timeline styling for different ball outcomes.

### 3. 🤖 AI-Powered Cricket Experience

**AI Commentary**
- Groq API integration through an OpenAI-compatible provider adapter.
- AI-generated commentary for selected deliveries.
- Template-based commentary fallback.
- Request timeout and error handling.
- AI/template source tagging.

**AI Match Assistant**
- Ask questions about the current match.
- Uses current match statistics and recent delivery history.
- Context-grounded responses.
- Quick-ask suggestions for score, run rate and last wicket.
- Honest fallback when AI is unavailable.

### 4. 🔐 User Authentication

- User registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Seven-day token expiration.
- Fan and admin roles.
- Duplicate account validation.
- Login and registration interface.
- Logout functionality.
- Admin account initialization using environment variables.

### 5. ⚡ Architecture and Reliability

- Full-stack Next.js application.
- Client-driven simulation loop for serverless compatibility.
- SQLite database using better-sqlite3.
- Server-side match state management.
- Cold-start initialization for demo data.
- Graceful AI failure handling.
- Runtime error logging.
- Configurable AI provider settings.
- Native SQLite dependency configuration for deployment.

---

## 🎲 Match Simulation Logic

The simulator generates delivery outcomes using weighted probabilities.

| Outcome | Probability |
|---|---:|
| Dot ball | 35% |
| 1 run | 30% |
| 2 runs | 12% |
| 4 runs | 12% |
| 6 runs | 6% |
| Wicket | 5% |

The backend calculates the match state and returns the updated score, wickets, overs and ball count.

---

## 🛠️ Technology Stack

| Technology | Usage |
|---|---|
| Next.js 16 | Full-stack framework |
| React | Interactive frontend |
| TypeScript | Type-safe application logic |
| Tailwind CSS | Responsive UI |
| SQLite | Match and user storage |
| better-sqlite3 | Database operations |
| Groq API | AI commentary and assistant |
| bcryptjs | Password hashing |
| JWT | Authentication |
| Vercel | Cloud deployment |

---

## 📂 Project Structure

```text
krikbuzz-live/
│
├── app/
│   ├── page.tsx
│   ├── auth/
│   └── api/
│       ├── tick/
│       │   └── route.ts
│       ├── ask/
│       │   └── route.ts
│       └── auth/
│           ├── login/
│           │   └── route.ts
│           └── register/
│               └── route.ts
│
├── lib/
│   ├── ai.ts
│   ├── auth.ts
│   ├── db.ts
│   ├── seed.ts
│   └── simulator.ts
│
├── public/
├── next.config.ts
├── package.json
├── tsconfig.json
├── .env.local
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Groq API key

### 1. Clone the repository

```bash
git clone https://github.com/Durgasrujana57/krikbuzz-live.git
```

### 2. Navigate to the project

```bash
cd krikbuzz-live
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the root directory.

```env
AI_API_KEY=your_groq_api_key
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=openai/gpt-oss-20b

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_password
```

Get your API key from [Groq Console](https://console.groq.com/keys).

**Security:** Never commit `.env.local` or expose API credentials in public repositories.

### 5. Start the development server

```bash
npm run dev
```

Open http://localhost:3000.

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/tick` | POST | Generates the next simulated delivery |
| `/api/ask` | POST | Answers cricket-related questions |
| `/api/auth/register` | POST | Creates a new user account |
| `/api/auth/login` | POST | Authenticates an existing user |

---

## 🧠 Engineering Decisions

### Client-Driven Simulation

The frontend requests a new delivery every four seconds. This avoids relying on background timers that may not persist between serverless function invocations.

### Hybrid AI Architecture

AI commentary is combined with deterministic templates. If the AI provider is unavailable, the match simulation and commentary can continue using fallback responses.

### Server-Authoritative Match State

The backend calculates and returns the updated match statistics, reducing inconsistencies between frontend and backend state.

### Demo-Scoped Database

The application uses in-memory SQLite for its demonstration environment. Data may reset when a new serverless instance starts. A persistent database is recommended for production-scale usage.

---

## ⚖️ Current Scope and Limitations

- Team-level match simulation rather than individual player scorecards.
- Public match dashboard for easy reviewer access.
- JWT authentication with fan and admin roles.
- In-memory SQLite intended for demonstration purposes.
- Client-driven polling instead of WebSocket or SSE updates.
- Simulated match data rather than an external live cricket data feed.

---

## 🔮 Future Enhancements

- Real-time cricket data integration.
- Individual batsman and bowler scorecards.
- Multiple simultaneous matches.
- Persistent cloud database integration.
- WebSocket-based live updates.
- Player performance analytics.
- Advanced AI match insights and predictions.

---

## 👩‍💻 Developer

**Durga Srujana Chintakula**

B.Tech – Computer Science and Engineering

- GitHub: [Durgasrujana57](https://github.com/Durgasrujana57)
- Live Application: [Krikbuzz Live](https://krikbuzz-live-lilac.vercel.app/)

---

<p align="center">
  🏏 <b>Krikbuzz Live</b>
  <br/>
  <i>Cricket meets AI. Every delivery tells a story.</i>
</p>
