
# 🏏 Krikbuzz Live

### Every ball. Every moment. Powered by AI.

Krikbuzz Live is an interactive cricket score simulation and AI-powered commentary platform built with Next.js. Track every delivery, follow match updates, explore cricket insights, and interact with an AI Match Assistant — all through one modern dashboard.

🌐 **Live Demo:** https://krikbuzz-live-lilac.vercel.app/

---

## ✨ Features

- 🏏 **Live Scoreboard** – Track runs, wickets, overs and run rate.
- 🎯 **Ball-by-Ball Updates** – Automatic cricket delivery simulation.
- 🎙️ **AI Commentary** – Dynamic cricket commentary powered by Groq.
- 💬 **AI Match Assistant** – Ask questions about match statistics.
- 📊 **Recent Ball History** – View the latest six deliveries.
- 🔐 **Authentication** – User registration, login and JWT-based authentication.
- 👥 **Role Management** – Fan and admin roles.
- ⚡ **Automatic Updates** – Match updates at regular intervals.
- 🛡️ **Fallback Commentary** – Template commentary when AI is unavailable.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack framework |
| React | User interface |
| TypeScript | Application logic |
| Tailwind CSS | Styling |
| SQLite | Database |
| Groq API | AI commentary and assistant |
| JWT | Authentication |
| Vercel | Deployment |

---

## 📂 Project Structure

```text
krikbuzz-live/
├── app/
│   ├── page.tsx
│   ├── auth/
│   └── api/
│       ├── tick/
│       ├── ask/
│       └── auth/
│           ├── login/
│           └── register/
├── lib/
│   ├── ai.ts
│   ├── auth.ts
│   ├── db.ts
│   ├── seed.ts
│   └── simulator.ts
├── public/
├── .env.local
├── package.json
└── README.md
```

---

## 🚀 Getting Started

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

Create a `.env.local` file in the root directory:

```env
AI_API_KEY=your_groq_api_key
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=openai/gpt-oss-20b
```

Get your API key from [Groq Console](https://console.groq.com/keys).

**Important:** Never upload your API key or `.env.local` file to GitHub.

### 5. Run the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/tick` | POST | Generate the next simulated ball |
| `/api/ask` | POST | Ask questions about the match |
| `/api/auth/register` | POST | Register a new user |
| `/api/auth/login` | POST | Log in a user |

---

## 🧠 How It Works

1. The simulator generates a cricket delivery.
2. The match score and statistics are updated.
3. Groq AI generates commentary when available.
4. Template commentary provides a fallback.
5. The dashboard displays the latest match information.
6. The AI Match Assistant uses match context to answer questions.

---

## ☁️ Deployment

The application is deployed on [Vercel](https://vercel.com/).

To deploy your own version:

1. Push your code to GitHub.
2. Import the repository into Vercel.
3. Add the required environment variables.
4. Deploy your application.

---

## 🔮 Future Enhancements

- Real-time cricket data integration.
- Multiple live matches.
- Player statistics and scorecards.
- Match history and analytics.
- Live match notifications.
- Advanced AI cricket insights.

---

## 👩‍💻 Developer

**Durga Srujana Chintakula**

B.Tech – Computer Science and Engineering

- GitHub: [Durgasrujana57](https://github.com/Durgasrujana57)
- Live Project: [Krikbuzz Live](https://krikbuzz-live-lilac.vercel.app/)

---

<p align="center">
  🏏 <b>Krikbuzz Live</b>
  <br />
  Cricket meets AI. Every delivery tells a story.
</p>
