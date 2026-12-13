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

2. Configure the backend URL (optional — defaults to `http://localhost:8000`):

   ```bash
   cp .env.example .env
   ```

   Edit `ui/.env` to set `VITE_API_BASE_URL` (for example `http://localhost:8000`), or change the fallback directly in `src/config.ts`.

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
