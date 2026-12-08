# PR-Pulse

PR-Pulse is a full-stack pull request audit workspace. It fetches a public GitHub PR diff, runs deterministic static checks, asks Gemini to identify semantic issues, and presents the results as a searchable report.

## Features

- Static security and code-quality checks
- Gemini semantic AI review
- Health score, issue metrics, charts, filters, and audit history
- Markdown, JSON, and print exports
- Redis or in-memory review caching
- SQLite database by default, with PostgreSQL support

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Recharts
- Backend: FastAPI, SQLAlchemy, HTTPX
- AI: Google Gemini

## Prerequisites

- Python 3.10+
- Node.js 18+
- A Google Gemini API key

## Setup

### 1. Configure the backend

Create `Backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
GITHUB_TOKEN=your_optional_github_token
DATABASE_URL=sqlite:///./pr_pulse.db
REDIS_URL=
```

Install and start the API:

```powershell
cd Backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

The API runs at `http://localhost:8000`.

### 2. Start the frontend

Open another terminal:

```powershell
cd Frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

To use a different backend URL, create `Frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

For deployment, set `VITE_API_URL` in the frontend host to the public backend URL. In the backend host, set `CORS_ORIGINS` to a comma-separated list of allowed frontend origins, for example:

```env
CORS_ORIGINS=https://pr-pulse-two.vercel.app
```

Redeploy both services after changing environment variables.

## Usage

Enter a public GitHub pull request URL, for example:

```text
https://github.com/owner/repository/pull/123
```

Then run the audit. The report includes a health score, issue details, suggested fixes, and recent audit history.

## Checks

```powershell
cd Frontend
npm run lint
npm run build
```

## API

- `POST /api/review` — analyze a pull request
- `GET /api/history` — get recent audit history
