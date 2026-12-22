# InterviewMate AI

**Practice Smarter. Improve Continuously. Get Interview-Ready.**

InterviewMate AI is a full-stack interview preparation and evaluation web application powered by the Google Gemini API. Students, freshers, and professionals across multiple domains can generate role-specific interview questions, practice answering them one by one, receive honest AI evaluations with structured scoring and sample improved answers, and track real session history over time.

## Key Features

- **Multi-domain role selection:** Supports 5 career categories (Engineering & Technology, Management & Business, Commerce & Finance, Arts & Science, and Other Professional Roles) with 28 built-in roles plus a **Custom Job Role** option.
- **Customizable interview setup:** Choose experience level (`Fresher` to `5+ years`), interview type (`Technical`, `HR`, `Behavioural`, `Situational`, `Mixed Interview`), difficulty (`Beginner`, `Intermediate`, `Advanced`), question count (`5`, `10`, `15`, `20`, `30`, or a custom whole number from `1` to `30`), and optional focus skills.
- **Real Gemini question generation:** Server-side integration using `@google/genai` generates structured, domain-appropriate JSON question sets with approach hints.
- **Interactive practice workspace:** Answer one question at a time with progress tracking, jump navigation, automatic draft saving in `localStorage`, empty-answer validation, and confirmation before finishing early.
- **Real Gemini answer evaluation:** Evaluates submitted responses on Relevance, Technical Accuracy (or Reasoning & Judgment), Clarity, and Completeness—returning constructive strengths, missing points, actionable suggestions, and a sample improved answer.
- **Results & Progress tracking:** Aggregated performance report per session and a searchable, filterable history dashboard stored locally in the browser (zero fabricated demo metrics).
- **Responsive layout:** Optimized for mobile phones, tablets, laptops, and desktop displays.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide icons
- **Backend:** Node.js, Express 4, `@google/genai` (Interactions API)
- **Model:** `gemini-helium` (server-side only, structured JSON output)
- **Persistence:** Browser `localStorage` for draft answers and real completed session history (no login required)

## Project Structure

```
├── server.ts                  # Express server (Vite middleware in dev, static SPA in production)
├── server/
│   ├── gemini.ts              # Server-side @google/genai question generation & evaluation
│   └── validation.ts          # Request payload validation & sanitization
├── src/
│   ├── App.tsx                # Client routing, interview state, and API integration
│   ├── index.css              # Tailwind CSS v4 configuration & typography theme
│   ├── types/interview.ts     # Shared TypeScript interfaces
│   ├── data/roles.ts          # Career categories, roles, and score band helpers
│   ├── utils/
│   │   ├── api.ts             # Frontend API fetch wrapper with timeout & error handling
│   │   └── storage.ts         # localStorage session drafts & history helpers
│   ├── components/
│   │   ├── Navbar.tsx         # Responsive navigation bar & mobile drawer
│   │   ├── Footer.tsx         # Footer links & privacy summary
│   │   └── ScoreRing.tsx      # Accessible SVG score gauge
│   └── pages/
│       ├── HomePage.tsx       # Landing page
│       ├── SetupPage.tsx      # Interview configuration form
│       ├── PracticePage.tsx   # Question-by-question practice & live evaluation
│       ├── ResultsPage.tsx    # Completed interview report
│       ├── ProgressPage.tsx   # Session history dashboard & score trend chart
│       └── AboutPage.tsx      # Overview, rubric, and privacy notes
├── .env.example               # Required environment variable names (no real secrets)
├── .gitignore                 # Excludes node_modules, dist, logs, and .env files
└── package.json
```

## Running Locally

### Prerequisites

- Node.js 20 or higher
- A Google Gemini API key

### Setup

1. Clone this repository and install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example` and add your real Gemini API key:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` inside `.env`:
   ```env
   GEMINI_API_KEY="your_actual_gemini_api_key"
   ```

3. Start the full-stack development server (Express API + Vite frontend):
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

## Production Build & Running

```bash
npm run build
NODE_ENV=production npm start
```

The build outputs:
- Client bundle in `dist/`
- Bundled Express server in `dist/server.js`

The production server listens on `0.0.0.0:$PORT` (default `3000`), serves `/api/health`, `/api/interview/generate`, and `/api/interview/evaluate`, and serves `dist/index.html` as a fallback for SPA routes (`/setup`, `/practice`, `/results`, `/progress`, `/about`) so page refreshes never return 404 errors.

## Deployment (Google Cloud Run)

### Option A: Publish directly from Google AI Studio
Click **Publish** in the AI Studio toolbar (or use the publish action in chat) to deploy the full-stack app to Google Cloud Run with your configured `GEMINI_API_KEY` secret automatically attached.

### Option B: Deploy from GitHub / CLI to Cloud Run
```bash
gcloud run deploy interviewmate-ai \
  --source . \
  --region asia-northeast1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production \
  --set-secrets GEMINI_API_KEY=your-secret-name:latest
```
Ensure the build command is `npm run build` and start command is `npm start` (both configured in `package.json`).

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Server-side Google Gemini API key used by `server/gemini.ts`. Never prefixed with `VITE_` and never sent to the browser. |
| `PORT` | No | Server port (defaults to `3000`; automatically injected by Cloud Run). |
| `NODE_ENV` | No | Set to `production` when running the compiled bundle via `npm start`. |
| `APP_URL` | No | Public deployment URL injected by hosting platform. |

## API Endpoints

- `GET /api/health` — Returns service health and whether `GEMINI_API_KEY` is configured (boolean only, never returns the key).
- `POST /api/interview/generate` — Generates role-specific interview questions using Gemini structured JSON output.
- `POST /api/interview/evaluate` — Evaluates a candidate's answer using Gemini structured JSON output.

## GitHub Checklist

- `.gitignore` excludes `node_modules/`, `dist/`, `.env*` (keeping `.env.example`), and logs.
- No API keys or credentials are committed anywhere in source files.
- Never commit your local `.env` file.
