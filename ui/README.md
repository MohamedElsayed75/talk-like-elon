# Talk Like Elon — Web UI

React + Vite frontend for the **Talk Like Elon** project, connecting to the FastAPI backend (`POST /chat`).

## Prerequisites

- Node.js 18+ (or 20+/24+) and `npm`
- Running FastAPI backend exposing `POST /chat` with CORS enabled for the frontend origin (e.g., `http://localhost:5173`)

## Setup & Run

1. Install dependencies from the `ui/` directory:

   ```bash
   cd ui
   npm install
   ```

2. The Vite dev server proxies `/api` requests to FastAPI at `http://127.0.0.1:8000`, so no API URL configuration is needed when both services run in the same environment. To override it:

   ```bash
   cp .env.example .env
   ```

   Set `VITE_API_BASE_URL` to the backend base URL, or change the fallback in `src/config.ts`.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open the local URL printed by Vite (typically `http://localhost:5173`).

## Production Build

```bash
cd ui
npm run build
npm run preview
```

## Backend API Contract

The UI sends `POST {API_BASE_URL}/chat` with JSON:

```json
{
  "question": "Why colonize Mars?",
  "temperature": 0.7,
  "max_new_tokens": 160,
  "seed": 42
}
```

(`seed` is omitted when left blank.)

Expected JSON response:

```json
{
  "answer": "...",
  "latency_ms": 412.5
}
```
