# Talk Like Elon

A React + Vite web interface backed by a FastAPI service that runs a quantized
GGUF language model locally with `llama-cpp-python`.

## Requirements

- Python 3.11+
- Node.js 18+ and npm
- Network access on the first backend start to download the configured GGUF model

## Setup

From the repository root, create a Python environment and install the backend
dependencies:

```bash
python -m venv .venv
```

Activate it and install requirements:

```bash
# Linux/macOS
source .venv/bin/activate

# Windows PowerShell
.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Install the frontend dependencies:

```bash
cd ui
npm install
cd ..
```

## Configure the model and system prompt

Defaults and environment-variable overrides are defined in
[`app/config.py`](app/config.py). Configure `HF_REPO_ID` and `GGUF_FILENAME` to
identify the public Hugging Face repository and GGUF model file. The default
`SYSTEM_PROMPT` asks for a direct, analytical, engineering-oriented simulation
and tells the model not to claim to be Elon Musk or present invented quotes as
authentic.

The system prompt is sent as a `system` message before each user's question.
Override it without editing source by setting the `SYSTEM_PROMPT` environment
variable. `N_CTX` and `N_THREADS` can also be set through the environment.

## Run the application

Run the backend and frontend in separate terminals from the repository root.
Both need to stay running for Q&A.

**Terminal 1 — FastAPI** (Linux/macOS):

```bash
./.venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Terminal 1 — FastAPI** (Windows PowerShell):

```powershell
.\.venv\Scripts\uvicorn.exe app.main:app --host 0.0.0.0 --port 8000
```

**Terminal 2 — Vite frontend:**

```bash
cd ui
npm run dev -- --host 0.0.0.0
```

Open the frontend URL printed by Vite (usually `http://localhost:5173`). In
development, Vite proxies `/api` requests to FastAPI at
`http://127.0.0.1:8000`; no separate browser API URL is needed when both
services run in the same environment. The backend loads the configured model
at startup, so the first start may take time.

## API

- `GET /health` — reports service and model metadata.
- `GET /docs` — interactive Swagger documentation.
- `POST /chat` — generates a response. Example request:

  ```json
  {
    "question": "Why colonize Mars?",
    "temperature": 0.7,
    "max_new_tokens": 160,
    "seed": 42
  }
  ```

  `seed` is optional. The response contains `answer` and `latency_ms`.

The UI submits to `/api/chat` during development; the Vite proxy forwards it to
the backend's `/chat` endpoint.

## Build the frontend

```bash
cd ui
npm run build
```
