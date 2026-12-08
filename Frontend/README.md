# PR·Pulse Intelligence Engine

A responsive pull request audit workspace built with React, Vite, Tailwind CSS v4, Recharts, and Lucide. It presents deterministic static checks alongside Gemini semantic review results from the FastAPI backend.

## Run locally

```sh
npm install
npm run dev
```

The frontend uses `http://localhost:8000` as its API base by default. To point it at another backend, set `VITE_API_URL` in a local `.env` file:

```env
VITE_API_URL=http://localhost:8000
```

The backend contract used by the app is:

- `POST /api/review` with `{ "pr_url": "...", "force_refresh": false }`
- `GET /api/history`

## Checks

```sh
npm run lint
npm run build
```

## Workspace features

- Live GitHub PR URL validation, clipboard paste, and keyboard focus shortcuts
- Health score, severity and category charts, issue search and filters, and split/unified fix views
- Markdown, JSON, and print exports
- Theme switching, architecture and static-rule reference, and recent audit history
