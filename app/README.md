# Talk Like Elon — FastAPI Service

CPU-only FastAPI backend serving the quantized (`Q4_K_M`) **Talk Like Elon** GGUF model via `llama-cpp-python` and `huggingface_hub`.

## Prerequisites

- Python 3.11+ (or GitHub Codespaces using [`.devcontainer/devcontainer.json`](../.devcontainer/devcontainer.json))
- A public Hugging Face repository containing your fine-tuned `Q4_K_M` `.gguf` file

## Configuration

Set your Hugging Face model details and system prompt in [`app/config.py`](config.py):

```python
HF_REPO_ID = "<hf_username>/<repo_name>"
GGUF_FILENAME = "<model_name>.Q4_K_M.gguf"
SYSTEM_PROMPT = "..."
```

You can also override `HF_REPO_ID`, `GGUF_FILENAME`, `SYSTEM_PROMPT`, `N_CTX` (default `2048`), and `N_THREADS` via environment variables without editing [`app/config.py`](config.py).

## Local Setup & Run

Run these commands from the **repository root**:

1. Create and activate a virtual environment:

   ```bash
   python -m venv .venv
   # Windows PowerShell:
   .\.venv\Scripts\Activate.ps1
   # Linux / macOS:
   # source .venv/bin/activate
   ```

2. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Start the API server on port `8000`:

   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```

4. Open the interactive Swagger docs at `http://localhost:8000/docs`.

## Testing Before Your Fine-Tuned GGUF Is Ready

Before your team's GGUF is uploaded, you can temporarily point the service at a public Llama 3.2 GGUF using environment variables (without modifying `app/config.py`):

```powershell
$env:HF_REPO_ID = "unsloth/Llama-3.2-1B-Instruct-GGUF"
$env:GGUF_FILENAME = "Llama-3.2-1B-Instruct-Q4_K_M.gguf"
.\.venv\Scripts\uvicorn.exe app.main:app --host 0.0.0.0 --port 8000
```

> **Note:** For final submission, `app/config.py` must point to your team's own fine-tuned `Q4_K_M` model on Hugging Face.

## GitHub Codespaces

Opening the repository in GitHub Codespaces uses [`.devcontainer/devcontainer.json`](../.devcontainer/devcontainer.json) to install `requirements.txt` and expose port `8000` publicly. Start the server from the repo root with:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## API Endpoints

- `GET /health` — returns service status and model metadata:

  ```json
  {
    "status": "ok",
    "model": "<hf_username>/<repo_name>",
    "base_model": "unsloth/Llama-3.2-3B-Instruct",
    "quantization": "Q4_K_M"
  }
  ```

- `POST /chat` — stateless single-turn generation on CPU (CORS enabled for browser UIs):

  Request body:
  ```json
  {
    "question": "What do you think about Mars?",
    "max_new_tokens": 128,
    "temperature": 0.0,
    "seed": 42
  }
  ```

  Validation rules (invalid requests return HTTP `422`):
  - `question`: required, non-empty string, up to `2000` characters
  - `max_new_tokens`: optional integer from `1` to `512` (default `256`)
  - `temperature`: optional number from `0` to `1.5` (default `0.7`)
  - `seed`: optional integer

  Response body:
  ```json
  {
    "answer": "...",
    "latency_ms": 4200
  }
  ```
